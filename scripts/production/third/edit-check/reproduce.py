"""Rebuild synthetic inputs, sample edits, and decoded-frame checks."""

import json
import math
import os
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parent
WIDTH, HEIGHT = 1920, 1080
CENTER = (960, 540)
cv2.setNumThreads(3)


def easing(frame, start, end):
    u = min(1, max(0, (frame - start) / (end - start)))
    return u * u * (3 - 2 * u)


def still_fixtures():
    image = Image.new('RGB', (3840, 2304), '#46667c')
    paint = ImageDraw.Draw(image)
    for y in range(0, 2304, 72):
        paint.rectangle((0, y, 3840, y + 71), fill=(55 + y // 32, 91 + y // 36, 118 + y // 48))
    for x, y, r in [(640, 550, 400), (3310, 610, 390), (640, 1810, 465), (3260, 1780, 525)]:
        paint.ellipse((x-r, y-r, x+r, y+r), fill='#40556f', outline='#90b0b3', width=16)
    for radius, color in [(675, '#be7051'), (635, '#ea9162'), (588, '#efad72'), (420, '#e19666'), (150, '#ab6646'), (55, '#fff759')]:
        paint.ellipse((1920-radius, 1152-radius, 1920+radius, 1152+radius), fill=color)
    image.save(ROOT / 'input-tangerine.png')

    image = Image.new('RGB', (3200, 1080), '#456b8d')
    paint = ImageDraw.Draw(image)
    paint.rectangle((0, 352, 3200, 1079), fill='#356a69')
    for x, y, r in [(340, 250, 125), (1270, 270, 70), (2030, 190, 85), (2770, 172, 135)]:
        paint.ellipse((x-r, y-r, x+r, y+r), fill='#d2ad7d')
    for x, height in [(80, 300), (560, 180), (1000, 260), (1600, 370), (2190, 210), (2650, 310), (2970, 190)]:
        paint.polygon([(x, 960), (x+115, 960-height), (x+320, 960)], fill='#3e5365', outline='#81bbb0', width=8)
    paint.rectangle((0, 350, 3199, 357), fill='#f8ca62')
    paint.rectangle((0, 0, 29, 1079), fill='#bc78be')
    paint.rectangle((3170, 0, 3199, 1079), fill='#72cc96')
    image.save(ROOT / 'input-reefwalk.png')

    for tag, color, detail in [('a', '#a34064', '#cc8b99'), ('b', '#266d70', '#8ec3b4')]:
        image = Image.new('RGBA', (1000, 1000))
        paint = ImageDraw.Draw(image)
        paint.ellipse((40, 40, 960, 960), fill=color, outline='#e3ddd4', width=22)
        for radius in (335, 270, 180):
            paint.ellipse((500-radius, 500-radius, 500+radius, 500+radius), outline=detail, width=9)
        for bearing in range(0, 360, 30):
            theta = math.radians(bearing)
            x, y = 500 + 402 * math.sin(theta), 500 - 402 * math.cos(theta)
            paint.ellipse((x-9, y-9, x+9, y+9), fill=detail)
        paint.ellipse((480, 164, 520, 204), fill='#ffef26')
        image.save(ROOT / f'input-twinspin-{tag}.png')


def encode(path, frames, width=WIDTH, height=HEIGHT, source=False, fps=30):
    codec = ['-c:v', 'ffv1', '-pix_fmt', 'bgr0'] if source else [
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'
    ]
    command = ['ffmpeg', '-loglevel', 'error', '-y', '-filter_threads', '2', '-f', 'rawvideo',
               '-pixel_format', 'bgr24', '-video_size', f'{width}x{height}', '-framerate', str(fps),
               '-i', '-', '-an', *codec, '-threads', '4', str(path)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
        for frame in frames:
            process.stdin.write(np.ascontiguousarray(frame).tobytes())
        process.stdin.close()
        if process.wait():
            raise RuntimeError(f'ffmpeg failed on {path.name}')


def moon_input(tag, fps):
    for i in range(fps * 3):
        image = np.full((1200, 2048, 3), (86, 83, 155) if tag == 'a' else (143, 132, 44), np.uint8)
        for inset in [180, 260, 340]:
            cv2.rectangle(image, (inset, inset), (2047-inset, 1199-inset), (142, 183, 219), 6, cv2.LINE_AA)
        cv2.ellipse(image, (440 + 12*i, 790 if tag == 'a' else 480), (86, 64), 0, 0, 360, (107, 219, 228), -1, cv2.LINE_AA)
        # The patch's changing luminance is a zero-based source-frame identifier.
        value = 20 + 2 * i
        cv2.rectangle(image, (980, 550), (1068, 650), (value, value, value), -1)
        yield image


def read_image(path, mode=cv2.IMREAD_COLOR):
    if not path.is_file():
        raise ValueError(f'缺少输入 {path.name}')
    return cv2.imdecode(np.frombuffer(path.read_bytes(), dtype=np.uint8), mode)


def crop_geometry(image, aspect, minimum):
    h, w = image.shape[:2]
    width = min(w, h * aspect)
    height = width / aspect
    if width < minimum[0] or height < minimum[1]:
        raise ValueError(f'有效取景尺寸 {width:.1f}×{height:.1f}，至少需要 {minimum[0]}×{minimum[1]}')
    return width, height


def sample(image, sx, sy, cx, cy, width=WIDTH, height=HEIGHT):
    transform = np.array([[sx, 0, cx - (width - 1) * sx / 2], [0, sy, cy - (height - 1) * sy / 2]])
    return cv2.warpAffine(image, transform, (width, height), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP,
                          borderMode=cv2.BORDER_REPLICATE)


def centered(image, minimum, width=WIDTH, height=HEIGHT):
    w, h = crop_geometry(image, width / height, minimum)
    return sample(image, w/width, h/height, (image.shape[1]-1)/2, (image.shape[0]-1)/2, width, height)


def zoom_frames(image):
    width, height = crop_geometry(image, WIDTH / HEIGHT, (3552, 1998))
    for i in range(150):
        zoom = 1.85 - .85 * easing(i, 15, 134)
        yield sample(image, width/WIDTH/zoom, height/HEIGHT/zoom, (image.shape[1]-1)/2, (image.shape[0]-1)/2)


def pan_frames(image):
    base = centered(image, (3200, 1080), 3200, HEIGHT)
    for i in range(150):
        x = 1280 * easing(i, 15, 134)
        yield sample(base, 1, 1, x + (WIDTH-1)/2, (HEIGHT-1)/2)


def video_metadata(path):
    if not path.is_file():
        raise ValueError(f'缺少输入 {path.name}')
    raw = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)])
    return json.loads(raw)


def verify_duration(duration):
    if duration < 3:
        raise ValueError(f'片段仅有 {duration:.3f} 秒，每段需要连续 3 秒')


def normalized_clip(path):
    meta = video_metadata(path)
    verify_duration(float(meta['format']['duration']))
    stream = next(stream for stream in meta['streams'] if stream['codec_type'] == 'video')
    width, height = stream['width'], stream['height']
    command = ['ffmpeg', '-v', 'error', '-threads', '2', '-i', str(path), '-an', '-filter_threads', '2',
               '-vf', 'fps=30', '-frames:v', '90', '-pix_fmt', 'bgr24', '-threads', '2', '-f', 'rawvideo', '-']
    with subprocess.Popen(command, stdout=subprocess.PIPE) as process:
        for _ in range(90):
            raw = process.stdout.read(width * height * 3)
            if len(raw) != width * height * 3:
                raise ValueError('无法读取连续 90 帧')
            frame = np.frombuffer(raw, dtype=np.uint8).reshape(height, width, 3)
            yield centered(frame, (WIDTH, HEIGHT))
        if process.wait():
            raise ValueError('不能转换至 30 fps')


def moon_frames(a, b):
    yy, xx = np.ogrid[:HEIGHT, :WIDTH]
    distance = np.hypot(xx - CENTER[0], yy - CENTER[1])
    for i, frame in enumerate(a):
        if i < 72:
            yield frame
            continue
        incoming = next(b)
        if i in (72, 89):
            yield frame if i == 72 else incoming
            continue
        alpha = np.clip(1102 * easing(i, 72, 89) - distance + .5, 0, 1).astype(np.float32)
        yield cv2.blendLinear(frame, incoming, 1 - alpha, alpha)
    yield from b


def disk_geometry(image):
    if image.ndim != 3 or image.shape[2] != 4:
        raise ValueError('需要可分层的圆形物件图或透明图层')
    y, x = np.where(image[:, :, 3] > 127)
    if not x.size:
        raise ValueError('缺少圆形主体')
    width, height = np.ptp(x) + 1, np.ptp(y) + 1
    if min(width, height) < 800 or abs(width - height) > 8 or min(x.min(), y.min()) == 0 or x.max() == image.shape[1]-1 or y.max() == image.shape[0]-1:
        raise ValueError('需要完整的正面圆形主体，直径至少 800 像素')
    return ((x.min() + x.max()) / 2, (y.min() + y.max()) / 2), (width + height) / 2


def spin_frames(images):
    geometry = [disk_geometry(image) for image in images]
    left, top, size = 540, 120, 840
    base = np.full((HEIGHT, WIDTH, 3), (42, 37, 34), np.uint8)
    for frame_no in range(150):
        index = int(frame_no >= 75)
        image = images[index]
        center, diameter = geometry[index]
        transform = cv2.getRotationMatrix2D(center, -frame_no * 3, 800 / diameter)
        transform[:, 2] += np.array([CENTER[0]-left-center[0], CENTER[1]-top-center[1]])
        inset = cv2.warpAffine(image, transform, (size, size))
        alpha = inset[:, :, 3:4].astype(np.float32) / 255
        frame = base.copy()
        region = frame[top:top+size, left:left+size]
        region[:] = np.rint(inset[:, :, :3] * alpha + region * (1-alpha)).astype(np.uint8)
        yield frame


def read_selected(path, positions, count):
    meta = video_metadata(path)
    stream, = meta['streams']
    assert (stream['codec_name'], stream['pix_fmt'], stream['width'], stream['height'], stream['avg_frame_rate']) == ('h264', 'yuv420p', 1920, 1080, '30/1')
    assert int(stream['nb_frames']) == count
    assert abs(float(meta['format']['duration']) - count/30) < .001
    video = cv2.VideoCapture(path.name)
    try:
        checked = {}
        for position in positions:
            video.set(cv2.CAP_PROP_POS_FRAMES, position)
            ok, frame = video.read()
            assert ok, position
            checked[position] = frame
        return checked
    finally:
        video.release()


def euclidean(pixel_a, pixel_b):
    return np.linalg.norm(pixel_a.astype(float) - np.asarray(pixel_b))


def marker_centroid(image):
    blue, green, red = cv2.split(image)
    ys, xs = np.where((red > 198) & (green > 180) & (blue < 110))
    return np.array([xs.mean(), ys.mean()])


def verify_zoom(frames):
    centers = [marker_centroid(frame) for frame in frames.values()]
    assert all(np.linalg.norm(center - CENTER) < 2 for center in centers)
    assert all(min(frame[0].min(), frame[-1].min(), frame[:, 0].min(), frame[:, -1].min()) > 20 for frame in frames.values())
    # Recover crop-scale change from the central circular marker's apparent width.
    widths = [int(np.count_nonzero((frame[540, :, 2] > 198) & (frame[540, :, 1] > 180) & (frame[540, :, 0] < 110))) for frame in frames.values()]
    assert all(abs(width / widths[-1] - (1.85 - .85 * easing(i, 15, 134))) < .06 for i, width in zip(frames, widths))
    return {'center': [p.round(2).tolist() for p in centers], 'marker_widths': widths}


def verify_pan(frames):
    assert euclidean(frames[0][200, 8], (190, 120, 188)) < 8
    assert euclidean(frames[149][200, -8], (150, 204, 114)) < 8
    line_y = [int(np.argmax(frame[:, 700:1100, 2].mean(axis=1))) for frame in frames.values()]
    assert all(350 <= line <= 357 for line in line_y) and max(line_y) - min(line_y) <= 1
    assert all(min(frame[0].min(), frame[-1].min(), frame[:, 0].min(), frame[:, -1].min()) > 20 for frame in frames.values())
    # Locate the same landscape silhouette along a row below the horizon.
    positions = []
    for frame_number in (15, 45, 75, 105, 134):
        frame = frames[frame_number]
        scan = frame[825]
        candidates = np.where(np.linalg.norm(scan.astype(float) - (176, 187, 129), axis=1) < 27)[0]
        expected = 1642 - 1280 * easing(frame_number, 15, 134)
        actual = candidates[np.argmin(abs(candidates - expected))]
        assert abs(actual - expected) < 8
        positions.append(int(actual))
    steps = -np.diff(positions)
    assert steps[0] < steps[1] and steps[3] < steps[2]
    return {'horizon_y': line_y, 'tracked_x': positions}


def verify_moon(frames):
    first_a = (86, 83, 155)
    first_b = (143, 132, 44)
    for frame_no, corner in [(72, first_a), (80, first_a), (89, first_b), (90, first_b), (161, first_b)]:
        for x, y in [(5, 5), (1914, 5), (5, 1074), (1914, 1074)]:
            assert euclidean(frames[frame_no][y, x], corner) < 8
    expected = ((72, 134), (80, 36), (89, 54), (90, 56), (161, 198))
    values = [int(frames[i][540, 960].mean()) for i, _ in expected]
    assert all(abs(value - signal) <= 6 for value, (_, signal) in zip(values, expected)), values
    tracked = []
    for number in (89, 90, 161):
        scan = frames[number][427]
        pixels = np.where((scan[:, 0] < 118) & (scan[:, 1] > 196) & (scan[:, 2] > 211))[0]
        location = float(pixels.mean())
        source_location = 440 + 12 * (number - 72)
        expected_location = (source_location + .5) * WIDTH / 2048 - .5
        assert abs(location - expected_location) < 1.5, (number, location, expected_location)
        tracked.append(round(location, 2))
    return {'center_luma': values, 'motion_x': tracked}


def verify_spin(frames):
    measured = []
    assert euclidean(frames[74][540, 960], (100, 64, 163)) < 8
    assert euclidean(frames[75][540, 960], (112, 109, 38)) < 8
    for number, frame in frames.items():
        silhouette = np.max(np.abs(frame.astype(np.int16) - (42, 37, 34)), axis=2) > 30
        ys, xs = np.where(silhouette)
        center = np.array([(xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2])
        radius = (np.ptp(xs) + np.ptp(ys)) / 4
        assert np.linalg.norm(center - CENTER) <= 2 and abs(radius - 400) <= 2
        x, y = marker_centroid(frame) - center
        angle = math.degrees(math.atan2(x, -y)) % 360
        expected = (3 * number) % 360
        assert abs((angle - expected + 180) % 360 - 180) < .7
        assert euclidean(frame[60, 60], (42, 37, 34)) < 5
        measured.append({'center': center.tolist(), 'radius': float(radius), 'angle': round(angle, 2)})
    return {'measurements': measured}


def expect_rejection(fn):
    try:
        fn()
    except ValueError as error:
        return str(error)
    raise AssertionError('Expected invalid fixture to be rejected')


def main():
    os.chdir(ROOT)
    still_fixtures()
    for tag, fps in [('a', 24), ('b', 30)]:
        encode(ROOT / f'input-moonrise-{tag}.mkv', moon_input(tag, fps), 2048, 1200, source=True, fps=fps)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'input-moonrise-b.mkv', '-t', '2.9',
                    '-c', 'copy', 'input-moonrise-short.mkv'], check=True)
    tangerine = read_image(ROOT / 'input-tangerine.png')
    reefwalk = read_image(ROOT / 'input-reefwalk.png')
    twinspin = [read_image(ROOT / f'input-twinspin-{tag}.png', cv2.IMREAD_UNCHANGED) for tag in ('a', 'b')]
    moonrise = [normalized_clip(ROOT / f'input-moonrise-{tag}.mkv') for tag in ('a', 'b')]
    jobs = {
        'tangerine': (zoom_frames(tangerine), (15, 75, 134), 150, verify_zoom,
                      lambda: next(zoom_frames(tangerine[:1080, :1920]))),
        'reefwalk': (pan_frames(reefwalk), (0, 15, 45, 75, 105, 134, 149), 150, verify_pan,
                     lambda: next(pan_frames(reefwalk[:, :1900]))),
        'moonrise': (moon_frames(*moonrise), (72, 80, 89, 90, 161), 162, verify_moon,
                     lambda: next(normalized_clip(ROOT / 'input-moonrise-short.mkv'))),
        'twinspin': (spin_frames(twinspin), (74, 75, 76), 150, verify_spin,
                     lambda: next(spin_frames([twinspin[0][90:850, 90:850], twinspin[1]]))),
    }
    thumb_width, thumb_height = 288, 162
    selected = {'tangerine': (15, 75, 134), 'reefwalk': (0, 75, 149),
                'moonrise': (72, 80, 89, 90, 161), 'twinspin': (74, 75, 76)}
    overview = Image.new('RGB', (5 * (thumb_width + 12) + 12, 4 * (thumb_height + 42) + 12), '#192028')
    draw = ImageDraw.Draw(overview)
    verdicts, metrics = [], {}
    for row, (page, (generator, positions, count, verify, invalid)) in enumerate(jobs.items()):
        path = ROOT / f'{page}.mp4'
        print('Rendering', page, flush=True)
        encode(path, generator)
        frames = read_selected(path, positions, count)
        draw.text((12, 12 + row * 204), page, fill='#e3e9f0')
        for index, position in enumerate(selected[page]):
            x, y = 12 + index * 300, 30 + row * 204
            scaled = cv2.resize(frames[position], (thumb_width, thumb_height), interpolation=cv2.INTER_AREA)
            overview.paste(Image.fromarray(cv2.cvtColor(scaled, cv2.COLOR_BGR2RGB)), (x, y))
            draw.text((x, y + thumb_height + 1), f'Frame {position}', fill='#e3e9f0')
        try:
            metrics[page] = {**verify(frames), 'invalid': expect_rejection(invalid)}
        except (AssertionError, IndexError) as error:
            verdicts.append({'page': page, 'result': 'FAIL'})
            metrics[page] = {'error': repr(error)}
        else:
            verdicts.append({'page': page, 'result': 'PASS'})
    overview.save(ROOT / 'keyframes.png')
    (ROOT / 'verification.json').write_text(json.dumps(verdicts, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(metrics, ensure_ascii=False, indent=2))
    print(json.dumps(verdicts))


if __name__ == '__main__':
    main()

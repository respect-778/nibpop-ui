import json
import math
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

ROOT = Path(__file__).resolve().parent
JOBS = json.loads((ROOT / 'index.json').read_text(encoding='utf-8'))


def overview():
    width, height, pad, gap = 384, 216, 20, 14
    board = Image.new('RGB', (pad * 2 + width * 3 + gap * 2, pad * 2 + (height + 33) * 3 + gap * 2), '#131218')
    draw = ImageDraw.Draw(board)
    for i, job in enumerate(JOBS):
        x = pad + (i % 3) * (width + gap)
        y = pad + (i // 3) * (height + 33 + gap)
        with Image.open(ROOT / (job['id'] + '.jpg')) as source:
            board.paste(source.resize((width, height), Image.Resampling.LANCZOS), (x, y))
        draw.text((x, y + height + 8), job['id'], fill='#f4f0fd', font_size=15)
    board.save(ROOT / 'overview.jpg', quality=92)


def proof_sheet():
    width, height, gap = 276, 155, 9
    board = Image.new('RGB', (5 * width + gap * 6, 7 * (height + 20 + gap) + gap), '#191820')
    draw = ImageDraw.Draw(board)
    for row, job in enumerate(JOBS):
        identifier = job['id']
        frames = (0, round(job['frames'] * .24), None, round(job['frames'] * .73), job['frames'] - 1)
        for col, frame in enumerate(frames):
            x, y = gap + col * (width + gap), gap + row * (height + 20 + gap)
            filename = ROOT / f'{identifier}.jpg' if frame is None else ROOT / 'proof' / f'{identifier}-{frame}.jpg'
            with Image.open(filename) as source:
                board.paste(source.resize((width, height), Image.Resampling.LANCZOS), (x, y))
            label = identifier + ' / ' + str(job['poster'] if frame is None else frame)
            draw.text((x, y + height + 3), label, fill='#e8dcf5', font_size=13)
    board.save(ROOT / 'proof' / 'timeline.jpg', quality=89)


def delta(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


def verify(job):
    identifier = job['id']
    video = ROOT / (identifier + '.mp4')
    response = subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_streams', '-of', 'json', video,
    ])
    streams = json.loads(response)['streams']
    stream, = streams
    assert tuple(stream[k] for k in ('codec_name', 'width', 'height', 'pix_fmt', 'r_frame_rate', 'nb_frames')) == (
        'h264', 1920, 1080, 'yuv420p', '30/1', str(job['frames'])
    ), identifier
    with Image.open(ROOT / (identifier + '.jpg')) as poster:
        assert poster.size == (960, 540), identifier
        thumb = poster.convert('RGB').resize((240, 135), Image.Resampling.LANCZOS)
    width, height = 240, 135
    response = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-threads', '2', '-i', video, '-vf',
        f'scale={width}:{height}:flags=lanczos', '-threads', '2', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-',
    ])
    size = width * height * 3
    frames = [Image.frombytes('RGB', (width, height), response[i:i + size]) for i in range(0, len(response), size)]
    assert len(frames) == job['frames']
    cover_delta = delta(thumb, frames[job['poster']])
    assert cover_delta < 8, (identifier, cover_delta)
    distribution = sorted(delta(a, b) for a, b in zip(frames, frames[1:]))
    seam = delta(frames[-1], frames[0])
    p95 = distribution[math.ceil(len(distribution) * .95) - 1]
    if job['loop']:
        assert seam < max(1, p95), (identifier, seam, p95)
    print(f'{identifier}: {job["frames"]} frames, poster delta {cover_delta:.3f}, seam delta {seam:.3f}, frame p95 {p95:.3f}')


overview()
proof_sheet()
if '--verify' in sys.argv:
    for job in JOBS:
        verify(job)

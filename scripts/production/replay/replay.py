from pathlib import Path
import json
import math
import os
import subprocess
import wave

import cv2
import numpy as np

os.chdir(Path(__file__).resolve().parent)
ROOT = Path(".")
INPUTS = ROOT / "inputs"
OUT = ROOT / "outputs"
INPUTS.mkdir(exist_ok=True)
OUT.mkdir(exist_ok=True)
cv2.setNumThreads(2)


def run(*args):
    return subprocess.check_output(args, cwd=ROOT)


def encode(path, frames, size, fps, audio=None):
    width, height = size
    args = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-f", "rawvideo", "-pixel_format", "bgr24",
            "-video_size", f"{width}x{height}", "-framerate", str(fps), "-i", "-"]
    if audio:
        args += ["-i", str(audio), "-c:a", "aac", "-ar", "48000", "-b:a", "192k"]
    args += ["-c:v", "libx264", "-threads", "4", "-preset", "veryfast",
             "-crf", "14", "-pix_fmt", "yuv420p", str(path)]
    with subprocess.Popen(args, stdin=subprocess.PIPE, cwd=ROOT) as process:
        for frame in frames:
            process.stdin.write(np.ascontiguousarray(frame).tobytes())
        process.stdin.close()
        assert process.wait() == 0, f"encoding failed: {path}"


def get_frames(path):
    with_reader = cv2.VideoCapture(str(path))
    try:
        while True:
            ok, frame = with_reader.read()
            if not ok:
                break
            yield frame
    finally:
        with_reader.release()


def probe(path):
    return json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format",
                          "-of", "json", str(path)))


def fitted(frame):
    h, w = frame.shape[:2]
    crop_w = min(w, h * 16 // 9)
    crop_h = min(h, w * 9 // 16)
    top, left = (h - crop_h) // 2, (w - crop_w) // 2
    return cv2.resize(frame[top:top + crop_h, left:left + crop_w], (1920, 1080))


def require(path, label, seconds, fps=None, audio=False):
    if path is None or not path.is_file():
        raise ValueError(f"缺少{label}。")
    info = probe(path)
    video = next(s for s in info["streams"] if s["codec_type"] == "video")
    fraction = video["avg_frame_rate"].split("/")
    rate = int(fraction[0]) / int(fraction[1])
    if fps and rate < fps:
        raise ValueError(f"{label}只有 {rate:g} fps，需要至少 {fps} fps。")
    duration = float(video.get("duration", info["format"]["duration"]))
    if duration < seconds - 1e-6:
        raise ValueError(f"{label}还差 {seconds - duration:.3f} 秒。")
    if audio and not any(s["codec_type"] == "audio" for s in info["streams"]):
        raise ValueError(f"{label}缺同期声。")
    return rate, duration


def make_inputs():
    h, w = 1600, 2560
    image = np.full((h, w, 3), (87, 105, 132), dtype=np.uint8)
    for x in range(0, w, 120):
        cv2.line(image, (x, 0), (x, h), (115, 132, 157), 3)
    for y in range(0, h, 120):
        cv2.line(image, (0, y), (w, y), (115, 132, 157), 3)
    cv2.circle(image, (615, 545), 85, (35, 240, 35), -1)
    cv2.circle(image, (1615, 985), 57, (220, 40, 220), -1)
    assert cv2.imwrite(str(INPUTS / "horizontal.png"), image)
    assert cv2.imwrite(str(INPUTS / "low-resolution.png"), cv2.resize(image, (128, 80)))

    def sport():
        for index in range(300):
            frame = np.full((360, 640, 3), (60, 86, 108), dtype=np.uint8)
            cv2.circle(frame, (50 + index, 185), 14, (38, 238, 35), -1)
            if index == 135:
                cv2.rectangle(frame, (440, 100), (500, 160), (225, 30, 225), -1)
            cv2.rectangle(frame, (500, 250), (560, 320), (190, 167, 90), -1)
            yield frame
    encode(INPUTS / "motion60.mp4", sport(), (640, 360), 60)

    def scene(label, count):
        for index in range(count):
            color = (30, 95, 215) if label == "A" else (215, 95, 30)
            frame = np.full((360, 640, 3), color, dtype=np.uint8)
            cv2.rectangle(frame, (100 + index, 200), (130 + index, 220), (30, 225, 30), -1)
            if label == "B" and index == 12:
                cv2.rectangle(frame, (440, 100), (500, 160), (225, 30, 225), -1)
            yield frame

    for label in ("A", "B"):
        path = INPUTS / f"{label}.wav"
        sample_times = np.arange(4 * 48000) / 48000
        if label == "A":
            tone = np.sin(2 * np.pi * 400 * sample_times)
        else:
            tone = np.where(sample_times < .4, np.sin(2 * np.pi * 900 * sample_times),
                            np.sin(2 * np.pi * 1500 * (sample_times - .4)))
        write_wave(path, tone * .45)
        encode(INPUTS / f"{label}.mp4", scene(label, 120), (640, 360), 30, path)

    encode(INPUTS / "B-short-silent.mp4", scene("B", 60), (640, 360), 30)
    short_b = INPUTS / "B-short-sound.wav"
    write_wave(short_b, .45 * np.sin(2 * np.pi * 900 * np.arange(110400) / 48000))
    encode(INPUTS / "B-short-sound.mp4", scene("B", 69), (640, 360), 30, short_b)


def midnight(image_path, target):
    if image_path is None or not image_path.is_file():
        raise ValueError("请提供一张横图。")
    if target is None:
        raise ValueError("无法确定唯一主体，请指定。")
    img = cv2.imread(str(image_path))
    raw_height, raw_width = img.shape[:2]
    crop_height = raw_width * 9 // 16
    if raw_width / 1.24 <= 128:
        raise ValueError("末帧有效原图过小，请提供清晰图。")
    top = (raw_height - crop_height) // 2
    cropped = img[top:top + crop_height]
    x, y = target[0] / raw_width, (target[1] - top) / crop_height

    def frames():
        for n in range(120):
            t = n / 119
            z = 1 + .24 * (3 * t ** 2 - 2 * t ** 3)
            matrix = np.array([[raw_width / (1920 * z), 0, x * raw_width * (1 - 1 / z)],
                               [0, crop_height / (1080 * z), y * crop_height * (1 - 1 / z)]])
            yield cv2.warpAffine(cropped, matrix, (1920, 1080),
                                 flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP,
                                 borderMode=cv2.BORDER_REPLICATE)
    encode(OUT / "midnight.mp4", frames(), (1920, 1080), 30)


def source_offset(t):
    if t <= 1:
        return t
    if t <= 2:
        u = t - 1
        return 1 + u - .25 * u ** 2
    if t <= 3:
        u = t - 2
        return 1.75 + .5 * u + .5 * u ** 2
    u = t - 3
    return 2.75 + 1.5 * u - .25 * u ** 2


def serve(path, event):
    rate, duration = require(path, "动作片段", 0, fps=60)
    if event is None:
        raise ValueError("请确认动作关键点。")
    if event < 1.75:
        raise ValueError(f"关键点前还差 {1.75 - event:.3f} 秒。")
    if duration - event < 2.25:
        raise ValueError(f"关键点后还差 {2.25 - (duration - event):.3f} 秒。")
    frames = list(get_frames(path))
    indices = [math.floor((event - 1.75 + source_offset(n / 30)) * rate + .5)
               for n in range(120)]
    encode(OUT / "serve.mp4", (fitted(frames[i]) for i in indices), (1920, 1080), 30)
    return indices


def twilight(a_path, b_path):
    require(a_path, "A 片段", 3)
    require(b_path, "B 片段", 3)
    a = list(get_frames(a_path))[-90:]
    b = list(get_frames(b_path))[:90]

    def frames():
        for n in range(168):
            if n < 78:
                yield fitted(a[n])
            elif n < 90:
                sample = fitted(a[n])
                boundary = round(1920 * (n - 78) / 11)
                sample[:, :boundary] = fitted(b[n - 78])[:, :boundary]
                yield sample
            else:
                yield fitted(b[n - 78])
    encode(OUT / "twilight.mp4", frames(), (1920, 1080), 30)


def write_wave(path, samples):
    with wave.open(str(path), "wb") as wav:
        wav.setparams((1, 2, 48000, 0, "NONE", "not compressed"))
        wav.writeframes((samples * 32767).astype("<i2").tobytes())


def read_audio(path):
    pcm = run("ffmpeg", "-v", "error", "-i", str(path), "-vn",
              "-f", "f32le", "-ac", "1", "-ar", "48000", "-")
    return np.frombuffer(pcm, dtype="<f4")


def arrival(a_path, b_path):
    require(a_path, "A 片段", 3, audio=True)
    require(b_path, "B 片段", 0, audio=True)
    a = list(get_frames(a_path))[-90:]
    source_b = list(get_frames(b_path))
    a_sound = read_audio(a_path)
    b_sound = read_audio(b_path)
    onset = 0
    for frame in range(len(source_b)):
        block = b_sound[frame * 1600:(frame + 1) * 1600]
        if len(block) and np.max(np.abs(block)) >= .02:
            onset = frame
            break
    else:
        raise ValueError("B 片段缺可辨识的同期声起音。")
    if len(source_b) - onset < 102:
        raise ValueError(f"B 起音后的片段还差 {(102 - len(source_b) + onset) / 30:.3f} 秒。")
    b = source_b[onset + 12:onset + 102]
    aa = a_sound[len(get_frame_pts(a_path)) * 1600 - 144000:len(get_frame_pts(a_path)) * 1600]
    bb = b_sound[onset * 1600:onset * 1600 + 163200]
    start, fade = 124800, 4800
    ramp = np.arange(fade) / fade
    mixed = np.concatenate([aa[:start], aa[start:start + fade] * (1 - ramp) + bb[:fade] * ramp,
                            bb[fade:]])
    write_wave(OUT / "arrival-mix.wav", mixed)
    encode(OUT / "arrival.mp4", (fitted(f) for f in a + b),
           (1920, 1080), 30, OUT / "arrival-mix.wav")


def get_frame_pts(path):
    info = json.loads(run("ffprobe", "-v", "error", "-select_streams", "v",
                          "-show_frames", "-show_entries", "frame=pts_time", "-of", "json", str(path)))
    return [float(f["pts_time"]) for f in info["frames"]]


def color_mask(frame, color):
    b, g, r = (part.astype(np.int16) for part in cv2.split(frame))
    if color == "green":
        mask = (g > r + 55) & (g > b + 55) & (g > 170)
    else:
        mask = (b > g + 55) & (r > g + 55) & (b > 150) & (r > 150)
    return mask


def center(frame, color):
    y, x = np.nonzero(color_mask(frame, color))
    if len(x):
        return np.array([x.mean(), y.mean()])


def validate_format(key, count, sound):
    path = OUT / f"{key}.mp4"
    video, *others = probe(path)["streams"]
    assert (video["codec_name"], video["width"], video["height"], video["avg_frame_rate"]) == (
        "h264", 1920, 1080, "30/1")
    assert int(video["nb_frames"]) == count
    assert abs(float(video["duration"]) - count / 30) < 1e-6
    assert len(others) == int(sound)
    if sound:
        assert (others[0]["codec_name"], others[0]["sample_rate"]) == ("aac", "48000")
        assert abs(float(others[0]["duration"]) - 6) < 1e-6
    else:
        assert not others
    return path


def check_outputs(indices):
    results = {}
    path = validate_format("midnight", 120, False)
    anchor, landmarks = [], []
    for frame in get_frames(path):
        main, landmark = center(frame, "green"), center(frame, "magenta")
        anchor.append(main)
        landmarks.append(float(np.linalg.norm(main - landmark)))
        assert min(np.min(frame[[0, -1], :]), np.min(frame[:, [0, -1]])) > 10
    scale = np.array(landmarks) / landmarks[0]
    expected = np.array([1 + .24 * (3 * t ** 2 - 2 * t ** 3) for t in np.linspace(0, 1, 120)])
    drift = float(np.max(np.linalg.norm(np.array(anchor) - anchor[0], axis=1)))
    assert float(np.max(np.abs(scale - expected))) < .002
    assert drift < 1
    results["midnight"] = {"measured_start_end_zoom": [float(scale[0]), float(scale[-1])],
                            "max_zoom_error": float(np.max(np.abs(scale - expected))),
                            "max_drift_pixels": drift}

    path = validate_format("serve", 120, False)
    xs, key = [], []
    for n, frame in enumerate(get_frames(path)):
        xs.append(center(frame, "green")[0])
        if center(frame, "magenta") is not None:
            key.append(n)
    intervals = np.diff(indices)
    assert key == [60] and np.min(intervals) >= 1 and np.max(intervals) <= 3
    derived_indices = np.rint((np.array(xs) - (50 * 3 + 1)) / 3).astype(int)
    assert np.array_equal(derived_indices, indices)
    results["serve"] = {"action_output_frame": key[0], "action_output_s": key[0] / 30,
                        "action_source_frame": indices[60], "source_frame_step_range":
                        [int(np.min(intervals)), int(np.max(intervals))],
                        "source_frame_samples": [indices[n] for n in [0, 30, 60, 90, 119]]}

    path = validate_format("twilight", 168, False)
    edges, a_positions, b_positions = [], {}, {}
    for n, frame in enumerate(get_frames(path)):
        blue = frame[30, :, 0].astype(int)
        red = frame[30, :, 2].astype(int)
        edge = int(np.sum(blue > red))
        edges.append(edge)
        assert abs(edge - round(1920 * np.clip((n - 78) / 11, 0, 1))) <= 2
        x = center(frame, "green")[0] if n <= 78 or n >= 89 else None
        if n <= 78:
            a_positions[n] = x
        if n >= 89:
            b_positions[n] = x
    for positions in (a_positions, b_positions):
        steps = np.diff(list(positions.values()))
        assert np.all(np.abs(steps - 3) < 1.3)
        assert np.all(np.abs(steps[:-1] + steps[1:] - 6) < .3)
    assert np.all(np.diff(edges[78:90]) > 0)
    results["twilight"] = {"boundary_pixels_frames_78_to_89": edges[78:90],
                           "B_movement_at_frame_89_to_90_pixels": b_positions[90] - b_positions[89]}

    path = validate_format("arrival", 180, True)
    b_start = []
    source_flash = []
    for n, frame in enumerate(get_frames(path)):
        if int(frame[30, 30, 0]) > int(frame[30, 30, 2]):
            b_start.append(n)
        if center(frame, "magenta") is not None:
            source_flash.append(n)
    assert b_start == list(range(90, 180))
    assert source_flash == [90]
    audio = read_audio(path)

    def tone(begin, freq, length=.02):
        start = round(begin * 48000)
        count = round(length * 48000)
        return abs(np.dot(audio[start:start + count], np.exp(
            -2j * np.pi * freq * np.arange(count) / 48000))) * 2 / count

    assert tone(2.55, 400) > .4 and tone(2.55, 900) < .01
    assert tone(2.61, 900) > .07 and tone(2.61, 400) > .25
    assert tone(2.8, 900) > .4 and tone(2.8, 400) < .01
    assert tone(2.97, 900) > .4 and tone(2.97, 1500) < .01
    assert tone(3.0, 1500) > .4 and tone(3.0, 900) < .01
    assert tone(5.97, 1500) > .4
    results["arrival"] = {"B_audio_mix_start_s": 2.6, "B_video_start_frame": b_start[0],
                          "B_video_and_audio_event_s": 3.0,
                          "measured_B_tone_at_2.61_s": float(tone(2.61, 900)),
                          "measured_B_tone_at_2.8_s": float(tone(2.8, 900)),
                          "measured_B_sync_tone_at_3_s": float(tone(3.0, 1500))}
    return results


def check_missing():
    missing = {}
    cases = [
        ("midnight_no_image", lambda: midnight(None, (615, 545)), "横图"),
        ("midnight_no_subject", lambda: midnight(INPUTS / "horizontal.png", None), "主体"),
        ("midnight_low_resolution", lambda: midnight(INPUTS / "low-resolution.png", (30, 27)), "清晰图"),
        ("serve_no_video", lambda: serve(None, 2.25), "动作片段"),
        ("serve_no_event", lambda: serve(INPUTS / "motion60.mp4", None), "关键点"),
        ("serve_low_fps", lambda: serve(INPUTS / "A.mp4", 2), "60 fps"),
        ("serve_short_before", lambda: serve(INPUTS / "motion60.mp4", 1.5), "关键点前还差 0.250 秒"),
        ("serve_short_after", lambda: serve(INPUTS / "motion60.mp4", 3), "关键点后还差 0.250 秒"),
        ("twilight_no_a", lambda: twilight(None, INPUTS / "B.mp4"), "A 片段"),
        ("twilight_b_short", lambda: twilight(INPUTS / "A.mp4", INPUTS / "B-short-silent.mp4"), "还差 1.000 秒"),
        ("arrival_no_b", lambda: arrival(INPUTS / "A.mp4", None), "B 片段"),
        ("arrival_no_sync_audio", lambda: arrival(INPUTS / "A.mp4", INPUTS / "B-short-silent.mp4"), "缺同期声"),
        ("arrival_short_sync_audio", lambda: arrival(INPUTS / "A.mp4", INPUTS / "B-short-sound.mp4"),
         "还差 1.100 秒"),
    ]
    for key, function, expected in cases:
        try:
            function()
        except ValueError as error:
            assert expected in str(error), (key, error)
            missing[key] = str(error)
        else:
            raise AssertionError(key)
    assert not any(OUT.glob("*.mp4"))
    return missing


if __name__ == "__main__":
    for name in ("midnight", "serve", "twilight", "arrival"):
        (OUT / f"{name}.mp4").unlink(missing_ok=True)
    make_inputs()
    missing = check_missing()
    midnight(INPUTS / "horizontal.png", (615, 545))
    indices = serve(INPUTS / "motion60.mp4", 2.25)
    twilight(INPUTS / "A.mp4", INPUTS / "B.mp4")
    arrival(INPUTS / "A.mp4", INPUTS / "B.mp4")
    result = {"media_checks": check_outputs(indices), "preflight_checks": missing}
    payload = json.dumps(result, ensure_ascii=False, indent=2)
    (ROOT / "results.json").write_text(payload + chr(10), encoding="utf-8")
    print(payload)

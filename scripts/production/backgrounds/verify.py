"""Check the exported clips, including the transition from the last frame to the first."""
import json
import subprocess
from pathlib import Path

import cv2 as cv
import numpy as np


ROOT = Path(__file__).resolve().parents[3]
clips = json.loads((ROOT / "src/library/release.json").read_text(encoding="utf8"))
cv.setNumThreads(1)
for clip in clips:
    if clip["group"] != "背景":
        continue
    key = clip["id"]
    path = ROOT / "public/library" / clip["file"]
    streams = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path)
    ]))["streams"]
    assert len(streams) == 1 and streams[0]["codec_name"] == "h264", key
    stream = streams[0]
    assert stream["pix_fmt"] == "yuv420p" and stream["avg_frame_rate"] == "30/1", key
    assert (stream["width"], stream["height"]) == (clip["width"], clip["height"]), key
    assert clip["loop"] and abs(float(stream["duration"]) - clip["duration"]) < .001, key
    cap = cv.VideoCapture(str(path), cv.CAP_FFMPEG, [cv.CAP_PROP_N_THREADS, 1])
    diffs = []
    first = previous = None
    while True:
        ok, img = cap.read()
        if not ok:
            break
        small = cv.resize(img, (480, 270) if img.shape[1] > img.shape[0] else (270, 480), interpolation=cv.INTER_AREA)
        if key.startswith("black-"):
            # A white foreground should remain legible in the central half.
            center = small[68:202, 120:360]
            assert center.mean() < 24 and center.max() < 115, key
        if first is None:
            first = small
        else:
            diffs.append(cv.absdiff(previous, small).mean())
        previous = small
    cap.release()
    assert len(diffs) + 1 == clip["duration"] * clip["fps"], key
    assert max(diffs) > .005, (key, "no motion")
    seam = cv.absdiff(first, previous).mean()
    assert seam < max(diffs) * 1.35 + .25, (key, "loop gap")
    print(f"{key}: {len(diffs)+1} frames, loop {seam:.3f}, peak step {max(diffs):.3f}")

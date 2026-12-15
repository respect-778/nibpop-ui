"""Render the original WAV masters and auditions with NumPy and FFmpeg on PATH."""

import json
import math
import re
import subprocess
import sys
import wave
from pathlib import Path

sys.dont_write_bytecode = True

import numpy as np

from arrangements import MUSIC
from edit_effects import EFFECTS
from synthesis import RATE, blank, clock, edge, master


ROOT = Path(__file__).resolve().parent


def loudness(path):
    completed = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, check=True, text=True, encoding='utf-8', errors='replace',
    )
    summary = completed.stderr.rsplit('Summary:', 1)[-1]
    integrated = float(re.search(r'\bI:\s+([-.\d]+) LUFS', summary).group(1))
    peak = float(re.search(r'\bPeak:\s+([-.\d]+) dBFS', summary).group(1))
    return {'integratedLufs': integrated, 'truePeakDbtp': peak}


def write_wav(path, samples, rng):
    dither = rng.random(samples.shape) - rng.random(samples.shape)
    scale = (1 << 23) - 1
    integers = np.rint(samples * scale + dither).astype(np.int32).reshape(-1)
    assert np.max(np.abs(integers)) < scale
    packed = np.column_stack((integers & 255, (integers >> 8) & 255, (integers >> 16) & 255)).astype(np.uint8)
    with wave.open(str(path), 'wb') as wav:
        wav.setparams((2, 3, RATE, 0, 'NONE', 'not compressed'))
        wav.writeframes(packed.tobytes())


def db(value):
    return 20 * math.log10(max(value, 1e-12))


def mono_difference(samples):
    energy_stereo = np.mean(samples ** 2)
    energy_mono = np.mean(np.mean(samples, axis=1) ** 2)
    return 10 * math.log10(energy_mono / energy_stereo)


def music_master(path, signal, seed):
    samples = master(signal, -5.2, loop=True)
    write_wav(path, samples, np.random.default_rng(seed))
    metrics = loudness(path)
    gain_db = min(-17.5 - metrics['integratedLufs'], -3.7 - metrics['truePeakDbtp'])
    samples *= 10 ** (gain_db / 20)
    write_wav(path, samples, np.random.default_rng(seed))
    return samples, loudness(path)


def audition(path, clips, gap_seconds, rng):
    gap = blank(gap_seconds)
    ordered = []
    for i, clip in enumerate(clips):
        if i:
            ordered.append(gap)
        ordered.append(clip)
    write_wav(path, np.concatenate(ordered), rng)


def main():
    index = []
    music_previews = []
    sound_previews = []
    for i, (slug, name, usage, tags, bpm, demo_start, render) in enumerate(MUSIC):
        seed = 32941 + i * 431
        signal = render(bpm, np.random.default_rng(seed))
        path = ROOT / f'{slug}.wav'
        samples, metrics = music_master(path, signal, seed + 71)
        seam = np.max(np.abs(samples[0] - samples[-1]))
        percentile = 100 * np.mean(np.max(np.abs(np.diff(samples, axis=0)), axis=1) <= seam)
        mono = mono_difference(samples)
        assert metrics['truePeakDbtp'] < -3.25
        assert db(seam) < -45 and mono > -3
        print(f'{slug:21} {len(samples) / RATE:6.3f}s  {metrics["integratedLufs"]:5.1f} LUFS  '
              f'{metrics["truePeakDbtp"]:4.1f} dBTP   seam {db(seam):5.1f} dBFS ({percentile:4.1f}%)   mono {mono:4.1f} dB',
              flush=True)
        start = round(demo_start * RATE)
        preview = samples[start:start + 6 * RATE] * edge(clock(6), .063, .149)[:, None]
        music_previews.append(preview)
        index.append(dict(id=slug, name=name, group='配乐', usage=usage, tags=tags, loudness=metrics, bpm=bpm, loop=True))
    for i, (slug, name, usage, tags, at, peak, render) in enumerate(EFFECTS):
        seed = 4139 + i * 331
        rng = np.random.default_rng(seed)
        samples = master(render(rng), peak)
        path = ROOT / f'{slug}.wav'
        write_wav(path, samples, rng)
        metrics = loudness(path)
        mono = mono_difference(samples)
        assert metrics['truePeakDbtp'] < -4.5 and mono > -3
        print(f'{slug:21} {len(samples) / RATE:6.3f}s  {metrics["integratedLufs"]:5.1f} LUFS  '
              f'{metrics["truePeakDbtp"]:4.1f} dBTP   sync {at:.3f}s   mono {mono:4.1f} dB', flush=True)
        sound_previews.append(samples)
        index.append(dict(id=slug, name=name, group='音效', usage=usage, tags=tags, loudness=metrics, sync={'at': at}))
    audition(ROOT / 'music-demo.wav', music_previews, .43, np.random.default_rng(89123))
    audition(ROOT / 'sfx-demo.wav', sound_previews, .32, np.random.default_rng(89024))
    (ROOT / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()

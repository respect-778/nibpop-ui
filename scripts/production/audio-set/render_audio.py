"""Render this collection with Python 3.11+ and NumPy. No sample files are used."""

import json
import math
import wave
from pathlib import Path

import numpy as np


RATE = 48000
ROOT = Path(__file__).resolve().parent
TAU = math.tau


def clock(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float64) / RATE


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def sine(phase):
    return np.sin(TAU * phase)


def rise(x):
    return np.sin(np.pi / 2 * np.clip(x, 0, 1)) ** 2


def edge(t, attack, release):
    return rise(t / attack) * rise((t[-1] - t) / release)


def noise(t, rng, low, high):
    frequencies = np.fft.rfftfreq(len(t), 1 / RATE)
    envelope = (1 + (frequencies / high) ** 6) ** -.5
    envelope *= (1 + (low / np.maximum(frequencies, .1)) ** 6) ** -.5
    result = np.fft.irfft(np.fft.rfft(rng.standard_normal(len(t))) * envelope, n=len(t))
    return result / max(result.std(), 1e-9)


def panize(mono, pan):
    angle = (np.asarray(pan) + 1) * np.pi / 4
    return np.column_stack((mono * np.cos(angle), mono * np.sin(angle)))


def place(bus, start, sound, level, pan=0, loop=False):
    i = round(start * RATE)
    sound = (panize(sound, pan) if sound.ndim == 1 else sound) * level
    if loop:
        i %= len(bus)
        end = min(len(bus), i + len(sound))
        bus[i:end] += sound[:end - i]
        bus[:len(sound) - (end - i)] += sound[end - i:]
    else:
        end = min(len(bus), i + len(sound))
        bus[i:end] += sound[:end - i]


def tone(voice, midi, duration, rng, velocity=.7):
    t = clock(duration)
    f = hz(midi)
    if voice == 'rhodes':
        modulation = (.52 + .38 * velocity) * np.exp(-t / .18) * sine(t * f * 2)
        body = np.sin(TAU * f * t + modulation)
        body += .14 * sine(f * 2.002 * t + .13) * np.exp(-t / .46)
        body += .10 * sine(f * 3.998 * t) * np.exp(-t / .078)
        return body * np.exp(-t / 1.32) * (.93 + .07 * sine(t * 4.1 + .3)) * edge(t, .011, .24)
    if voice == 'felt':
        body = np.zeros_like(t)
        for k, gain, decay in ((1, .67, 1.25), (2, .31, .8), (3, .16, .46), (4, .10, .23), (6, .045, .14)):
            partial = f * k * (1 + .00012 * k * k)
            body += gain * np.exp(-t / decay) * (.62 * sine(partial * t) + .38 * sine((partial + .19 * k) * t + .09))
        body += .04 * noise(t, rng, 480, 3300) * np.exp(-t / .027)
        return body * edge(t, .007, .31)
    if voice == 'wood':
        body = .81 * sine(f * t) * np.exp(-t / .18)
        body += .19 * sine(f * 3.99 * t + .07) * np.exp(-t / .062)
        body += .07 * sine(f * 9.05 * t) * np.exp(-t / .024)
        body += .035 * noise(t, rng, 850, 3800) * np.exp(-t / .022)
        return body * edge(t, .005, .09)
    if voice == 'pluck':
        drift = .016 * sine(t * 3.4)
        body = .71 * sine(f * t + drift) + .23 * sine(2 * f * t + .19) * np.exp(-t / .19)
        body += .15 * sine(3.006 * f * t + .24) * np.exp(-t / .13)
        body += .04 * sine(5 * f * t) * np.exp(-t / .11)
        return body * np.exp(-t / .56) * edge(t, .012, .11)
    if voice == 'pad':
        body = .57 * sine(f * t + .018 * sine(t * .31))
        body += .28 * sine(f * .9977 * t + .17) + .16 * sine(f * 1.0031 * t + .44)
        body += (.08 + .055 * sine(t * .47 + .17)) * sine(f * 2.005 * t)
        return body * edge(t, .47, .82)
    glide = -.043 * (1 - np.exp(-t / .034))
    body = .81 * sine(f * t + glide) + .19 * sine(f * 2 * t + glide + .26)
    body += .11 * sine(f * 3 * t) * np.exp(-t / .11)
    return body * np.exp(-t / .92) * edge(t, .015, min(.14, duration / 3))


def drum(name, rng, timing=0):
    if name == 'kick':
        t = clock(.38)
        phase = 48 * t + 3.1 * (1 - np.exp(-t / .026))
        body = sine(phase) * np.exp(-t / .097)
        body += .085 * noise(t, rng, 510, 2100) * np.exp(-t / .012)
        return body * edge(t, .0035, .075)
    if name == 'brush':
        t = clock(.28)
        body = .38 * noise(t, rng, 540, 5600) + .17 * noise(t, rng, 170, 820)
        pulses = np.exp(-t / .04) + .44 * np.exp(-np.maximum(t - .021, 0) / .027) * rise((t - .021) / .007)
        return body * pulses * edge(t, .006, .069)
    if name == 'rim':
        t = clock(.14)
        body = .48 * sine(t * 735) * np.exp(-t / .020) + .20 * sine(t * 1047) * np.exp(-t / .013)
        body += .28 * noise(t, rng, 770, 7300) * np.exp(-t / .018)
        return body * edge(t, .0018, .030)
    t = clock(.18 if timing else .085)
    color = noise(t, rng, 3300, 8400) + .20 * noise(t, rng, 1200, 2900)
    return color * np.exp(-t / (.042 if timing else .018)) * edge(t, .003, .023)


def room(send, rng, style):
    cutoff, extent = {'corner': (3300, .56), 'paper': (3800, .42), 'light': (2900, .95)}[style]
    f = np.fft.rfftfreq(len(send), 1 / RATE)
    damping = (1 + (f / cutoff) ** 4) ** -.5
    filtered = np.fft.irfft(np.fft.rfft(send, axis=0) * damping[:, None], n=len(send), axis=0)
    result = np.zeros_like(send)
    for i, offset in enumerate(np.linspace(.024, extent, 32)):
        delay = round((offset + rng.uniform(0, .014)) * RATE)
        audible = (.070 if i < 6 else .043) * np.exp(-offset / (.37 * extent))
        gain = .57 + .37 * sine(i * .29)
        tap = filtered[:, ::-1] if i % 3 == 1 else filtered
        result[:, 0] += audible * gain * np.roll(tap[:, 0], delay)
        result[:, 1] += audible * (1.5 - gain) * np.roll(tap[:, 1], delay + 28 + i * 3)
    return result


def music(style, bpm, rng):
    beat = 60 / bpm
    bus = np.zeros((round(32 * beat * RATE), 2))
    send = np.zeros_like(bus)

    def note(at, pitch, duration, level, voice, pan=0, wet=.3):
        sound = tone(voice, pitch, duration * beat, rng, .65 + 2 * level)
        place(bus, at * beat, sound, level, pan, True)
        if wet:
            place(send, at * beat, sound, level * wet, pan, True)

    def hit(at, sound, level, pan=0, opened=False):
        strike = drum(sound, rng, opened)
        place(bus, at * beat, strike, level, pan, True)
        if sound in ('brush', 'rim'):
            place(send, at * beat, strike, .32 * level, pan, True)

    if style == 'corner':
        # Fm9 → Bb13 → Ebmaj9 → Dbmaj7. Bass anticipations alternate against the swung chord chops.
        chords = [(53, 56, 60, 63, 67), (53, 56, 60, 62, 67), (55, 58, 62, 65, 70), (53, 56, 60, 65, 68),
                  (53, 56, 60, 63, 67), (53, 57, 60, 65, 67), (55, 58, 62, 65, 70), (53, 56, 58, 63, 68)]
        bass = [[41, 48, 51], [46, 53, 50], [39, 46, 50], [37, 44, 48],
                [41, 48, 51], [38, 45, 41], [39, 46, 50], [37, 44, 40]]
        for bar, chord in enumerate(chords):
            b = bar * 4
            for at, level, length in ((.03, .075, 1.40), (1.57, .049, .98), (2.59, .065, 1.22)):
                for voice, pitch in enumerate(chord):
                    note(b + at + voice * .014, pitch, length, level * (1 - voice * .092), 'rhodes', (voice - 2) * .18, .67)
            for at, pitch, level, length in zip((.012, 1.56, 2.71), bass[bar], (.285, .184, .203), (1.25, .64, .82)):
                note(b + at, pitch, length, level, 'bass', 0, .02)
            if bar in (3, 7):
                note(b + 3.60, (40 if bar == 7 else 39), .32, .17, 'bass', 0, .02)
            for at in ([0, 2.58] if bar % 2 == 0 else [0, 1.55, 2.87]):
                hit(b + at, 'kick', .31 if at == 0 else .235)
            for at, pan in ((1.024, -.18), (3.039, .15)):
                hit(b + at, 'brush', .102, pan)
            for i, at in enumerate((.59, 1.61, 2.57, 3.62)):
                hit(b + at, 'hat', (.026, .040, .025, .048)[i], -.39 if i % 2 == 0 else .38, i == 3)
        melody = [(1.62, 72, .56), (2.54, 70, .78), (3.44, 67, .47), (5.56, 65, .51), (6.46, 67, 1.12),
                  (9.31, 70, .48), (9.87, 74, .70), (11.19, 72, .66), (12.59, 68, 1.29), (15.44, 67, .38),
                  (17.60, 72, .57), (18.49, 70, .54), (19.09, 67, .97), (21.72, 69, .62), (22.50, 65, 1.04),
                  (25.18, 74, .49), (25.76, 77, .85), (27.07, 74, .61), (28.67, 72, .61), (30.02, 68, 1.21)]
        for i, (at, pitch, duration) in enumerate(melody):
            note(at, pitch, duration, (.086, .102, .078)[i % 3], 'rhodes', .31, .83)
            note(at + .751, pitch, duration * .87, .021, 'rhodes', -.51, .49)
    elif style == 'paper':
        # Compact syncopation leaves each backbeat clear. The second phrase raises the answering contour.
        chord_sets = [(50, 57, 60, 64), (53, 60, 64, 67), (48, 55, 59, 62), (45, 55, 59, 62),
                      (50, 57, 60, 65), (53, 57, 64, 67), (48, 55, 62, 64), (45, 55, 59, 64)]
        roots = [38, 41, 36, 33, 38, 41, 36, 33]
        for bar, chord in enumerate(chord_sets):
            b = bar * 4
            for i, (at, index) in enumerate(((.25, 0), (.76, 2), (1.26, 1), (1.76, 3), (2.53, 0), (3.02, 2), (3.77, 1))):
                note(b + at, chord[index], .74 if i != 6 else .49, (.102, .062, .087, .073)[i % 4], 'wood', -.35 if i % 2 else .25, .63)
            for at, pitch, dur, level in ((0, roots[bar], .73, .31), (1.47, roots[bar], .52, .225), (2.00, roots[bar] + 7, .46, .207), (2.74, roots[bar], .77, .244)):
                note(b + at, pitch, dur, level, 'bass', 0, .01)
            for at in (0, 1.49, 2.75):
                hit(b + at, 'kick', .36 if at == 0 else .242)
            for at in (1.01, 3.02):
                hit(b + at, 'rim', .165, -.16 if at < 2 else .14)
            for i, at in enumerate((.49, .99, 1.51, 1.74, 2.50, 2.99, 3.49)):
                hit(b + at, 'hat', (.038, .022, .054, .027, .044, .020, .047)[i], [-.41, .28, .37][i % 3], i == 2)
            if bar in (3, 7):
                for at in (3.51, 3.75):
                    hit(b + at, 'rim', .075, .25)
        melody = [(0.71, 69, .51), (1.97, 65, .38), (2.48, 64, .74), (4.54, 67, .54), (5.28, 69, .36),
                  (5.78, 72, .79), (8.85, 71, .56), (9.49, 67, .58), (10.52, 64, .81), (13.48, 62, .90),
                  (16.70, 69, .56), (17.97, 72, .46), (18.48, 74, .82), (20.55, 76, .48), (21.30, 72, .39),
                  (21.80, 69, .84), (24.82, 67, .53), (25.48, 64, .52), (26.52, 62, 1.06), (29.54, 67, .53), (30.29, 64, 1.12)]
        for i, (at, pitch, duration) in enumerate(melody):
            note(at, pitch, duration, (.125, .112, .116)[i % 3], 'pluck', .25, .75)
            note(at + .375, pitch, duration * .84, .025, 'pluck', -.43, .5)
    else:
        progression = [(43, 55, 59, 62, 66), (47, 54, 59, 62, 69), (40, 55, 59, 62, 66), (48, 55, 59, 62, 64),
                       (43, 55, 59, 62, 66), (45, 57, 60, 64, 67), (48, 55, 59, 62, 64), (50, 57, 60, 64, 67)]
        for bar, chord in enumerate(progression):
            b = bar * 4
            note(b, chord[0], 3.4, .24 if bar % 2 == 0 else .182, 'felt', -.13, .86)
            for i, at in enumerate((.16, .54, 1.16, 1.80, 2.56, 3.25)):
                pitch = chord[(1, 3, 2, 4, 3, 2)[i]]
                if bar in (3, 7) and i == 5:
                    continue
                note(b + at, pitch, 2.35, (.135, .092, .096, .106, .082, .059)[i], 'felt', (i % 3 - 1) * .29, .68)
            for i, pitch in enumerate(chord[:4]):
                pad_gain = (.145, .065, .056, .047)[i] * (.81 if bar == 7 else 1)
                note(b - .21 + .08 * i, pitch, 4.65, pad_gain, 'pad', (i - 1.5) * .32, .38)
            if bar in (2, 3, 4, 5, 6):
                hit(b, 'kick', .106)
                if bar >= 4:
                    hit(b + 2.53, 'brush', .045, -.37)
        for at, pitch, dur, gain in [(1.34, 74, 2.0, .15), (3.07, 71, 2.1, .12), (5.06, 69, 2.47, .128),
                                      (8.69, 71, 2.14, .125), (10.47, 74, 2.32, .143), (12.06, 76, 2.31, .151), (14.08, 74, 2.7, .111),
                                      (17.26, 78, 2.32, .137), (18.81, 76, 2.21, .121), (20.49, 72, 2.09, .115),
                                      (22.06, 71, 2.60, .12), (25.08, 76, 2.51, .13), (27.34, 74, 2.27, .116), (29.09, 69, 2.65, .117)]:
            note(at, pitch, dur, gain, 'felt', .37, .91)
    return bus + 1.12 * room(send, rng, style)


def paper_turn(rng):
    t = clock(.78)
    bus = np.zeros((len(t), 2))
    flutter = (.75 + .16 * sine(t * (14 + 37 * t)) + .09 * sine(t * 51))
    broad_motion = np.exp(-((t - .32) / .155) ** 2)
    swoop = .53 * noise(t, rng, 410, 1750) + .28 * noise(t, rng, 1450, 6900)
    place(bus, 0, swoop * flutter * broad_motion * edge(t, .035, .159), .46, -.40 + .89 * t)
    folds = [(.065, .060, .16), (.154, .042, .11), (.209, .069, .18), (.283, .078, .24),
             (.378, .094, .48), (.466, .044, .21), (.521, .084, .19), (.591, .033, .09)]
    for at, dur, gain in folds:
        u = clock(dur)
        crunch = noise(u, rng, 970, 11500) + .48 * noise(u, rng, 240, 1500)
        crunch *= np.exp(-u / (dur * .28)) * edge(u, .0044, .015)
        place(bus, at, crunch, gain, (at - .32) * 1.4)
    t = clock(.16)
    rest = noise(t, rng, 170, 1130) * np.exp(-t / .035) * edge(t, .005, .036)
    place(bus, .516, rest, .19, .29)
    return bus


def mechanical_click(rng):
    bus = np.zeros((round(.42 * RATE), 2))
    for at, length, gain, pan in ((.052, .038, .22, -.15), (.12, .125, 1, .05), (.194, .092, .24, .16)):
        t = clock(length)
        click = .42 * noise(t, rng, 1550, 9800) * np.exp(-t / .005)
        click += .64 * sine(t * 395 + .03) * np.exp(-t / .010)
        click += .28 * sine(t * 1279 + .21) * np.exp(-t / .016)
        click += .14 * sine(t * 2323) * np.exp(-t / .011)
        click += .18 * noise(t, rng, 170, 1250) * np.exp(-t / .018)
        place(bus, at, click * edge(t, .0015, .020), gain, pan)
    return bus


def airy_wipe(rng):
    t = clock(1.64)
    position = -.56 + 1.07 * rise((t - .10) / 1.22)
    base = noise(t, rng, 93, 760) * np.exp(-((t - .75) / .34) ** 2)
    breath = noise(t, rng, 510, 2800) * np.exp(-((t - .67) / .27) ** 2)
    light = noise(t, rng, 2400, 6700) * np.exp(-((t - .61) / .18) ** 2)
    turbulence = .69 + .18 * sine(t * 6.73) + .07 * sine(t * 21.8)
    body = (.34 * base + .53 * breath + .28 * light) * turbulence * edge(t, .22, .40)
    width = .12 * noise(t, rng, 290, 3700) * np.exp(-((t - .75) / .30) ** 2) * edge(t, .18, .41)
    stereo = panize(body, position)
    stereo[:, 0] += width
    stereo[:, 1] -= width
    return stereo


def soft_impact(rng):
    bus = np.zeros((round(1.52 * RATE), 2))
    t = clock(1.31)
    f = 43 * t + 4.75 * (1 - np.exp(-t / .058))
    sub = .82 * sine(f + .055) * np.exp(-t / .245)
    body = .23 * sine(t * 87 + .58 * (1 - np.exp(-t / .056))) * np.exp(-t / .128)
    strike = .28 * noise(t, rng, 121, 870) * np.exp(-t / .035)
    strike += .13 * noise(t, rng, 1700, 5700) * np.exp(-t / .013)
    place(bus, .14, (sub + body + strike) * edge(t, .005, .30), 1)
    for position, offset in ((-.75, .035), (.73, .052)):
        dust = noise(t, rng, 220, 3870) * np.exp(-t / .24)
        place(bus, .14 + offset, dust * edge(t, .019, .31), .079, position)
    return bus


def reverse_pull(rng):
    t = clock(1.37)
    x = np.clip((t - .07) / 1.014, 0, 1)
    cut = 1 - rise((t - 1.063) / .029)
    body = noise(t, rng, 170, 1380) * x ** 1.48 + .61 * noise(t, rng, 1240, 6900) * x ** 3.6
    lift = .29 * sine(89 * t + 58 * x ** 3) + .11 * sine(178 * t + 87 * x ** 3 + .13)
    body += lift * x ** 3.2
    body *= cut * rise(t / .17)
    output = panize(body * .46, -.22 * (1 - x))
    u = clock(.22)
    lock = (.43 * noise(u, rng, 170, 6800) * np.exp(-u / .013) + .52 * sine(u * 95) * np.exp(-u / .038))
    place(output, 1.085, lock * edge(u, .0026, .072), .54)
    return output


def glass_hint(rng):
    bus = np.zeros((round(.87 * RATE), 2))
    for at, pitch, gain, side in ((.090, 76, .66, -.14), (.173, 83, .535, .20), (.232, 88, .230, .43)):
        t = clock(.59)
        f = hz(pitch)
        body = .64 * sine(t * f) * np.exp(-t / .17)
        body += .21 * sine(t * f * 2.006) * np.exp(-t / .063)
        body += .105 * sine(t * f * 2.765) * np.exp(-t / .047)
        body += .05 * noise(t, rng, 2300, 7100) * np.exp(-t / .019)
        body *= edge(t, .0085, .19)
        place(bus, at, body, gain, side)
        place(bus, at + .049, body, .13 * gain, -side * 2)
    return bus


def master(signal, level, is_loop):
    # Linear-phase filtering leaves percussion and loop wrap points aligned.
    samples = len(signal)
    pad = 0 if is_loop else 4096
    padded = np.pad(signal, ((pad, pad), (0, 0)))
    f = np.fft.rfftfreq(len(padded), 1 / RATE)
    highpass = f ** 2 / (f ** 2 + 23 ** 2)
    lowpass = (1 + (f / 15100) ** 6) ** -.5
    spectrum = np.fft.rfft(padded, axis=0)
    filtered = np.fft.irfft(spectrum * (highpass * lowpass)[:, None], n=len(padded), axis=0)[pad:pad + samples]
    if not is_loop:
        filtered *= edge(clock(samples / RATE), .012, .032)[:, None]
    # Modest saturation limits isolated peaks before output trim.
    ratio = np.max(np.abs(filtered))
    driven = np.tanh(filtered / ratio * .89)
    return driven * (10 ** (level / 20) / np.max(np.abs(driven)))


def write_wav(dest, signal, rng):
    full_scale = 2 ** 23 - 1
    scaled = signal * full_scale
    scaled += rng.random(scaled.shape) - rng.random(scaled.shape)
    pcm = np.rint(scaled).astype(np.int32).reshape(-1)
    octets = np.column_stack((pcm & 255, (pcm >> 8) & 255, (pcm >> 16) & 255)).astype(np.uint8)
    with wave.open(str(dest), 'wb') as wav:
        wav.setnchannels(2)
        wav.setsampwidth(3)
        wav.setframerate(RATE)
        wav.writeframes(octets.tobytes())


def db(amplitude):
    return 20 * np.log10(max(amplitude, 1e-12))


MUSIC = [
    ('corner-table', '街角靠窗', '放在门店探访或手作演示的旁白下，让刷鼓接住慢速切镜。', ['爵士', '松弛', '电钢琴', '旁白'], 96, 'corner', -4.5),
    ('paper-run', '纸上节拍', '用于跳剪产品功能或步骤演示，跟着木琴切换操作细节。', ['轻电子', '木琴', '跳剪', '产品演示'], 112, 'paper', -3.6),
    ('window-light', '窗边微光', '铺在风景慢镜或人物口述下，留出空间给环境声和停顿。', ['氛围', '毛毡钢琴', '慢镜', '叙事'], 80, 'light', -6.9),
]

EFFECTS = [
    ('paper-turn', '指尖翻页', '将纸张开始折过中线的画面与对齐点重合，用于资料页或书本实拍。', ['纸张', '翻页', '拟音'], .378, -6.0, paper_turn),
    ('mechanical-click', '机键扣合', '把对齐点放在实体开关压到底的一帧，适合产品按钮特写。', ['机械', '按键', '拟音'], .12, -8.0, mechanical_click),
    ('airy-wipe', '掠过气流', '用对齐点衔接横向甩镜或遮挡切换，让气流从切点两侧掠过。', ['气流', '横移', '转场'], .685, -8.0, airy_wipe),
    ('soft-impact', '低频落点', '将对齐点贴住大标题落下或物体触底的一帧。', ['低频', '冲击', '定点'], .14, -5.3, soft_impact),
    ('reverse-pull', '回吸收束', '将对齐点放在倒叙入画或快速推近结束的切点，保留前段吸入。', ['倒放感', '推近', '转场'], 1.085, -6.3, reverse_pull),
    ('glass-hint', '玻璃亮点', '将对齐点贴住已保存或已完成图标亮起的一帧。', ['提示', '确认', '玻璃音色'], .09, -7.0, glass_hint),
]


def main():
    index = []
    for i, (slug, name, usage, tags, bpm, style, level) in enumerate(MUSIC):
        rng = np.random.default_rng(2621 + i * 19)
        signal = master(music(style, bpm, rng), level, True)
        write_wav(ROOT / f'{slug}.wav', signal, rng)
        seam = db(np.max(np.abs(signal[0] - signal[-1])))
        steps = np.max(np.abs(np.diff(signal, axis=0)), axis=1)
        percentile = 100 * np.mean(steps <= np.max(np.abs(signal[0] - signal[-1])))
        print(f'{slug:18} {len(signal) / RATE:6.3f}s peak {db(np.max(np.abs(signal))):5.1f} dBFS'
              f'  RMS {db(np.sqrt(np.mean(signal ** 2))):5.1f}  seam {seam:5.1f} dBFS ({percentile:.1f} percentile)')
        index.append(dict(id=slug, name=name, group='配乐', usage=usage, tags=tags, bpm=bpm, loop=True))
    for i, (slug, name, usage, tags, sync_at, level, render) in enumerate(EFFECTS):
        rng = np.random.default_rng(5309 + i * 37)
        signal = master(render(rng), level, False)
        write_wav(ROOT / f'{slug}.wav', signal, rng)
        print(f'{slug:18} {len(signal) / RATE:6.3f}s peak {db(np.max(np.abs(signal))):5.1f} dBFS  sync {sync_at:.3f}s')
        index.append(dict(id=slug, name=name, group='音效', usage=usage, tags=tags, sync={'at': sync_at}))
    (ROOT / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()

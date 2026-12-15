"""Render this collection with Python, NumPy and FFmpeg on PATH."""

import json
import math
import re
import subprocess
import wave
from pathlib import Path

import numpy as np


RATE = 48000
ROOT = Path(__file__).resolve().parent
GAP = .32


def clock(seconds):
    return np.arange(round(seconds * RATE), dtype=np.float64) / RATE


def rise(value):
    return np.sin(np.pi / 2 * np.clip(value, 0, 1)) ** 2


def edge(t, attack, release):
    return rise(t / attack) * rise((t[-1] - t) / release)


def sine(cycles):
    return np.sin(math.tau * cycles)


def band(t, rng, low, high):
    f = np.fft.rfftfreq(len(t), 1 / RATE)
    shape = (1 + (f / high) ** 6) ** -.5
    shape *= (1 + (low / np.maximum(f, 1)) ** 6) ** -.5
    result = np.fft.irfft(np.fft.rfft(rng.standard_normal(len(t))) * shape, n=len(t))
    return result / result.std()


def place(bus, at, samples, level=1, pan=0):
    start = round(at * RATE)
    assert len(bus) >= start + len(samples)
    angle = np.pi / 4 * (1 + np.asarray(pan))
    bus[start:start + len(samples), 0] += samples * np.cos(angle) * level
    bus[start:start + len(samples), 1] += samples * np.sin(angle) * level


def blank(duration):
    return np.zeros((round(duration * RATE), 2), dtype=np.float64)


def pitch(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def hollow(phase):
    return .87 * sine(phase) + .17 * sine(3 * phase) + .055 * sine(5 * phase) + .025 * sine(7 * phase)


def spring_bubble(rng):
    out = blank(.48)
    t = clock(.35)
    phase = 498 * t + 2.5 * (1 - np.exp(-t / .014)) - 4.2 * (1 - np.exp(-t / .057))
    resonator = .78 * sine(phase) * np.exp(-t / .043)
    resonator += .25 * sine(phase * 1.51 + .1) * np.exp(-t / .022)
    grain = .14 * band(t, rng, 430, 3600) * np.exp(-t / .009)
    place(out, .069, (resonator + grain) * edge(t, .0027, .082), 1, -.14 + .85 * rise(t / .16))
    place(out, .088, sine(phase * .47) * np.exp(-t / .062) * edge(t, .011, .074), .19, -.31)
    return out


def slide_toggle(rng):
    out = blank(.46)
    t = clock(.070)
    travel = rise(t / .057)
    texture = .58 * band(t, rng, 350, 1490) + .15 * band(t, rng, 1250, 4310)
    grooves = .84 + .12 * sine(73 * t + 175 * t ** 2) + .08 * sine(168 * t)
    place(out, .057, texture * grooves * edge(t, .009, .026), .42, -.31 + .47 * travel)
    t = clock(.107)
    snap = .51 * band(t, rng, 1380, 6140) * np.exp(-t / .0031)
    snap += .28 * band(t, rng, 430, 1940) * np.exp(-t / .0085)
    seat = (.53 * sine(579 * t + .14) + .33 * sine(961 * t + .19)) * np.exp(-t / .0072)
    seat += .26 * sine(319 * t + .21) * np.exp(-t / .015)
    place(out, .124, (snap + seat) * edge(t, .0015, .027), 1, .12)
    return out


def task_complete(rng):
    out = blank(1.14)
    voices = [(.081, 55, .68, -.16, .089), (.151, 60, .54, .15, .071), (.234, 64, .45, .27, .086),
              (.234, 67, .22, -.32, .102), (.267, 72, .082, .39, .097)]
    t = clock(.79)
    for at, key, gain, pan, attack in voices:
        f = pitch(key)
        phase = t * f + .008 * sine(4.3 * t)
        wavelet = .78 * sine(phase) + .158 * sine(2 * phase + .17) + .081 * sine(3 * phase) * np.exp(-t / .21)
        texture = .021 * band(t, rng, 350, 1830) * np.exp(-t / .15)
        note = (wavelet + texture) * edge(t, attack, .26) * np.exp(-t / .236)
        place(out, at, note, gain, pan)
        place(out, at + .064, note, gain * .13, -pan * 1.65)
    return out


def entry_error(rng):
    out = blank(.73)
    t = clock(.17)
    for at, f, gain, pan in ((.074, 352, .60, -.15), (.213, 264, .77, .17)):
        phase = f * t + .68 * (1 - np.exp(-t / .009))
        body = .63 * hollow(phase) + .29 * hollow(phase * 1.191) + .10 * sine(phase * .5)
        contact = .076 * band(t, rng, 440, 2670) * np.exp(-t / .015)
        shape = edge(t, .006, .063) * np.exp(-t / .077)
        place(out, at, (body + contact) * shape, gain, pan)
        place(out, at + .037, body * shape, gain * .087, -pan * 2)
    return out


def shutter_snap(rng):
    out = blank(.62)
    parts = [(.048, .050, .23, 610, 3500, 890), (.137, .073, 1, 1100, 11700, 956),
             (.159, .064, .70, 785, 9400, 683), (.203, .045, .36, 1120, 6280, 1097),
             (.248, .097, .34, 290, 3150, 347)]
    for i, (at, dur, gain, lo, hi, partial) in enumerate(parts):
        t = clock(dur)
        leaf = .52 * band(t, rng, lo, hi) * np.exp(-t / .0088)
        blade = .34 * sine(partial * t + .15) * np.exp(-t / .013)
        blade += .18 * sine(partial * 1.672 * t + .21) * np.exp(-t / .008)
        part = (leaf + blade) * edge(t, .0018, .018)
        place(out, at, part, gain, (-.31, .11, -.16, .22, .37)[i])
        place(out, at + .032, part, .065 * gain, (-1) ** i * .58)
    return out


def arcade_pickup(rng):
    out = blank(.81)
    for i, (at, key, duration) in enumerate(((.061, 66, .070), (.118, 69, .071), (.174, 77, .081),
                                              (.230, 75, .076), (.283, 82, .32))):
        t = clock(duration)
        f = pitch(key)
        phase = f * t + .023 * sine(t * 13)
        square = hollow(phase) + .17 * hollow(phase * 2 + .12)
        body = square * edge(t, .004, min(.115, duration / 3)) * np.exp(-t / (.16 if i == 4 else .057))
        place(out, at, body, (.58, .49, .58, .46, .64)[i], (-.25, .08, -.13, .23, .29)[i])
        place(out, at + .025, body, .09, -.44)
    return out


def countdown_go(rng):
    out = blank(2.20)
    for i, at in enumerate((.075, .535, .995, 1.455)):
        last = i == 3
        t = clock(.53 if last else .21)
        f = pitch(78 if last else 66)
        carrier = sine(f * t) + .185 * sine(f * t * 2.003 + .2) * np.exp(-t / .064)
        if last:
            carrier += .24 * sine(f * t * .749 + .17) * np.exp(-t / .145)
        tick = carrier * edge(t, .006, .10) * np.exp(-t / (.14 if last else .046))
        place(out, at, tick, .78 if last else .40 + .045 * i, (.02, -.10, .10, .02)[i])
        place(out, at + .027, tick, .10, -.52)
    return out


def tape_stop(rng):
    out = blank(1.49)
    start = .052
    t = clock(1.13)
    ramp = np.clip((t - .29) / .61, 0, 1)
    speed = np.maximum(.036, 1 - ramp ** 1.56)
    flutter = .0035 * sine(t * 12.7) + .0008 * sine(t * 28.1)
    tape = np.cumsum(speed + flutter) / RATE
    cutoff = 1 - rise((t - .859) / .055)
    volume = rise(t / .10) * cutoff * (.67 + .33 * speed)
    for midi, gain, pan in ((53, .45, -.22), (60, .33, .28), (68, .23, -.39)):
        phase = pitch(midi) * tape + .014 * sine(t * 5)
        voice = hollow(phase) + .23 * sine(phase * 1.998 + .14)
        place(out, start, voice * volume, gain, pan)
    hiss = band(t, rng, 965, 7600) * volume * speed
    slow_scrub = band(t, rng, 135, 1300) * volume * (1 - speed) ** .72
    place(out, start, .095 * hiss + .12 * slow_scrub, 1, .43)
    u = clock(.24)
    stop = (.42 * sine(u * 138) + .59 * band(u, rng, 319, 1920)) * np.exp(-u / .037)
    place(out, .952, stop * edge(u, .0032, .072), .38, .11)
    return out


def marker_underline(rng):
    out = blank(.84)
    t = clock(.58)
    pressure = .48 * rise(t / .12) + .52 * np.exp(-((t - .25) / .108) ** 2)
    pressure *= rise(t / .020) * rise((t[-1] - t) / .167)
    motion = .88 + .094 * sine(4.6 * t + 19 * t ** 2) + .06 * sine(39.1 * t)
    drift = rise(t / .45)
    friction = .45 * band(t, rng, 220, 570) + .29 * band(t, rng, 520, 1370)
    friction += (.091 + .029 * pressure) * band(t, rng, 1180, 2280)
    place(out, .079, friction * pressure * motion, 1, -.21 + .46 * drift)
    u = clock(.081)
    contact = .55 * band(u, rng, 270, 1140) + .173 * sine(427 * u + .14)
    place(out, .079, contact * np.exp(-u / .010) * edge(u, .0027, .025), .49, -.24)
    u = clock(.096)
    for at, f, weight in ((.237, 793, .18), (.338, 989, .23), (.443, 850, .135)):
        phase = f * u - 3.1 * (1 - np.exp(-u / .027))
        chirp = .67 * sine(phase + .11 * sine(u * 51)) + .20 * sine(phase * 2.11 + .13)
        rasp = .18 * band(u, rng, 420, 1720)
        place(out, at, (chirp + rasp) * np.exp(-u / .020) * edge(u, .005, .034), weight, .11)
    return out


def rubber_stamp(rng):
    out = blank(.69)
    t = clock(.30)
    pressure = .70 * sine(127 * t + .10) * np.exp(-t / .039)
    pressure += .38 * sine(181 * t + .04) * np.exp(-t / .032)
    desk = .29 * sine(267 * t + .17) * np.exp(-t / .024)
    strike = .28 * band(t, rng, 185, 1130) * np.exp(-t / .016)
    strike += .065 * band(t, rng, 820, 2200) * np.exp(-t / .007)
    place(out, .126, (pressure + desk + strike) * edge(t, .0043, .067), 1)
    pad = band(t, rng, 154, 732) * np.exp(-t / .028) * edge(t, .007, .061)
    place(out, .129, pad, .13, -.44)
    place(out, .132, pad, .082, .43)
    u = clock(.19)
    peel = .58 * band(u, rng, 280, 1640) + .16 * band(u, rng, 630, 2380)
    place(out, .303, peel * np.exp(-u / .037) * edge(u, .010, .047), .104, -.19)
    return out


def data_scroll(rng):
    out = blank(1.24)
    timings = (.067, .158, .237, .307, .366, .417, .464, .506, .546, .590, .643, .705, .784)
    keys = (55, 60, 57, 62, 64, 60, 69, 66, 71, 72, 67, 62, 60)
    t = clock(.09)
    for i, (at, key) in enumerate(zip(timings, keys)):
        phase = pitch(key) * t
        scan = .56 * sine(phase) + .21 * sine(phase * 1.997 + .28) + .16 * band(t, rng, 800, 4200)
        grain = scan * edge(t, .003, .020) * np.exp(-t / .031)
        place(out, at, grain, .37 + .15 * math.sin(i * .25), .41 * math.sin(i * .94))
    u = clock(.33)
    latch = (.77 * sine(371 * u) + .16 * sine(557 * u + .17)) * np.exp(-u / .072)
    place(out, .871, latch * edge(u, .005, .092), .66, .07)
    return out


def scene_fold(rng):
    out = blank(1.48)
    voices = [(.098, 784, .52, -.26), (.163, 659, .51, .31), (.250, 587, .58, -.32),
              (.365, 440, .51, .30), (.501, 330, .48, .01), (.501, 220, .23, -.16)]
    t = clock(.69)
    for i, (at, f, gain, pan) in enumerate(voices):
        phase = t * f + 2.23 * (1 - np.exp(-t / .12))
        body = .56 * sine(phase) + .27 * sine(phase * 2.002 + .1) * np.exp(-t / .091)
        body += .041 * band(t, rng, 300, 1700) * np.exp(-t / .19)
        shaped = body * (1 + .13 * sine(t * 24 + i * .17)) * np.exp(-t / .14) * edge(t, .014, .20)
        place(out, at, shaped, gain, pan)
        place(out, at + .073, shaped, gain * .23, -pan * 1.6)
        place(out, at + .116, shaped, gain * .087, pan * 2)
    return out


# Each sync time identifies the transient or musical cue that meets the visual edit.
EFFECTS = [
    ('spring-bubble', '弹起气泡', '把对齐点放在小浮层弹开的第一帧，用短促弹音表现展开。', ['界面', '弹出', '气泡'], .069, -7.0, spring_bubble),
    ('slide-toggle', '滑轨拨动', '将对齐点贴在切换钮滑到另一侧的时刻，前段声响跟随滑动。', ['界面', '开关', '滑动'], .124, -7.4, slide_toggle),
    ('task-complete', '柔和确认', '将对齐点贴住任务状态变为已完成的一帧，保留前段上行的暖和弦。', ['界面', '完成', '合成器'], .234, -8.6, task_complete),
    ('entry-error', '输入退回', '用于无效输入或受阻操作，把第一次短鸣贴在错误状态出现的一帧。', ['界面', '出错', '双脉冲'], .074, -7.3, entry_error),
    ('shutter-snap', '叶片快门', '把对齐点贴在照片定格或闪白的一帧，保留周围几声连贯的叶片动作。', ['相机', '快门', '拟音'], .137, -5.9, shutter_snap),
    ('arcade-pickup', '街机拾取', '用于拾取道具或获得计数，将第一颗电子音贴住道具消失的一帧。', ['游戏', '拾取', '复古电子'], .061, -8.6, arcade_pickup),
    ('countdown-go', '三拍起跑', '把末尾亮音对齐开始帧，前面三声可配合数字倒计时。', ['倒计时', '开场', '节拍'], 1.455, -7.3, countdown_go),
    ('tape-stop', '磁带刹停', '将停转声贴住画面冻结或音乐切断的时刻，给前段减速留近一秒。', ['磁带', '减速', '停格'], .952, -10.0, tape_stop),
    ('marker-underline', '记号笔划线', '把对齐点贴在笔尖触纸的一帧，适合划出短下划线。', ['标记笔', '标注', '摩擦'], .079, -7.9, marker_underline),
    ('rubber-stamp', '橡皮盖印', '把主要拍击贴在印章按实的一帧，后半段对应橡皮离开纸面。', ['印章', '盖章', '拟音'], .126, -6.2, rubber_stamp),
    ('data-scroll', '数字归位', '数字或选项快速滚动后，把末尾定音和最终值出现的一帧对齐。', ['数据', '滚动', '计数'], .871, -7.3, data_scroll),
    ('scene-fold', '音阶落幕', '将第一声贴住章节切换或旧画面退出的一帧，让后续下行音阶过渡到新画面。', ['章节', '转场', '下行'], .098, -7.0, scene_fold),
]


def master(samples, peak_db):
    pad = 3072
    padded = np.pad(samples, ((pad, pad), (0, 0)))
    f = np.fft.rfftfreq(len(padded), 1 / RATE)
    shape = (f ** 2 / (f ** 2 + 28 ** 2)) * (1 + (f / 15300) ** 6) ** -.5
    spectrum = np.fft.rfft(padded, axis=0) * shape[:, None]
    out = np.fft.irfft(spectrum, n=len(padded), axis=0)[pad:-pad]
    out *= edge(clock(len(out) / RATE), .006, .027)[:, None]
    out = np.tanh(out / np.max(np.abs(out)) * .69)
    return out * (10 ** (peak_db / 20) / np.max(np.abs(out)))


def pcm24(samples, rng):
    scale = 2 ** 23 - 1
    dither = rng.random(samples.shape) - rng.random(samples.shape)
    integers = np.rint(samples * scale + dither).astype(np.int32).reshape(-1)
    bytes_ = np.column_stack((integers & 255, (integers >> 8) & 255, (integers >> 16) & 255))
    return bytes_.astype(np.uint8).tobytes()


def write_wav(path, pcm):
    with wave.open(str(path), 'wb') as wav:
        wav.setparams((2, 3, RATE, 0, 'NONE', 'not compressed'))
        wav.writeframes(pcm)


def loudness(path):
    output = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, check=True, text=True, encoding='utf-8', errors='replace',
    ).stderr.rsplit('Summary:', 1)[-1]
    integrated = float(re.search(r'\bI:\s+([-.\d]+) LUFS', output).group(1))
    peak = float(re.search(r'\bPeak:\s+([-.\d]+) dBFS', output).group(1))
    return {'integratedLufs': integrated, 'truePeakDbtp': peak}


def main():
    items = []
    tracks = []
    for i, (slug, name, usage, tags, at, peak, render) in enumerate(EFFECTS):
        rng = np.random.default_rng(2191 + 193 * i)
        samples = master(render(rng), peak)
        pcm = pcm24(samples, rng)
        target = ROOT / (slug + '.wav')
        write_wav(target, pcm)
        tracks.append(pcm)
        metrics = loudness(target)
        items.append(dict(id=slug, name=name, group='音效', usage=usage, tags=tags, sync={'at': at}, loudness=metrics))
        print(f'{slug:20} {len(samples) / RATE:5.3f}s   sync {at:5.3f}s   '
              f'{metrics["integratedLufs"]:5.1f} LUFS   {metrics["truePeakDbtp"]:4.1f} dBTP')
    audition = b'\0' * (round(GAP * RATE) * 6)
    write_wav(ROOT / 'audition.wav', audition.join(tracks))
    (ROOT / 'index.json').write_text(json.dumps(items, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()

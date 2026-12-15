"""Original edit cues and their alignment markers in seconds."""

import numpy as np

from synthesis import band, blank, clock, edge, phase_from_frequency, pitch, place, rise, sine


def whip_cut(rng):
    out = blank(.48)
    t = clock(.31)
    sweep = rise(t / .15)
    air = .43 * band(t, rng, 330, 2200) * np.exp(-((t - .133) / .057) ** 2)
    air += .35 * band(t, rng, 1400, 6650) * np.exp(-((t - .139) / .030) ** 2)
    resonance = .23 * sine(phase_from_frequency(750 + 590 * sweep - 430 * sweep ** 3))
    air += resonance * np.exp(-((t - .117) / .041) ** 2)
    place(out, .047, air * edge(t, .019, .043), .88, -.54 + .99 * sweep)
    t = clock(.13)
    snap = .52 * band(t, rng, 1770, 7600) * np.exp(-t / .006)
    snap += .34 * band(t, rng, 560, 1870) * np.exp(-t / .021)
    place(out, .190, snap * edge(t, .0017, .023), .73, .20)
    return out


def caption_tap(rng):
    out = blank(.43)
    t = clock(.26)
    tone = .51 * sine(876 * t + .11) * np.exp(-t / .032)
    tone += .38 * sine(1403 * t + .20) * np.exp(-t / .016)
    tone += .17 * sine(2071 * t + .35) * np.exp(-t / .008)
    felt = .24 * band(t, rng, 910, 3790) * np.exp(-t / .011)
    place(out, .063, (tone + felt) * edge(t, .0026, .074), 1, .06)
    t = clock(.14)
    bounce = (.28 * sine(669 * t) + .31 * band(t, rng, 670, 2520)) * np.exp(-t / .015)
    place(out, .081, bounce * edge(t, .005, .035), .20, -.31)
    return out


def flash_thread(rng):
    out = blank(.84)
    t = clock(.62)
    rise_to_flash = rise((t + .008) / .126)
    after_flash = np.maximum(t - .12, 0)
    light = rise_to_flash * np.exp(-after_flash / .14)
    phase = phase_from_frequency(1390 + 1230 * rise_to_flash - 1120 * (1 - np.exp(-after_flash / .22)))
    carrier = .46 * sine(phase) + .23 * sine(phase * 1.409 + .19) * np.exp(-after_flash / .073)
    filament = .23 * band(t, rng, 2020, 6890) * (.8 + .2 * sine(t * 61))
    place(out, .059, (carrier + filament) * light * edge(t, .017, .095), 1, -.25 + .62 * rise(t / .25))
    t = clock(.22)
    blink = .44 * band(t, rng, 1790, 5710) * np.exp(-t / .022)
    place(out, .179, blink * edge(t, .0034, .043), .52, .02)
    return out


def tension_catch(rng):
    out = blank(1.91)
    t = clock(1.44)
    intensity = np.clip((t - .12) / 1.24, 0, 1)
    cutoff = 1 - rise((t - 1.362) / .032)
    body = np.zeros((len(t), 2))
    for i, (f, gain, pan) in enumerate(((112, .38, -.17), (167, .33, .15), (222, .23, -.35), (288, .136, .42))):
        phase = phase_from_frequency(f * (1 + .19 * intensity + 3.35 * intensity ** (1.92 + .16 * i)))
        amplitude = (.12 + .88 * intensity ** 1.62) * cutoff * rise(t / .16)
        grain = .26 * sine(phase * 2.008 + .12) + .68 * sine(phase + .018 * sine((5.2 + i) * t))
        place(body, 0, grain * amplitude, gain, pan)
    tremor = .81 + .19 * sine(9.3 * t + 13.4 * t ** 2)
    place(out, .060, body * tremor[:, None])
    edge_grain = band(t, rng, 331, 3070) * intensity ** 3.4 * cutoff
    place(out, .060, edge_grain, .18, .19)
    return out


def magnet_splice(rng):
    out = blank(.58)
    bursts = ((.059, .025, 640, .42), (.095, .018, 835, .46), (.131, .069, 220, 1.0),
              (.168, .023, 457, .66), (.202, .035, 349, .39), (.256, .024, 268, .16))
    for i, (at, duration, f, gain) in enumerate(bursts):
        t = clock(duration)
        phase = phase_from_frequency(f + 54 * sine(t * 103))
        magnetic = .55 * sine(phase) + .28 * sine(phase * 3.004 + .22) + .109 * sine(phase * 5.09)
        burr = .29 * band(t, rng, 400 + 40 * i, 3700)
        tremor = .77 + .23 * sine((54 + 13 * i) * t + .25)
        envelope = edge(t, .0029, .009)
        place(out, at, (magnetic + burr) * tremor * envelope, gain, (-.43, .31, -.09, .48, -.35, .24)[i])
    return out


def reel_afterglow(rng):
    out = blank(2.58)
    t = clock(2.22)
    for i, (midi, gain, pan) in enumerate(((45, .57, .00), (52, .35, -.31), (57, .30, .34), (64, .20, -.45), (71, .11, .55))):
        f = pitch(midi)
        phase = f * t + .049 * sine((.6 + .13 * i) * t)
        mode = .69 * sine(phase) + .237 * sine(phase * 1.998 + .21) * np.exp(-t / .64)
        mode += .106 * sine(phase * 3.005 + .17) * np.exp(-t / .23)
        note = mode * np.exp(-t / (.89 - .068 * i)) * edge(t, .026 + .015 * i, .47)
        at = .109 + .012 * i
        place(out, at, note, gain, pan)
        place(out, at + .074, note, .22 * gain, -.79 * pan)
        place(out, at + .121, note, .10 * gain, pan * 1.29)
    t = clock(.56)
    felt = .41 * band(t, rng, 240, 2050) * np.exp(-t / .065)
    place(out, .109, felt * edge(t, .011, .12), .23)
    return out


def reel_rewind(rng):
    out = blank(1.30)
    for i, (at, f, length, gain) in enumerate(((.054, 340, .16, .33), (.170, 398, .14, .46), (.273, 474, .13, .54),
                                              (.366, 528, .13, .65), (.452, 580, .12, .70), (.534, 660, .12, .79),
                                              (.610, 740, .12, .76), (.686, 832, .12, .70), (.768, 910, .12, .58))):
        t = clock(length)
        speed = f * (.81 + .49 * rise(t / length))
        phase = phase_from_frequency(speed + 43 * sine(t * (23 + 2 * i)))
        motor = .55 * sine(phase) + .175 * sine(phase * 2.012 + .15) + .087 * sine(phase * 3.16)
        texture = .24 * band(t, rng, 550 + 84 * i, 4680) * (.71 + .29 * sine(t * 43))
        place(out, at, (motor + texture) * edge(t, .014, length * .47), gain, -.39 + i * .084)
    t = clock(.26)
    latch = (.52 * band(t, rng, 330, 2510) + .59 * sine(181 * t + .055)) * np.exp(-t / .041)
    place(out, .891, latch * edge(t, .0034, .066), .52, .10)
    return out


def camera_undersweep(rng):
    out = blank(1.01)
    t = clock(.80)
    passby = rise(t / .67)
    fall = 1 - rise((t - .23) / .19)
    f = 65 + 93 * fall
    motion = phase_from_frequency(f)
    core = .61 * sine(motion) + .20 * sine(motion * 2.01 + .21)
    air = .27 * band(t, rng, 72, 620) + .12 * band(t, rng, 265, 1290)
    envelope = np.exp(-((t - .285) / .153) ** 2) * edge(t, .10, .12)
    place(out, .051, (core + air) * envelope, 1, -.64 + 1.23 * passby)
    return out


def reveal_hold(rng):
    out = blank(1.31)
    t = clock(.75)
    for i, (at, f, pan, gain) in enumerate(((.071, 392, -.27, .32), (.156, 467, .22, .28), (.216, 554, .11, .31))):
        cutoff = 1 - rise((t + at - .415) / .012)
        shape = np.exp(-t / .36) * rise(t / .026) * cutoff
        wobble = .034 * sine(t * (7.3 + i))
        body = .63 * sine(f * t + wobble) + .23 * sine(f * t * 2.014 + .11)
        scratch = .075 * band(t, rng, 710, 2810) * np.exp(-t / .071)
        place(out, at, (body + scratch) * shape, gain, pan)
    u = clock(.23)
    thumb = (.49 * sine(287 * u + .16) + .27 * band(u, rng, 248, 1240)) * np.exp(-u / .024)
    place(out, .427, thumb * edge(u, .0044, .052), .38)
    u = clock(.32)
    answer = (.58 * sine(277 * u) + .26 * sine(414 * u + .23)) * np.exp(-u / .061)
    place(out, .797, answer * edge(u, .011, .076), .19, .24)
    return out


EFFECTS = [
    ('whip-cut', '短鞭甩切', '把鞭梢贴在甩镜跳切的一帧，前后短尾适合快速换景。', ['甩镜', '鞭甩', '快切', '运镜'], .190, -6.8, whip_cut),
    ('caption-tap', '字幕轻叩', '把干脆的叩声贴住小标题、注释或字号较小的字幕弹入帧。', ['字幕', '文字弹入', '卡点', '轻叩'], .063, -8.0, caption_tap),
    ('flash-thread', '闪白拉丝', '让拉丝的亮点和闪白峰值同帧，适合从慢镜切到下一镜。', ['闪白', '光线', '拉丝', '转场'], .179, -8.3, flash_thread),
    ('tension-catch', '悬念骤停', '把音色骤停的位置贴在结论前的切黑或静帧，保留前段升高和后段停顿。', ['悬念', '上升', '急停', '切黑'], 1.454, -7.9, tension_catch),
    ('magnet-splice', '磁性故障切', '把中间最重的一段贴在像素撕裂或跳帧处，让前后碎音包住这次故障。', ['故障', '毛刺', '跳帧', '磁性'], .131, -7.3, magnet_splice),
    ('reel-afterglow', '电影余响', '把暖和弦的起音放在片名落下或段落收尾处，尾音可延续到黑场。', ['电影', '片尾', '尾音', '和弦'], .109, -9.0, reel_afterglow),
    ('reel-rewind', '卷轴倒带', '把卷轴卡住的落点贴在回忆画面结束的一帧，前面的颤动配合倒放。', ['倒带', '回忆', '卷轴', '磁带'], .891, -9.0, reel_rewind),
    ('camera-undersweep', '运镜低掠', '把低音最接近镜头的时刻贴在掠过前景的一帧，适合低机位跟拍。', ['运镜', '低频', '掠过', '跟拍'], .336, -8.0, camera_undersweep),
    ('reveal-hold', '反转留拍', '让声音中断贴住画面反转的一帧，等后面的小回音再揭晓结果。', ['反转', '停顿', '揭晓', '卡点'], .427, -7.9, reveal_hold),
]

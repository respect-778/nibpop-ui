"""Five original scores. Event positions and note lengths are in quarter-note beats."""

from synthesis import MusicMix


def tide_station(bpm, rng):
    mix = MusicMix(bpm, 32, rng)
    chords = [(38, 53, 57, 60, 64), (34, 53, 57, 60, 65), (33, 53, 57, 60, 67), (36, 52, 55, 59, 62),
              (38, 53, 57, 60, 64), (31, 50, 55, 58, 62), (34, 53, 57, 60, 65), (36, 52, 55, 58, 62)]
    for bar, pitches in enumerate(chords):
        b = 4 * bar
        root, third, fifth, upper, color = pitches
        mix.note(b - .34, root, 4.88, .14, 'bow', .02, .57)
        for i, tone in enumerate((third, fifth, upper)):
            mix.note(b - .32 + .084 * i, tone, 4.87, (.067, .055, .042)[i], 'bow', (-.62, .38, .54)[i], .68)
        for offset, tone, gain in ((.52, root + 24, .103), (1.20, fifth, .080), (2.32, upper, .086), (3.12, color, .071)):
            if not (bar in (3, 7) and offset >= 3):
                mix.note(b + offset, tone, 1.52, gain, 'nylon', -.29 if offset < 2 else .22, .66)
        if bar not in (0, 7):
            mix.hit(b + .08, 'frame', .076 if bar > 2 else .056, -.04, .41)
        if bar in (2, 4, 5, 6):
            mix.hit(b + 2.69, 'brush', .043, .41, .30)
    phrase = [(1.47, 69, 2.25, .113), (3.44, 67, 1.51, .077), (5.23, 65, 2.31, .096), (7.20, 72, 1.90, .103),
              (9.58, 69, 2.73, .102), (12.81, 67, 2.3, .084), (15.31, 64, 2.61, .065), (17.48, 69, 1.69, .103),
              (19.15, 74, 2.24, .107), (21.36, 72, 2.44, .098), (24.29, 70, 1.72, .087), (26.20, 65, 2.17, .080),
              (28.62, 67, 2.07, .074), (30.72, 64, 2.20, .054)]
    for i, (at, midi, length, gain) in enumerate(phrase):
        mix.note(at, midi, length, gain, 'vibes', .24 + .09 * (i % 3), .97)
    return mix.finish(1.22, 2980, 1.2)


def catwalk_cut(bpm, rng):
    mix = MusicMix(bpm, 32, rng)
    bass = [[42, 42, 49, 52, 54], [42, 42, 54, 52, 49], [45, 45, 52, 56, 57], [40, 40, 47, 49, 52],
            [42, 42, 49, 52, 54], [42, 54, 52, 49, 45], [47, 47, 54, 57, 59], [40, 47, 49, 51, 40]]
    chords = [(57, 61, 64, 68), (57, 61, 64, 66), (57, 61, 64, 71), (56, 59, 61, 66),
              (57, 61, 64, 68), (57, 61, 64, 66), (57, 62, 66, 69), (56, 59, 62, 66)]
    for bar, chord in enumerate(chords):
        b = 4 * bar
        offsets = (.01, .79, 1.55, 2.31, 2.86) if bar % 2 == 0 else (.01, 1.27, 1.78, 2.31, 3.54)
        for i, (at, midi) in enumerate(zip(offsets, bass[bar])):
            mix.note(b + at, midi, (.68, .36, .54, .44, .37)[i], (.275, .194, .224, .194, .17)[i], 'electric_bass', .0, .035)
        for i, off in enumerate((.54, 1.54, 2.81, 3.57)):
            for j, midi in enumerate(chord):
                if i == 1 and j == 3 and bar in (1, 3, 7):
                    continue
                mix.note(b + off + j * .013, midi, (.48, .31, .51, .34)[i], (.089, .056, .071, .048)[i] * (1 - .11 * j),
                         'tine', (-.44, -.22, .29, .46)[j], .46)
        for at, gain in ((0, .275), (.79 if bar % 2 == 0 else 1.27, .18), (2.0, .246), (2.84, .214)):
            mix.hit(b + at, 'kick', gain)
        mix.hit(b + 1.016, 'clap', .122, -.12, .25)
        mix.hit(b + 3.028, 'clap', .134, .13, .26)
        for i, at in enumerate((.29, .55, .80, 1.54, 2.29, 2.55, 3.28, 3.55)):
            mix.hit(b + at, 'open' if i in (3, 7) else 'hat', (.034, .061, .026, .071, .030, .063, .026, .068)[i],
                    (-.49, .31, .36, -.26)[i % 4], .11)
        if bar in (3, 7):
            mix.hit(b + 3.74, 'block', .10, -.21, .31)
    calls = [(1.29, 69, .40), (2.02, 66, .62), (3.21, 73, .35), (5.63, 69, .44), (6.32, 68, .48),
             (8.81, 73, .41), (9.29, 76, .35), (10.03, 78, .74), (12.87, 71, .48), (14.29, 68, .65),
             (17.27, 69, .38), (18.04, 66, .62), (19.34, 78, .45), (21.62, 73, .36), (22.33, 69, .52),
             (24.82, 74, .42), (25.29, 76, .35), (26.03, 81, .69), (28.84, 76, .48), (30.31, 68, .68)]
    for i, (at, midi, duration) in enumerate(calls):
        gain = (.108, .097, .126)[i % 3]
        mix.note(at, midi, duration, gain, 'tine', .36, .67)
        mix.note(at + .377, midi, duration, gain * .21, 'tine', -.55, .40)
    return mix.finish(.53, 3900, .91)


def pocket_waltz(bpm, rng):
    mix = MusicMix(bpm, 36, rng)
    harmony = [(43, 55, 59, 62), (47, 54, 59, 62), (45, 57, 60, 64), (38, 54, 57, 60),
               (43, 55, 59, 62), (42, 54, 60, 63), (40, 55, 59, 64), (45, 55, 61, 64),
               (48, 55, 60, 64), (50, 54, 57, 62), (43, 55, 59, 64), (38, 54, 57, 60)]
    for bar, (root, middle, third, high) in enumerate(harmony):
        b = 3 * bar
        mix.note(b + .015, root, .88, .275 if bar % 4 == 0 else .234, 'pizz', -.13, .24)
        if bar not in (3, 7, 11):
            mix.note(b + 2.23, root + 12, .64, .125, 'pizz', -.26, .35)
        for at, gain in [(1.03, .092), (2.043, .081)]:
            mix.note(b + at, middle, .73, gain, 'pizz', -.30, .49)
            mix.note(b + at + .025, third, .60, .82 * gain, 'pizz', .31, .54)
            mix.note(b + at + .043, high, .55, .63 * gain, 'pizz', .44, .59)
        mix.hit(b + .051, 'frame', .090, -.13, .11)
        if bar > 1:
            mix.hit(b + 1.029, 'block', .07 if bar % 2 else .061, .44, .25)
        mix.hit(b + 2.074, 'brush', .065, -.34, .22)
        if bar in (2, 6, 8):
            mix.hit(b + 2.63, 'block', .056, .20, .28)
    dance = [(0.56, 67, .52), (1.10, 71, .52), (1.70, 74, .71), (2.60, 72, .44), (3.37, 71, .72), (4.27, 66, .45),
             (5.05, 69, .69), (6.65, 72, .47), (7.10, 76, .47), (7.73, 74, .78), (9.78, 72, .52), (10.43, 69, .65),
             (12.55, 67, .52), (13.09, 71, .54), (13.69, 74, .67), (14.63, 76, .48), (15.39, 75, .71), (16.26, 72, .51),
             (17.16, 69, .77), (18.64, 71, .54), (19.23, 76, .51), (19.82, 79, .66), (21.36, 76, .53), (21.94, 73, .56),
             (22.62, 69, .91), (24.53, 72, .59), (25.16, 76, .51), (25.72, 79, .78), (27.61, 78, .48), (28.31, 74, .64),
             (30.53, 71, .52), (31.1, 76, .48), (32.05, 74, .72), (33.53, 72, .52), (34.19, 69, .56), (35.16, 66, .65)]
    for i, (at, midi, duration) in enumerate(dance):
        level = (.155, .125, .140, .104)[i % 4]
        mix.note(at, midi, duration, level, 'wood', .15 if at < 12 else .23, .76)
        if 12 < at < 30 and i % 4 in (0, 2):
            mix.note(at + .039, midi - 12, duration * .79, .59 * level, 'pizz', -.41, .46)
    return mix.finish(.44, 3700, .91)


def evidence_line(bpm, rng):
    mix = MusicMix(bpm, 32, rng)
    beds = [(37, 49, 56, 59), (37, 49, 54, 59), (38, 50, 57, 61), (35, 47, 54, 57),
            (37, 49, 56, 64), (33, 45, 52, 56), (38, 50, 57, 61), (32, 44, 50, 59)]
    for bar, (root, lo, mid, top) in enumerate(beds):
        b = 4 * bar
        mix.note(b - .23, root, 4.71, .149 if bar > 2 else .117, 'bow', .04, .30)
        mix.note(b + .047, lo, 3.9, .059, 'bow', -.48, .61)
        mix.note(b + .72, mid, 3.38, .047, 'bow', .51, .81)
        mix.note(b + 1.37, top, 3.01, .041, 'bow', .35, .72)
        for i, (offset, midi) in enumerate(((.044, lo), (.79, mid), (1.54, top), (2.31, mid), (3.073, lo), (3.61, mid))):
            if bar in (0, 3, 7) and i in (3, 5):
                continue
            mix.note(b + offset, midi, (.69, .59, .48)[i % 3], (.142, .089, .116, .073, .12, .081)[i],
                     'pizz', (-.23, .20, .13)[i % 3], .56)
        if bar in (1, 2, 4, 5, 6, 7):
            mix.hit(b + .042, 'soft_kick', .134 if bar >= 4 else .095)
        if bar in (1, 4, 5, 6):
            mix.hit(b + 2.32, 'frame', .11, -.15, .46)
        for i, at in enumerate((.39, 1.27, 2.71, 3.27)):
            if bar > 1 or i % 2 == 0:
                mix.hit(b + at, 'tick', .054 + .014 * (i % 3), (-.40, .40, .24)[i % 3], .49)
    motif = [(1.27, 68, 1.40, .096), (2.78, 71, 1.59, .088), (5.39, 66, 1.62, .084), (8.60, 69, 1.48, .091),
             (10.57, 73, 1.81, .104), (13.75, 71, 1.72, .088), (17.22, 68, 1.34, .111), (18.72, 76, 1.21, .098),
             (19.76, 71, 1.85, .101), (21.36, 69, 1.59, .089), (24.61, 73, 1.38, .111), (26.13, 74, 1.85, .097),
             (29.42, 71, 1.70, .088), (31.03, 62, 1.21, .076)]
    for at, midi, length, gain in motif:
        mix.note(at, midi, length, gain, 'cimb', -.32 if midi % 2 else .32, .95)
        mix.note(at + .513, midi, length * .83, gain * .22, 'cimb', .53 if midi % 2 else -.48, .77)
    return mix.finish(.89, 2720, 1.26)


def pixel_commute(bpm, rng):
    mix = MusicMix(bpm, 32, rng)
    chords = [(38, 57, 62, 66, 69), (43, 59, 62, 67, 71), (35, 57, 62, 66, 69), (45, 57, 61, 64, 71),
              (38, 57, 62, 66, 69), (43, 57, 62, 67, 71), (40, 55, 59, 62, 66), (45, 57, 61, 64, 69)]
    for bar, (root, *chord) in enumerate(chords):
        b = 4 * bar
        for i, (at, key, length) in enumerate(((0, root, .54), (.72, root + 12, .51), (1.51, root, .44),
                                                (2.03, root + 7, .64), (2.76, root, .47), (3.50, root + 12, .41))):
            mix.note(b + at, key, length, (.237, .150, .179, .197, .158, .149)[i], 'bass', 0, .026)
        for at, power in ((.04, 1), (1.53, .65), (2.53, .73)):
            for i, midi in enumerate(chord[:3]):
                mix.note(b + at + .019 * i, midi, .86, .064 * power, 'soft_chord', (-.46, -.22, .34)[i], .68)
        for i, at in enumerate((.278, .78, 1.28, 1.78, 2.28, 2.78, 3.28, 3.78)):
            if bar % 4 == 3 and i == 7:
                continue
            mix.note(b + at, chord[(0, 2, 3, 1)[i % 4]] + 12, .31 if i % 2 else .39, .054 if i % 2 else .068,
                     'chip', -.39 if i % 2 else .38, .41)
        for at, gain in ((0, .26), (1.49, .215), (2.75, .203)):
            mix.hit(b + at, 'kick', gain)
        for at in (1.018, 3.025):
            mix.hit(b + at, 'clap', .102, -.18 if at < 2 else .16, .30)
        for i, at in enumerate((.51, .98, 1.51, 1.77, 2.51, 2.98, 3.52)):
            mix.hit(b + at, 'open' if i == 6 else 'hat', .040 if i % 2 else .053, (-.30, .26, .41)[i % 3], .10)
    hook = [(0.55, 74, .48), (1.27, 69, .47), (1.80, 71, .56), (2.52, 73, .78), (3.52, 76, .40),
            (4.63, 74, .51), (5.37, 71, .48), (5.89, 67, .74), (8.56, 71, .43), (9.28, 74, .38),
            (9.76, 78, 1.02), (12.59, 76, .54), (13.30, 73, .43), (14.05, 69, .88),
            (16.57, 74, .47), (17.30, 81, .52), (17.89, 78, .65), (18.62, 76, .76), (19.56, 73, .42),
            (20.62, 74, .51), (21.37, 79, .49), (21.89, 83, .77), (24.58, 81, .53), (25.29, 78, .42),
            (25.91, 74, .93), (28.59, 76, .57), (29.43, 73, .59), (30.26, 69, 1.10)]
    for i, (at, midi, length) in enumerate(hook):
        mix.note(at, midi, length, (.122, .095, .107)[i % 3], 'chip', .08, .63)
        if i in (3, 9, 10, 14, 19, 21, 24, 27):
            mix.note(at + .064, midi - 12, length * .91, .052, 'soft_chord', -.33, .60)
        mix.note(at + .376, midi, length * .77, .024, 'chip', -.53 if i % 2 else .49, .35)
    return mix.finish(.59, 4030, .96)


MUSIC = [
    ('tide-station', '潮汐观测', '铺在纪录片的地点交代或自然旁白下，弓弦长音托住空镜，尼龙弦留出说话间隙。', ['纪录片', '自然', '空镜', '弓弦', '颤音琴'], 76, 11.7, tide_station),
    ('catwalk-cut', '夜行切拍', '给穿搭、产品细节与城市夜景剪辑打拍，跟随切分贝斯和拍手落镜。', ['时尚', '律动', '贝斯', '夜景', '跳剪'], 118, 7.7, catwalk_cut),
    ('pocket-waltz', '木盒圆舞曲', '用于宠物、手工或轻松幕后的三拍剪辑，木琴短句适合串起微表情。', ['诙谐', '木质', '三拍子', '拨弦', '宠物'], 102, 7.4, pocket_waltz),
    ('evidence-line', '线索浮现', '铺在推理叙述或逐张展示线索的画面下，用低音和细小敲击维持张力。', ['悬念', '推理', '线索', '拨弦', '旁白'], 88, 10.6, evidence_line),
    ('pixel-commute', '像素列车', '适合明亮的游戏试玩、关卡蒙太奇和快节奏教程，跟电子鼓落切点。', ['游戏', '像素', '活泼', '芯片音乐', '教程'], 114, 8.4, pixel_commute),
]

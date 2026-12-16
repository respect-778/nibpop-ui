"""Render Nibpop backgrounds in RGB. No external media or network access."""
import argparse
import hashlib
import json
import subprocess
from math import cos, sin, tau
from pathlib import Path

import cv2 as cv
import numpy as np


ROOT = Path(__file__).resolve().parents[3]
VIDEO = ROOT / "public/library/media/video"
POSTERS = ROOT / "public/previews"
RELEASE = ROOT / "src/library/release.json"
FPS, SECONDS = 30, 8
COUNT = FPS * SECONDS
cv.setNumThreads(2)


def coords(w, h):
    return np.linspace(0, 1, w, dtype=np.float32)[None, :], np.linspace(0, 1, h, dtype=np.float32)[:, None]


def rgb(hex_string):
    return np.array(list(bytes.fromhex(hex_string)), np.float32)


def mix(a, b, weight):
    return a + (b - a) * np.clip(weight, 0, 1)[..., None]


def fade(distance):
    return np.exp(-distance * distance)


def blur(mask, sigma):
    return cv.GaussianBlur(mask, (0, 0), sigma)


def blob(x, y, a, b, rx, ry):
    return fade((x - a) / rx) * fade((y - b) / ry)


def aurora(x, y, t):
    # Three tilted curtains of light, with independent folds along each hem.
    field = mix(rgb("080d2b"), rgb("262060"), blob(x, y, .84, .78, .57, .39))
    for i, (base, col) in enumerate(((.26, "4366ec"), (.15, "12e4c6"), (.065, "94ffcf"))):
        u = x + .13 * y + .018 * sin(t + i)
        edge = base + .125 * np.cos(u * 6.4 + .35 * sin(t) + i * .45)
        edge += .088 * np.sin(11 * u + .56 * cos(t) - .43 * i) + .024 * np.cos(25 * u + t)
        dy = y - edge
        strands = .78 + .09 * np.sin(150 * u + 3 * np.sin(u * 35 + t)) + .05 * np.cos(318 * u - t)
        sky = fade(dy / .24) * .23 + fade(dy / np.where(dy < 0, .142, .028).astype('f')) * strands
        field += sky[..., None] * rgb(col) * (.42 + .24 * np.cos(9 * u + 2 * i + .32 * sin(t)))[..., None]
    edge = y - .985 + .13 * np.sin(x * 5 - 2.2 + .32 * cos(t))
    field += (fade(edge / .12) * .62 + .2 * fade(edge / .025))[..., None] * rgb("8543ef")
    rng = np.random.default_rng(363)
    stars = np.zeros_like(field)
    for px, py, phase, r in rng.random((255, 4)):
        cx, cy = int(px * field.shape[1]), int(py * field.shape[0])
        level = 28 + (52 + 115 * r**5) * (.5 + .5 * sin(phase * tau + t))
        stars[cy, cx] = level
        if r > .94:
            cv.circle(stars, (cx, cy), 1, (level * .56,) * 3, 1)
    return field + stars


def sunlight(x, y, t):
    # Parallel window shadows with a separate, softer plane of leaf silhouettes.
    u = x + .24 * y - .018 * sin(t)
    v = y - .6 * x - .011 * cos(t)
    window = .5 + .5 * np.tanh(50 * np.minimum.reduce([u - .14, 1.05 - u, v + .34, .66 - v]))
    window *= (1 - .91 * fade((u - .385) / .025)) * (1 - .86 * fade((v + .126) / .043))
    shade = np.zeros_like(window)
    rng = np.random.default_rng(63)
    for j in range(12):
        ox = 1.08 if j < 8 else -.10
        oy = rng.uniform(.03, 1.16)
        ex = ox + (-1 if j < 8 else 1) * rng.uniform(.21, .49) + .023 * cos(t + j)
        ey = oy - rng.uniform(.2, .77) + .03 * sin(t + j)
        def pt(a, b):
            return round(a * shade.shape[1]), round(b * shade.shape[0])
        cv.line(shade, pt(ox, oy), pt(ex, ey), 1., 3)
        for s in np.linspace(.15, 1, 9):
            angle = rng.uniform(0, 2.8) + .24 * sin(2 * t + j + s)
            dx = rng.uniform(.028, .076) * cos(angle)
            dy = -.085 * sin(angle)
            p = pt(ox + s * (ex - ox) + dx, oy + s * (ey - oy) + dy)
            cv.ellipse(shade, p, (int(rng.uniform(21, 53)), int(rng.uniform(6, 15))),
                       np.degrees(np.arctan2(dy, dx * 1.78)), 0, 360, 1., -1)
    depth = .69 * blur(shade, 4.2) + .31 * blur(shade, 16)
    wall = mix(rgb("bc8869"), rgb("ffeace"), .25 + .74 * window)
    return mix(wall, rgb("784327"), depth * .43) + 12 * blob(x, y, .48, .46, .32, .5)[..., None]


def pool(x, y, t):
    # The determinant of a refracted periodic wave field concentrates light on folds.
    x = x * 5.
    y = y * 8.89
    a, b, c = 0., 0., 0.
    for i, (angle, freq, amp) in enumerate(((.09, 3.6, .69), (1.2, 2.69, .56), (2.34, 4.53, .52),
                                           (1.83, 5.4, .35), (2.76, 2.2, .48), (.82, 6.23, .27))):
        k, l = cos(angle), sin(angle)
        phase = sin(t + i * 2.4) * .86 + .3 * cos(t * 2 + i)
        z = amp * np.sin(freq * (x * k + y * l) + phase + .67 * np.cos(x * l - y * k + t))
        a += z * k * k
        b += z * k * l
        c += z * l * l
    d = np.abs((1 - a) * (1 - c) - b * b)
    focus = .53 * fade(d / .10) + .47 * fade(d / .38)
    water = mix(rgb("49babe"), rgb("c2f8e6"), .1 + .64 * (1 - y / 9) + .09 * (a + c))
    return mix(water, rgb("f9fff6"), blur(focus, 1.75) * .91)


def blush(x, y, t):
    # Broad, oblique bands taper towards a warm paper-white centre.
    u = x + .12 * np.sin(4 * y + .56 * cos(t)) - .07 * sin(t)
    v = y + .17 * np.cos(4.88 * x + .5 * sin(t)) + .03 * cos(t)
    out = mix(rgb("ff9d6a"), rgb("ffeaba"), blob(u, v, .58, .31, .44, .46))
    out = mix(out, rgb("ed4263"), blob(u, v, .01, .67, .48, .6))
    out = mix(out, rgb("ffb5d8"), blob(u, v, .76, .95, .55, .54))
    out = mix(out, rgb("855de0"), blob(u, v, .93, 1.04, .38, .36))
    crease = v - .95 + .83 * u + .052 * np.sin(6 * u + t)
    out = mix(out, rgb("fff0e1"), fade(crease / .11) * .42)
    return mix(out, rgb("ed5e90"), fade((crease - .13) / .19) * .46)


def prism(x, y, t):
    # Fine glass ribs refract two wide studio lights across the side of the frame.
    u = x + .32 * y
    f = (u * 21) % 1
    edge = np.clip((u - .44) * 4, 0, 1)
    w = y - .3 * x - .45 - .12 * cos(t) + (f - .5) * .09 * edge
    out = mix(rgb("f5f6f8"), rgb("aabbd5"), .64 * fade((w - .11) / .19) + .34 * y)
    out += edge[..., None] * ((f ** 2 - .5) * 39 + 10 * np.sin(6 * f))[..., None]
    out = mix(out, rgb("ffffff"), .78 * fade(w / .09))
    for j, color in enumerate(("82b2ff", "b2f6e7", "ffeda3", "ffa489")):
        line = w - .24 + .16 * sin(t + 1) + .06 * np.cos(5 * u) + j * .025
        out = mix(out, rgb(color), .49 * fade(line / .035) * edge)
    return out

def velvet(x, y, t):
    field = mix(rgb("140e15"), rgb("883b17"), .67 * blob(x, y, .91, 1.12, .77, .38)
                + .35 * blob(x, y, -.1, .05, .54, .25))
    light = np.zeros_like(field)
    h, w = field.shape[:2]
    rng = np.random.default_rng(104)
    for px, py, a, b, c in rng.random((155, 5)):
        r = 1 + int(29 * a**4)
        dx = px + .04 * sin(t + tau * b)
        dy = py + .042 * cos(t + tau * c)
        strength = (.44 + .56 * sin(t + b * tau)**2) * (.76 - .45 * a) * min(1, 5 * (dy - .45)**2 + 2 * (dx - .5)**2)
        p = (int(dx * w), int(dy * h))
        color = tuple((rgb("ffa442") + c * rgb("004663")) * float(strength))
        cv.circle(light, p, r, color, -1)
        if r > 5:
            cv.circle(light, p, r, tuple(v * 1.48 for v in color), 1)
    return field + blur(light, 1.4) + .9 * blur(light, 12)


def cutpaper(x, y, t):
    out = mix(rgb("f5c5a0"), rgb("fff0ce"), .9 - .76 * y + .08 * np.sin(6 * x + t))
    for i, color in enumerate(("ecaf89", "ed8860", "d15945", "a03d40", "672940", "3e2031")):
        u = x * (5.3 + .3 * i) + 1.71 * i + .22 * cos(t + i)
        edge = .52 + i * .098 + .125 * np.sin(u) + .037 * np.sin(2.26 * u + i + .24 * sin(t))
        d = y - edge
        out *= 1 - fade((d - .006) / .024)[..., None] * np.array([.11, .24, .24], 'f')
        out = mix(out, rgb(color) + (14 * fade(d / .075))[..., None], .5 + d * 340)
    return out


def cyanotype(x, y, t):
    field = mix(rgb("082480"), rgb("1862d2"), blob(x, y, .21, .14, .87, .99))
    h, w = field.shape[:2]
    lines = np.zeros((h, w), np.uint8)
    for i in range(0, w, 48):
        cv.line(lines, (i, 0), (i, h), 44 if i % 192 == 0 else 20, 1)
    for j in range(0, h, 48):
        cv.line(lines, (0, j), (w, j), 44 if j % 192 == 0 else 20, 1)
        if j % 192 == 0:
            for i in range(0, w, 192):
                cv.drawMarker(lines, (i, j), 111, cv.MARKER_CROSS, 13, 2)
    for cx, cy, size, sign in ((w - 13, 76, 586, 1), (51, h + 90, 487, -1)):
        for ri, scale in enumerate((.68, .82, .854, .97, 1.08)):
            rad = round(size * scale)
            cv.circle(lines, (cx, cy), rad, 87 if ri == 2 else 43, 2, cv.LINE_AA)
        for j in range(240):
            a = j * tau / 240 + t * sign / 24
            def point(r):
                return round(cx + r * cos(a)), round(cy + r * sin(a))
            r = size * .854
            cv.line(lines, point(r - (38 if j % 10 == 0 else 13)), point(r), 116, 2, cv.LINE_AA)
        for j in range(9):
            a = t * sign + j * tau / 9
            cv.ellipse(lines, (cx, cy), (size, size), 0, np.degrees(a), np.degrees(a) + 13, 107, 4, cv.LINE_AA)
    for channel, weight in enumerate((.76, .89, 1.)):
        field[..., channel] += lines * np.float32(weight)
    return field


def horizon(x, y, t):
    # Project a field into the lower third. Hide farther rows where a nearer crest occludes them.
    field = mix(rgb("060b24"), rgb("192674"), .87 * fade((y - .69) / .24) * (.6 + .31 * np.cos(6 * x + .24 * sin(t))))
    h, w = field.shape[:2]
    lum = np.zeros((h, w), np.uint8)
    sky = np.zeros_like(lum)
    rng = np.random.default_rng(91)
    for a, b, r in rng.random((175, 3)):
        cv.circle(sky, (int(a * w), int(b * .75 * h)), int(1.5 * r), int(65 + 54 * sin(t + a * 55)), -1)
    s = np.linspace(-1, 1, 481)
    for j in range(72):
        z = j / 71
        u = s * (1.6 - .9 * z) + 1.77 * z
        py = .58 + .61 * z**2 + .095 * np.sin(3 * u + 3 * z + .82 * cos(t)) + .067 * np.sin(6 * u - 1.3 + t)
        pts = np.column_stack(((s + 1) * w / 2, h * py)).astype(np.int32)
        cv.fillPoly(lum, [np.vstack((pts, [[w, h], [0, h]])).astype(np.int32)], 0)
        cv.polylines(lum, [pts], False, int(77 + 64 * z), 1, cv.LINE_AA)
        for q in pts[::8]:
            cv.circle(lum, q, 1 if j < 37 else 2, 229, -1, cv.LINE_AA)
    light = lum.astype('f') + .8 * blur(lum.astype('f'), 6) + sky
    tint = mix(rgb("27ddff"), rgb("ad72ff"), .5 + .5 * np.sin(7 * x + t)) / 255
    for channel in range(3):
        field[..., channel] += light * tint[..., channel]
    return field


# The dark series stays neutral so that syntax colours and screen captures stand out.
LINE_GAIN = 1.28


def dark_grid(x, y, t, *, bend=False, sweep=False):
    w, h = x.size, y.size
    u, v = x * (w - 1), y * (h - 1)
    phase = t / tau
    # Continuous pixel coverage instead of rounding each moving line to an integer.
    def line(a, spacing):
        return np.clip(1.31 - abs(a - spacing * np.rint(a / spacing)), 0, 1)

    if bend:
        # Displace both coordinate axes together, leaving the centre nearly flat.
        a = u + 16 * np.sin(v / 212 + t) + 21 * np.cos(u / 296 + v / 280 - t)
        b = v + 33 * np.sin(u / 255 + t) + 25 * np.sin(u / 184 - v / 163 - t)
        mesh = np.maximum(line(a, 82), line(b, 82))
        mesh *= 24 + 14 * np.cos(4 * x + 6 * y + t) ** 2
    elif sweep:
        mesh = np.maximum(line(u, 64), line(v, 64)) * 18
        for j, (horizontal, offset) in enumerate(((True, 128), (False, 1664), (True, 896),
                                                   (False, 256), (True, 320), (True, 1024))):
            along, across = (u, v) if horizontal else (v, u)
            length = w if horizontal else h
            # A narrow moving glint, followed by a longer falloff, wraps at the border.
            centre = length * ((phase + .19 * j) % 1)
            distance = along - centre
            trail = sum(fade((distance + n * length) / 133) for n in (-1, 0, 1))
            mesh += (91 * line(across - offset, 4000) + 11 * fade((across - offset) / 8)) * trail
        dx, dy = abs(u - 256 * np.rint(u / 256)), abs(v - 256 * np.rint(v / 256))
        mesh += 64 * np.maximum((dx < 7) & (dy <= 1), (dx <= 1) & (dy < 7))
    else:
        mesh = np.maximum(line(u + 88 * phase, 88), line(v + 88 * phase, 88)) * 29
    edge = (2 * x - 1)**2 + (2 * y - 1)**2
    mesh *= LINE_GAIN * (.90 + .25 * np.sin(edge * 2.2))
    mesh += 6 + 6 * fade(edge / .84)
    return mesh


def floor_grid(x, y, t):
    # Ground plane under a clean black title area. Project one repeat of forward travel.
    near = y - .43
    depth = np.maximum(near, .03)
    horizontal = 2.28 / depth + t / tau
    cross = (x - .5) * 8.4 / depth
    rows = fade((horizontal - np.rint(horizontal)) * (y.size / 2.28 / 1.28) * depth**2)
    cols = fade((cross - np.rint(cross)) * (x.size / 8.4 / 1.26) * depth)
    lights = np.maximum(rows, cols) * np.clip((near - .045) / .24, 0, 1)
    glow = 14 * fade((y - .50) / .075) * fade((x - .5) / .41)
    return 5 + glow + lights * LINE_GAIN * (46 + 17 * np.sin(5 * x - 1))


def links(x, y, t):
    w, h = x.size, y.size
    plane = np.zeros((h, w), np.uint8)
    rng = np.random.default_rng(633)
    points = []
    for px, py, r, a in rng.random((156, 4)):
        if (px - .5)**2 + .64 * (py - .5)**2 < .065:
            continue
        p = (px * w + 29 * sin(t + r * tau), py * h + 34 * cos(t + a * tau))
        points.append(p)
    # Use sub-pixel coordinates and fade links as the distance between neighbours grows.
    sub = np.rint(np.array(points) * 16).astype(int)
    for i, p in enumerate(sub):
        for j in range(i):
            d = np.hypot(*(p - sub[j])) / 16
            if d < 224:
                cv.line(plane, p, sub[j], int(69 * LINE_GAIN * (1 - d / 224)), 1, cv.LINE_AA, 4)
    for i, p in enumerate(sub):
        cv.circle(plane, p, 26 + i % 17, round(110 + 44 * sin(t + i)), -1, cv.LINE_AA, 4)
    # Keep the fine connections bright but soften moving nodes behind a central code panel.
    edge = np.maximum(abs(x - .5), abs(y - .5))
    strength = .44 + .56 * np.clip((edge - .26) / .12, 0, 1)
    return (plane.astype('f') + .72 * blur(plane, 3.6)) * strength + 7


def rolling(x, y, t):
    return dark_grid(x, y, t, bend=True)


def scanning(x, y, t):
    return dark_grid(x, y, t, sweep=True)


# id, function, portrait, film grain, title, suggested use, search terms
CLIPS = [
    ("black-drift", dark_grid, False, .48, "黑底 · 平移方格", "细灰方格匀速向左上方平移。适合长时间讲解、代码截图与终端录屏。", "方格 缓慢 录屏"),
    ("black-flex", rolling, False, .48, "黑底 · 柔性波网", "黑色网面缓缓起伏，线条随曲面弯曲。适合技术原理、架构图或白色大字。", "曲面 扭曲 波浪"),
    ("black-scan", scanning, False, .48, "黑底 · 微光巡线", "微光沿纵横细线滑过，中心暗区留给窗口截图或软件演示。", "电路 扫光 矩阵"),
    ("black-plane", floor_grid, False, .48, "黑底 · 透视地网", "网格从远处向前延伸，上半幅保留黑场，适合章节标题或设备展示。", "透视 地平线 空间"),
    ("black-links", links, False, .48, "黑底 · 节点连线", "点与点在画面外围缓慢靠近和分离，连线随距离淡入淡出。中央可放代码或流程图。", "粒子 数据 网络"),
    ("polar-veil", aurora, False, 1.3, "极夜光幕", "薄荷绿和紫色光带沿上下边缘流动，中部适合白色片名。", "极光 星空 深色 科技 片头"),
    ("window-apricot", sunlight, False, 3.4, "杏色窗影", "枝叶的虚影掠过暖色墙面。中部留给深色字幕或产品抠像。", "窗光 树影 暖色 日常 口播"),
    ("tidal-glass", pool, True, 1.2, "薄荷浅池", "浅水折光缓慢移动，适合叠深色短句或竖版商品特写。", "水纹 夏日 波光 清新 蓝绿"),
    ("indigo-chart", cyanotype, False, 1.1, "蓝晒刻度", "两侧弧形刻度沿细网格缓慢滑动，白色标题或流程图可放在中央。", "蓝图 工程 网格 科普 几何"),
    ("petal-drift", blush, False, 2.3, "桃雾流彩", "暖粉和紫色沿对角线交融，可在浅色区域叠深色字或产品画面。", "弥散渐变 粉色 柔光 颗粒 海报"),
    ("gold-hush", velvet, True, 1.2, "金屑暗场", "琥珀色散景沿四周浮动，暗部适合叠浅色人名或片尾字幕。", "散景 金色 暗色 光斑 片尾"),
    ("folded-hills", cutpaper, False, 2., "赤陶叠岭", "暖色纸层从下方交错起伏，标题适合放在上方浅色留白。", "纸雕 剪纸 山峦 橙色 章节"),
    ("night-relief", horizon, False, 1.1, "深空线阵", "蓝紫点阵在画面下方形成波峰，上方可放数据或浅色标题。", "线框 地形 科技 波浪 粒子"),
    ("ice-rib", prism, True, 1.5, "雾白棱镜", "细密玻璃压纹和折光沿侧面滑动，适合深色文案和产品近景。", "玻璃 白色 极简 折射 冷色"),
]

def render(clip, proof):
    key, effect, portrait, amount, name, usage, tags = clip
    w, h = (1080, 1920) if portrait else (1920, 1080)
    black = key.startswith("black-")
    div = 1 if black or effect in (cyanotype, horizon) else 2 if effect in (aurora, pool, prism) else 3
    x, y = coords(w // div, h // div)
    grain = np.random.default_rng(401).standard_normal((h, w), dtype="f") * amount + .5
    def frame(index):
        image = effect(x, y, tau * index / COUNT)
        if black:
            image += grain
            return cv.cvtColor(np.clip(image, 0, 255, out=image).astype(np.uint8), cv.COLOR_GRAY2RGB)
        if div != 1:
            image = cv.resize(image, (w, h), interpolation=cv.INTER_CUBIC)
        image += grain[..., None]
        return np.clip(image, 0, 255, out=image).astype(np.uint8)

    cover = frame(0)
    if proof:
        proof.mkdir(parents=True, exist_ok=True)
        cv.imwrite(str(proof / (key + ".jpg")), cv.resize(cover[:, :, ::-1], (w // 3, h // 3), interpolation=cv.INTER_AREA))
        return
    # Compare recurrence at the mathematical endpoint, but never encode the duplicate.
    assert cv.absdiff(cover, frame(COUNT)).mean() < .05, key
    path = VIDEO / (key + ".mp4")
    command = [
        "ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}",
        "-framerate", str(FPS), "-i", "-", "-an", "-filter_threads", "1", "-vf", "scale=out_color_matrix=bt709",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:v", "libx264", "-threads", "2", "-pix_fmt", "yuv420p", "-crf", "16",
        "-x264-params", "rc-lookahead=4:ref=2",
        *(["-g", "60"] if effect in (cutpaper, blush) else []),
        "-preset", "veryfast", "-movflags", "+faststart", str(path),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as proc:
        for n in range(COUNT):
            proc.stdin.write(cover if n == 0 else frame(n))
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError(key)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-i", str(path), "-frames:v", "1",
                    "-vf", "scale=iw/2:ih/2", "-q:v", "2", str(POSTERS / (key + ".jpg"))], check=True)
    if black:
        tags += " 黑色 黑底 网格 网线 线网 科技 技术 编程 代码"
    return dict(id=key, name=name, group="背景", usage=usage,
                tags=[*tags.split(), "竖屏" if portrait else "横屏", "循环", "无声", "原创"],
                source="project", file=f"media/video/{key}.mp4", media_kind="video", width=w, height=h,
                duration=SECONDS, fps=FPS, loop=True, bytes=path.stat().st_size,
                sha256=hashlib.sha256(path.read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--proof", type=Path, metavar="DIR", help="save a JPG for each clip without rendering videos")
    args = parser.parse_args()
    if set(args.ids) - {clip[0] for clip in CLIPS}:
        parser.error("Unknown background")
    records = {entry["id"]: entry for entry in json.loads(RELEASE.read_text(encoding="utf8"))}
    for clip in CLIPS:
        if args.ids and clip[0] not in args.ids:
            continue
        print(clip[0], flush=True)
        entry = render(clip, args.proof)
        if entry:
            records[clip[0]] = entry
            RELEASE.write_text(json.dumps(list(records.values()), ensure_ascii=False, indent=2) + "\n", encoding="utf8")

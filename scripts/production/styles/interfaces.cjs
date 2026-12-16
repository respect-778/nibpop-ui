// 案例与风格提示词分开维护。横屏按三段叙事编排，竖屏使用与旧案例相同的选题。
const {
  title,
  sans,
  serif,
  heavy,
  mono,
  repeat,
  rect,
  line,
  move,
} = require("../../../src/library/style-drawing.mjs");
const {
  at,
  relief,
  ribbons,
  clean,
  organic,
  night,
  soft,
  vintage,
  documentArt,
  prism,
  bold,
} = require("../../../src/library/interface-art.mjs");
const { escape } = require("./drawing.cjs");

const stories = {
  relief: ["专注时钟/FOCUS TIMER", "还剩十分钟/TIME LEFT", "休息一下/SESSION COMPLETE"],
  gradient: ["光谱之间/INTO THE LIGHT", "冷暖交汇/THE TURNING POINT", "余光/AFTERGLOW"],
  clean: ["项目周报/WEEKLY REPORT", "本周进度/PROJECT MILESTONES", "全部交付/DELIVERY COMPLETE"],
  organic: ["四季物候/A YEAR IN BLOOM", "春芽舒展/LEAVES UNFOLD", "又到秋分/EQUINOX"],
  night: ["接收信号/SIGNAL MONITOR", "短波峰值/PEAK DETECTED", "波形已保存/TRACE SAVED"],
  soft: ["每日散步/DAILY WALKS", "坚持五天/FIVE DAYS", "一周达成/WEEK COMPLETE"],
  vintage: ["旧城夜班/NIGHT SERVICE", "穿过河谷/VALLEY LINE", "终点站/LAST STOP"],
  document: ["读书笔记/READING JOURNAL", "整理线索/CONNECT THE DOTS", "归入书架/ARCHIVED"],
  prism: ["层叠结构/LAYER STUDY", "分层解析/EXPLODED VIEW", "重新组合/ASSEMBLED"],
  bold: ["形态实验/FORM STUDY", "切割平面/THE CUT", "重塑/NEW FORM"],
};

const play = "M-11-16L15 0-11 16Z",
  pause = "M-8-13V13 M8-13V13",
  tick = "M-16 0L-5 12 16-14";
const layouts = {
  relief({ colors, k, H, S }) {
    const { base, dial, slider, key } = relief(colors);
    const [, ink] = colors;
    const controls =
      move(-145, 0, key("M-14 0H14")) +
      key([play, pause, tick, play][k], true) +
      move(145, 0, key("M-14 0H14 M0-14V14"));
    if (k === 3)
      return (
        base +
        H(270, 117, 428, 88) +
        S(270, 206, 368, 25) +
        move(270, 462, dial(128)) +
        move(90, 701, slider(360, 0.78)) +
        move(270, 822, controls)
      );
    if (k === 1)
      return (
        base +
        at(235, 266, 1.03, dial(220)) +
        S(673, 112, 354, 22) +
        title("10:00", 676, 225, 384, 120, ink, mono, 700) +
        H(674, 329, 415, 40) +
        move(500, 424, slider(350, 0.6))
      );
    if (k === 2)
      return (
        base +
        at(480, 128, 1.4, key(tick, true)) +
        H(480, 268, 736, 98) +
        S(480, 361, 440, 24) +
        move(284, 439, slider(392, 0.95))
      );
    return base + S(480, 107, 444, 23) + H(480, 220, 694, 122) + move(480, 394, controls);
  },
  gradient({ colors, k, H, S }) {
    if (k === 3) return at(-754, 0, 1.78, ribbons(colors)) + H(270, 199, 440, 95) + S(270, 303, 340, 24);
    const sky = ribbons(colors, k);
    if (k === 1)
      return (
        sky +
        S(289, 88, 444, 21) +
        H(289, 183, 458, 96) +
        repeat(5, (i) =>
          rect(124 + i * 68, 268, 57, 13, ["#8A64FF", "#C86EE4", "#FF88BE", "#FF805E", "#FFCA86"][i], 7),
        )
      );
    if (k === 2) return sky + H(368, 145, 575, 129) + S(370, 246, 450, 24);
    return sky + H(345, 142, 575, 119) + S(344, 249, 490, 24);
  },
  clean({ k, colors, H, S }) {
    const { base, panel, steps, bars, arrow, badge } = clean(colors);
    const [, ink, blue, pale] = colors;
    if (k === 3)
      return (
        base +
        panel(42, 63, 456, 834) +
        S(270, 161, 320, 24) +
        H(270, 265, 392, 86) +
        at(113, 623, 1.25, bars(3)) +
        line("M102 646H438", pale, 2) +
        at(270, 776, 0.86, steps(3))
      );
    if (k === 1)
      return (
        base +
        H(268, 108, 468, 62) +
        S(739, 112, 316, 20) +
        panel(60, 199, 840, 267) +
        at(475, 311, 1.65, steps(3)) +
        repeat(4, (i) =>
          title(
            ["立项", "设计", "验收", "交付"][i],
            178 + 198 * i,
            406,
            153,
            26,
            i < 3 ? ink : blue,
            sans,
            600,
          ),
        )
      );
    if (k === 2)
      return (
        base +
        panel(93, 63, 774, 414) +
        at(480, 159, 1.66, badge(true)) +
        H(480, 282, 617, 80) +
        S(480, 363, 526, 21) +
        at(480, 423, 0.54, steps(4))
      );
    return (
      base +
      panel(526, 75, 373, 390) +
      at(582, 388, 1.1, bars(4)) +
      line("M572 405H853", pale, 2) +
      S(256, 125, 382, 24) +
      H(256, 238, 448, 98) +
      rect(185, 338, 142, 66, blue, 9) +
      move(256, 372, arrow)
    );
  },
  organic({ k, colors, H, S }) {
    const { pebble, sprig, seed, arch } = organic(colors);
    const caption = (x, y, w, h) => H(x, y, w, h, serif, 400);
    if (k === 3)
      return (
        at(261, 644, 1.25, pebble, 23) +
        at(387, 503, 0.87, seed) +
        at(244, 908, 1.12, sprig, -7) +
        caption(270, 158, 427, 87) +
        S(270, 276, 343, 23)
      );
    if (k === 1)
      return (
        at(227, 273, 1.11, arch) +
        at(244, 527, 1.07, sprig, 0) +
        at(928, 28, 0.82, seed) +
        caption(682, 212, 414, 90) +
        S(680, 324, 360, 22)
      );
    if (k === 2)
      return (
        at(35, 215, 0.86, pebble) +
        at(862, 445, 1.2, pebble, -12) +
        at(834, 617, 1.1, sprig, 6) +
        at(482, 121, 0.52, seed) +
        caption(456, 264, 485, 91) +
        S(456, 377, 342, 23)
      );
    return (
      at(197, 382, 0.83, pebble) +
      at(175, 612, 1.3, sprig, 12) +
      at(838, 82, 1.1, seed) +
      caption(613, 230, 511, 108) +
      S(612, 353, 460, 24)
    );
  },
  night({ k, colors, H, S }) {
    const { base, board, signal, meter, beacon } = night(colors);
    const [, , , slate, muted] = colors;
    const status = (x, y, width) => S(x, y, width, 22, mono, muted);
    if (k === 3)
      return (
        base +
        move(35, 52, board(470, 850)) +
        move(269, 149, beacon) +
        H(270, 270, 383, 72) +
        status(270, 356, 318) +
        move(74, 460, signal(387, 220, 2)) +
        move(100, 781, meter(19))
      );
    if (k === 1)
      return (
        base +
        H(230, 83, 373, 62) +
        status(741, 86, 357) +
        move(52, 168, board(856, 317)) +
        move(88, 219, signal(782, 209, 3, true))
      );
    if (k === 2)
      return (
        base +
        at(480, 134, 1.3, beacon) +
        H(480, 251, 767, 99) +
        status(480, 344, 660) +
        move(316, 412, meter(24))
      );
    return (
      base +
      move(111, 140, beacon) +
      status(315, 142, 292) +
      H(277, 261, 430, 90) +
      move(94, 393, meter(12)) +
      move(549, 61, board(351, 417)) +
      move(586, 174, signal(275, 196)) +
      line("M585 130H680M585 413H742", slate, 8)
    );
  },
  soft({ k, colors, H, S }) {
    const { base, cloud, days, flower, pill, heart } = soft(colors);
    if (k === 3)
      return (
        base +
        cloud(39, 176, 462, 614, 71) +
        at(270, 174, 1.64, flower, -16) +
        H(270, 367, 397, 81) +
        S(270, 471, 336, 26) +
        at(113, 611, 0.79, days(4)) +
        move(270, 777, cloud(-62, -62, 124, 124, 44) + heart, 9)
      );
    if (k === 1)
      return (
        base +
        S(480, 92, 581, 23) +
        H(480, 191, 689, 91) +
        cloud(140, 300, 680, 139, 64) +
        at(201, 370, 1.4, days(5))
      );
    if (k === 2)
      return (
        base +
        cloud(188, 78, 584, 384, 63) +
        at(477, 88, 1.4, heart, 7) +
        H(480, 214, 503, 81) +
        S(480, 302, 414, 22) +
        move(282, 382, days(7)) +
        at(793, 128, 0.88, flower, 5)
      );
    return (
      base +
      cloud(90, 85, 396, 370, 68) +
      at(287, 262, 2.36, flower, 5) +
      move(407, 406, cloud(-67, -65, 134, 130, 51) + heart, -14) +
      H(699, 205, 358, 82) +
      S(701, 288, 323, 23) +
      move(642, 393, pill(118, true))
    );
  },
  vintage({ k, colors, H, S }) {
    const { border, seal, ornament, grain } = vintage(colors);
    const [, , rust, green] = colors;
    const heading = (x, y, w, h) => H(x, y, w, h, serif, 700);
    const note = (x, y, w) => S(x, y, w, 26, serif, green);
    if (k === 3)
      return (
        grain +
        move(0, 502, grain) +
        border(540, 960) +
        move(270, 241, seal) +
        heading(270, 439, 399, 92) +
        note(270, 552, 420) +
        at(270, 697, 0.79, ornament)
      );
    const paper = grain + border(960, 540);
    if (k === 1)
      return (
        paper +
        at(231, 269, 1.52, seal) +
        line("M396 92V441M403 92V441", rust, 2) +
        note(656, 153, 349) +
        heading(655, 270, 433, 98) +
        at(656, 391, 0.8, ornament)
      );
    if (k === 2)
      return (
        paper +
        move(480, 120, ornament) +
        heading(480, 237, 712, 117) +
        note(480, 346, 437) +
        at(480, 422, 0.57, seal)
      );
    return (
      paper +
      note(480, 103, 677) +
      at(480, 174, 0.95, ornament) +
      heading(480, 283, 728, 126) +
      at(480, 422, 0.59, seal)
    );
  },
  document({ k, colors, H, S }) {
    const { mark, rows, folded, flag, list, rail } = documentArt(colors);
    const [, , orange, , paper] = colors;
    const heading = (x, y, w, h) => H(x, y, w, h, serif, 700);
    if (k === 3)
      return (
        move(421, 0, flag) +
        move(68, 134, folded) +
        move(60, 307, mark(393, 45)) +
        heading(262, 309, 403, 85) +
        S(211, 422, 289, 24, mono) +
        line("M65 478H472", paper, 3) +
        move(70, 538, rows(399)) +
        move(71, 693, list(341, 2))
      );
    if (k === 1)
      return (
        rail(540) +
        move(242, 127, mark(332, 36)) +
        heading(413, 121, 355, 72) +
        S(767, 117, 267, 20, mono) +
        line("M242 206H895", paper, 3) +
        move(256, 267, list(658, 2))
      );
    if (k === 2)
      return (
        move(445, 81, folded) +
        move(516, 81, flag) +
        heading(480, 268, 671, 101) +
        S(480, 369, 416, 27, mono) +
        line("M303 434H657", orange, 4)
      );
    return (
      move(783, 0, flag) +
      move(126, 74, folded) +
      S(387, 126, 330, 24, mono) +
      move(123, 281, mark(497, 58)) +
      heading(369, 267, 487, 112) +
      move(129, 397, rows(718))
    );
  },
  prism({ k, colors, H, S }) {
    const { base, grid, tick, stack } = prism(colors);
    if (k === 3)
      return (
        base +
        grid(540, 960) +
        move(80, 120, tick) +
        move(440, 120, tick) +
        H(270, 254, 445, 88) +
        S(270, 363, 427, 25) +
        move(270, 641, stack(91))
      );
    const stage = base + grid(960, 540);
    if (k === 1)
      return (
        stage +
        move(479, 244, stack(114)) +
        H(147, 123, 253, 51) +
        S(800, 414, 286, 21, mono) +
        move(800, 120, tick) +
        move(148, 421, tick)
      );
    if (k === 2)
      return (
        stage +
        at(480, 156, 1.05, stack(18)) +
        H(480, 349, 639, 80) +
        S(480, 442, 518, 23) +
        move(120, 160, tick) +
        move(840, 160, tick)
      );
    return (
      stage +
      move(247, 266, stack(78)) +
      H(677, 216, 407, 87) +
      S(678, 317, 353, 23, mono) +
      rect(579, 384, 199, 10, "url(#spectrum)", 5)
    );
  },
  bold({ k, colors, H, S }) {
    const { slice, cut, pin, slash } = bold(colors);
    const [bg, ink, , blue] = colors;
    if (k === 3)
      return (
        at(270, 146, 1.32, slice, 90) +
        move(384, 531, pin) +
        H(270, 696, 468, 108, heavy, 900) +
        S(270, 821, 376, 28, mono)
      );
    if (k === 1)
      return (
        rect(0, 0, 960, 540, ink) +
        at(221, 270, 1.43, cut) +
        move(294, 270, pin) +
        H(705, 241, 423, 103, heavy, 900, bg) +
        S(707, 365, 401, 21, mono, bg)
      );
    if (k === 2)
      return (
        at(16, 0, 0.86, slash) +
        at(916, 525, 1.07, slice, 180) +
        H(475, 242, 354, 147, heavy, 900) +
        S(473, 383, 340, 27, mono) +
        move(744, 83, pin)
      );
    return (
      rect(0, 0, 115, 540, blue) +
      at(110, 270, 1.39, slice) +
      move(512, 113, pin) +
      H(690, 275, 446, 104, heavy, 900) +
      S(682, 382, 437, 24, mono)
    );
  },
};

function interfaceExample({ id, name, colors }, k, copy) {
  const key = id.slice(6);
  const portrait = k === 3;
  const parts = (copy || (portrait ? "沿河漫步/RIVER WALK" : stories[key][k])).split("/");
  const caption = parts.pop();
  const heading = parts.join(" ");
  const [w, h] = portrait ? [540, 960] : [960, 540];
  const scene = layouts[key]({
    k,
    colors,
    H: (x, y, width, size, font = sans, weight = 700, color = colors[1]) =>
      title(heading, x, y, width, size, color, font, weight),
    S: (x, y, width, size, font = sans, color = colors[1]) =>
      title(caption, x, y, width, size, color, font, 500),
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">
<title>${escape(name + " · " + heading)}</title>
${rect(0, 0, w, h, colors[0])}
${scene}
</svg>\n`;
}
module.exports = { interfaceExample };

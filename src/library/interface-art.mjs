// 封面和应用案例共用绘图零件，文字、布局和状态由各自的画幅安排。
import {
  sans,
  heavy,
  serif,
  repeat,
  rect,
  path,
  line,
  disc,
  move,
  stops,
  gradient,
  title,
} from "./style-drawing.mjs";

export const at = (x, y, scale, body, angle = 0) =>
  move(x, y, `<g transform="scale(${scale})">${body}</g>`, angle);
const angled = (id, ...colors) =>
  `<linearGradient id="${id}" x2=".95" y2=".7">${stops(colors)}</linearGradient>`;
const shadow = (id, dx, dy, r, color, opacity) =>
  `<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${r}" flood-color="${color}" flood-opacity="${opacity}"/></filter>`;
const filtered = (id, body) => `<g filter="url(#${id})">${body}</g>`;
const ring = (x, y, r, stroke, w) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const check = (color) => line("M-14 0L-4 10 15-11", color, 6);
const star = (color) => path("M0-40Q3-3 40 0Q3 3 0 40Q-3 3-40 0Q-3-3 0-40Z", color);
const round = (body) => `<g stroke-linecap="round" stroke-linejoin="round">${body}</g>`;

export function relief([bg, ink, accent, white, shade]) {
  const base =
    shadow("rise", 10, 13, 12, "#7188AC", 0.64) +
    shadow("rim", -10, -11, 10, "#FFFFFF", 1) +
    angled("hollow", shade, "#D6E0EF", white) +
    angled("cap", white, bg, "#CDD9E9");
  const raised = (body) => filtered("rim", filtered("rise", body));
  const dial = (angle) =>
    raised(disc(0, 0, 158, bg)) +
    disc(0, 0, 135, "url(#hollow)") +
    disc(0, 0, 125, bg) +
    repeat(48, (i) =>
      move(0, 0, line("M0-137v" + (i % 4 ? 8 : 13), i < 32 ? accent : shade, i % 4 ? 2.5 : 4), 7.5 * i),
    ) +
    raised(disc(0, 0, 105, "url(#cap)")) +
    disc(0, 0, 99, bg) +
    move(0, 0, rect(-6, -92, 12, 29, accent, 6), angle) +
    disc(0, 0, 10, "url(#hollow)");
  const slider = (length, fraction) =>
    rect(0, -13, length, 26, "url(#hollow)", 13) +
    rect(7, -5, (length - 14) * fraction, 10, accent, 5) +
    move(7 + (length - 14) * fraction, 0, raised(disc(0, 0, 32, "url(#cap)")) + disc(0, 0, 7, accent));
  const key = (mark, active = false) =>
    (active ? disc(0, 0, 46, "url(#hollow)") + disc(0, 0, 40, bg) : raised(disc(0, 0, 46, bg))) +
    round(line(mark, active ? accent : ink, 6));
  return { base, dial, slider, key };
}

export function ribbons([bg, white, iris, pink, sand], phase = 0) {
  const defs =
    gradient("sky", bg, "#372078", "#9552D9") +
    angled("silk", iris, "#EF77CD", sand, pink, "#7930C4") +
    angled("plum", "#371079", "#AB3FE4", "#FF7A94", sand, "#FB4088", "#7615A6") +
    gradient("indigo", iris, "#372084", "#1F125D") +
    angled("edge", "#FFC2EA", "#E34CAE", "#5D24C9", "#F94EAE", "#FFC583", pink) +
    `<radialGradient id="mist"><stop stop-color="#C950FF" stop-opacity=".73"/><stop offset="1" stop-color="#B450FF" stop-opacity="0"/></radialGradient>`;
  const shift = phase * 36;
  const ribbon = (curve, color) =>
    path(curve + " V570H-44Z", "url(#" + color + ")") + line(curve, "#FFFFFF52", 1.6);
  return (
    defs +
    rect(0, 0, 960, 540, "url(#sky)") +
    disc(830 - shift, 195, 403, "url(#mist)") +
    ribbon(`M-44 348C218 ${178 + shift} 386 646 694 259S957 179 1012 170`, "silk") +
    ribbon(`M-44 300C217 339 381 ${671 - shift} 682 344S883 272 1012 75`, "plum") +
    ribbon(`M-44 368C202 243 305 611 671 418S957 ${210 + shift} 1012 227`, "edge") +
    ribbon(`M-44 401C234 273 415 ${690 - shift} 758 397Q900 288 1012 330`, "indigo") +
    repeat(12, (i) =>
      line(
        `M-44 ${345 + i * 6}C161 ${185 + i * 6} 427 ${754 - i * 5 - shift} 752 ${227 + i * 16}Q895 ${42 + i * 21} 1012 ${156 + i * 12}`,
        white + "33",
        1,
      ),
    ) +
    at(788, 76 + shift * 0.32, 0.66, star(white)) +
    at(833, 122 + shift * 0.32, 0.25, star(white))
  );
}

export function clean([, ink, blue, pale, white]) {
  const base = shadow("paper", 0, 10, 14, ink, 0.09);
  const panel = (x, y, w, h) => filtered("paper", rect(x, y, w, h, white, 18));
  const badge = (on) =>
    disc(0, 0, 30, on ? blue : "#E6EFFC") + (on ? round(check(white)) : disc(0, 0, 10, blue));
  const steps = (n) => line("M-182 0H182", pale, 4) + repeat(4, (i) => move(-180 + i * 120, 0, badge(i < n)));
  const bars = (n) =>
    repeat(5, (i) => {
      const h = [53, 118, 83, 160, 211][i];
      return rect(i * 53, -h, 36, h, i === n ? blue : pale, 6);
    });
  const arrow = round(line("M-17 0H16M4-12L16 0 4 12", white, 5));
  return { base, panel, steps, bars, arrow, badge };
}

export function organic([, ink, moss, clay, sage]) {
  const blade = (color, vein) =>
    path("M0 0C-71-52-42-156 9-200C33-147 71-79 0 0", color) +
    line("M0-3Q-9-89 6-174M-2-64Q-10-82-27-92M-3-106Q11-118 19-137", vein, 2);
  const sprig =
    line("M0 0Q-98-174 17-424", ink, 4) +
    repeat(5, (i) =>
      at(
        [-22, -36, -39, -31, -13][i],
        -63 - i * 61,
        1 - i * 0.089,
        blade([ink, moss, moss, ink, moss][i], sage),
        [57, -63, 61, -43, 24][i],
      ),
    );
  const pebble = path("M-104 177C-261 47-176-188-54-210C78-234 259-27 166 135Q42 252-104 177", sage);
  const seed = path("M-97 10C-90-102 70-125 92-24S-60 144-97 10", clay);
  const arch = repeat(6, (i) =>
    line(`M${-123 - i * 9} 134V0a${123 + i * 9} ${123 + i * 9} 0 0 1 ${246 + i * 18} 0V134`, ink, 1.4),
  );
  return { sprig, pebble, seed, arch };
}

export function night([, , mint, slate]) {
  const base = gradient("surface", "#192636", "#111B2A") + gradient("wash", mint + "64", mint + "00");
  const board = (w, h) => rect(0, 0, w, h, slate, 24) + rect(2, 2, w - 4, h - 4, "url(#surface)", 22);
  const signal = (w, h, p = 0, markPeak = false) => {
    let peak = { x: 0, y: h };
    const d = repeat(41, (i) => {
      const spike = Math.exp(-((i - 26 - p) ** 2) / 17);
      const delta = 24 * Math.sin(i * 0.37 + p) + 13 * Math.cos(i * 0.79) + spike * 69;
      const x = Math.round((i * w) / 40),
        y = Math.round(h * (0.67 - delta / 220));
      if (y < peak.y) peak = { x, y };
      return (i ? "L" : "M") + x + " " + y;
    });
    return (
      repeat(5, (i) => line(`M0 ${(i * h) / 4}H${w}`, slate, 1.4)) +
      path(d + "V" + h + "H0Z", "url(#wash)") +
      line(d, mint, 4) +
      (markPeak ? line(`M${peak.x} 0V${h}`, mint, 2) + move(peak.x, peak.y, beacon) : "")
    );
  };
  const meter = (n) => repeat(24, (i) => rect(i * 14, 0, 8, i % 4 ? 22 : 32, i < n ? mint : slate, 2));
  const beacon = disc(0, 0, 20, mint + "22") + disc(0, 0, 9, mint);
  return { base, board, signal, meter, beacon };
}

export function soft([bg, , accent, peach, white]) {
  const base = shadow("float", 2, 15, 18, "#49378E", 0.14) + gradient("cream", white, bg);
  const cloud = (x, y, w, h, r = 42) => filtered("float", rect(x, y, w, h, white, r));
  const pill = (width, on) =>
    rect(0, -29, width, 58, on ? accent : white, 29) + disc(on ? width - 30 : 30, 0, 22, on ? white : peach);
  const flower =
    repeat(6, (i) => move(0, 0, rect(-16, -48, 32, 53, peach, 16), i * 60)) + disc(0, 0, 15, white);
  const days = (limit) =>
    repeat(7, (i) =>
      move(
        i * 66,
        0,
        disc(0, 0, 25, i < limit ? accent : bg) +
          (i < limit ? round(at(0, 0, 0.74, check(white))) : disc(0, 0, 6, "#C6BAE9")),
      ),
    );
  const heart = path("M0 44C-12 33-59 6-52-24Q-40-66 0-32Q39-66 52-24C59 6 12 33 0 44", accent);
  return { base, cloud, pill, flower, days, heart };
}

export function vintage([bg, ink, rust, green, gold]) {
  const border = (w, h) => {
    const frame = (p, c, size) =>
      line(
        `M${p + 27} ${p}H${w - p - 27}q0 27 27 27V${h - p - 27}q-27 0-27 27H${p + 27}q0-27-27-27V${p + 27}q27 0 27-27Z`,
        c,
        size,
      );
    return (
      frame(25, ink, 3) +
      frame(33, rust, 1.8) +
      repeat(4, (i) => disc(i % 2 ? 26 : w - 26, i < 2 ? 26 : h - 26, 7, green))
    );
  };
  const seal =
    disc(0, 0, 74, green) +
    ring(0, 0, 69, bg, 2) +
    repeat(42, (i) => move(0, 0, line("M0-44V-62", bg, i % 3 ? 1.5 : 3), (i * 360) / 42)) +
    path("M0-38L10-11 34 0 10 11 0 38-10 11-34 0-10-11Z", bg);
  const ornament =
    repeat(2, (i) =>
      move(0, 0, line("M16 0H225M54-6H191", rust, 2) + path("M17 0Q34-26 59-17Q44-16 17 0Z", green), i * 180),
    ) + move(0, 0, rect(-7, -7, 14, 14, ink), 45);
  const grain = repeat(92, (i) => disc((i * 281) % 951, (i * i * 89) % 540, i % 4 ? 1 : 1.8, gold + "66"));
  return { border, seal, ornament, grain };
}

export function documentArt([bg, ink, orange, highlight, paper]) {
  const mark = (w, h) => path(`M0 3L${w} 0V${h - 2}L4 ${h}Z`, highlight);
  const rows = (w) => repeat(3, (i) => rect(0, i * 30, w * [0.98, 0.76, 0.87][i], 10, "#C1C1B8", 4));
  const folded = path("M0 0H46L70 24V86H0Z", "#FFFFFF", ink, 4) + line("M46 0V24H70M13 42H55M13 57H46", ink, 4);
  const flag = path("M0 0H30V49L15 38 0 49Z", orange);
  const list = (width, n) =>
    repeat(3, (i) =>
      move(
        0,
        i * 56,
        rect(0, 0, 25, 25, i < n ? ink : "#D2D1CB", 5) +
          (i < n ? at(12, 13, 0.53, round(check(bg))) : rect(3, 3, 19, 19, bg, 2)) +
          rect(47, 6, width * [0.87, 0.62, 0.75][i], 13, i < n ? "#B5B4AE" : "#838480", 5),
      ),
    );
  const rail = (h) =>
    rect(0, 0, 185, h, paper, 0) +
    move(30, 46, at(0, 0, 0.55, folded)) +
    repeat(5, (i) =>
      move(
        25,
        145 + i * 48,
        (i === 1 ? rect(-12, -12, 157, 40, "#D8D7CF", 6) : "") +
          disc(6, 6, 6, i === 1 ? orange : "#A7A79D") +
          rect(25, 1, [91, 85, 72, 100, 64][i], 10, i === 1 ? ink : "#BDBCBA", 4),
      ),
    );
  return { mark, rows, folded, flag, list, rail };
}

export function prism([, , blue, aqua, light]) {
  const base =
    angled("spectrum", aqua, blue, "#AA73FF") +
    angled("ice", light, "#FFFFFF", "#D0F4FF") +
    `<pattern id="mesh" width="40" height="40" patternUnits="userSpaceOnUse">${line("M0 40V0H40", "#DAE3F8", 1.5)}</pattern>`;
  const grid = (w, h) => rect(0, 0, w, h, "url(#mesh)");
  const chip = (bright) =>
    path("M-187 0L0 90 187 0V13L0 103-187 13Z", "url(#spectrum)") +
    path("M-187 0L0-90 187 0 0 90Z", bright ? "url(#spectrum)" : "url(#ice)", bright ? blue : light, 2);
  const stack = (gap) =>
    repeat(3, (i) => move(0, (1 - i) * gap, chip(i === 1))) +
    line(`M-187 ${gap + 53}V${-gap - 62}M187 ${gap + 53}V${-gap - 62}`, blue, 1.5) +
    disc(-187, -gap - 62, 6, blue) +
    disc(187, -gap - 62, 6, blue) +
    move(0, -gap, path("M0-32L66 0 0 32-66 0Z", "url(#spectrum)"));
  const tick = line("M0-8V8 M-8 0H8", blue, 2);
  return { base, grid, stack, tick };
}

export function bold([bg, ink, red, blue]) {
  const slice = path("M0-215H241L53 0 241 215H0L-188 0Z", ink);
  const cut = path("M0-215H241L53 0 241 215H0L-188 0Z", bg);
  const pin = move(0, 0, rect(-40, -40, 80, 80, red), 45);
  const slash = path("M0 0H315L109 225H-206Z", blue);
  return { slice, cut, pin, slash };
}

export const interfaceCovers = {
  relief(value, colors) {
    const { base, dial, slider, key } = relief(colors);
    return (
      base +
      move(692, 268, dial(54)) +
      move(111, 145, key("M-14 0H14")) +
      move(234, 145, key("M-14 0H14M0-14V14", true)) +
      title(value || "Relief", 282, 272, 435, 99, colors[1], sans, 700) +
      move(76, 389, slider(392, 0.64))
    );
  },
  gradient(value, colors) {
    return ribbons(colors) + title(value || "Gradient", 361, 164, 592, 138, colors[1], sans, 700);
  },
  clean(value, colors) {
    const { base, panel, arrow, bars, badge } = clean(colors);
    const [, ink, blue, pale, white] = colors;
    return (
      base +
      panel(51, 57, 858, 426) +
      line("M548 96V444", "#E3EAF6", 2) +
      move(591, 392, bars(4)) +
      line("M586 410H853", ink, 2) +
      move(619, 145, badge(true)) +
      rect(108, 140, 66, 12, blue, 4) +
      rect(183, 140, 23, 12, pale, 4) +
      title(value || "Business", 300, 240, 404, 87, ink, sans, 700) +
      rect(104, 321, 156, 59, blue, 9) +
      move(182, 350, arrow)
    );
  },
  organic(value, colors) {
    const { sprig, pebble, seed, arch } = organic(colors);
    return (
      move(717, 257, pebble, 14) +
      at(681, 257, 0.91, arch, -12) +
      at(844, 152, 0.82, seed) +
      at(687, 543, 1.03, sprig, 10) +
      at(40, 531, 0.57, pebble, 46) +
      title(value || "Organic", 268, 257, 415, 112, colors[1], serif, 400)
    );
  },
  night(value, colors) {
    const { base, board, signal, meter, beacon } = night(colors);
    return (
      base +
      move(52, 51, board(856, 438)) +
      move(114, 144, beacon) +
      title(value || "Dark UI", 388, 145, 453, 95, colors[1], sans, 700) +
      at(677, 135, 0.55, meter(17)) +
      move(106, 246, signal(747, 182))
    );
  },
  soft(value, colors) {
    const { base, cloud, flower, days, heart } = soft(colors);
    return (
      base +
      cloud(169, 110, 621, 324, 58) +
      at(153, 137, 1.1, cloud(-70, -70, 140, 140, 53) + flower, -14) +
      move(792, 397, cloud(-74, -74, 148, 148, 49) + heart, 14) +
      title(value || "Soft UI", 478, 227, 470, 105, colors[1], sans, 700) +
      move(282, 341, days(4))
    );
  },
  vintage(value, colors) {
    const { border, seal, ornament, grain } = vintage(colors);
    return (
      grain +
      border(960, 540) +
      at(480, 132, 0.82, seal) +
      title(value || "Vintage", 480, 300, 719, 145, colors[1], serif, 700) +
      move(480, 425, ornament)
    );
  },
  document(value, colors) {
    const { rail, mark, rows, flag } = documentArt(colors);
    return (
      rail(540) +
      move(822, 0, flag) +
      line("M265 120H859", colors[4], 3) +
      move(266, 236, mark(511, 54)) +
      title(value || "Notes", 271, 235, 585, 115, colors[1], serif, 700, 'style="text-anchor:start"') +
      move(271, 353, rows(595))
    );
  },
  prism(value, colors) {
    const { base, grid, stack, tick } = prism(colors);
    return (
      base +
      grid(960, 540) +
      move(711, 261, stack(94)) +
      move(80, 120, tick) +
      move(440, 120, tick) +
      move(80, 400, tick) +
      move(440, 400, tick) +
      title(value || "Prism", 264, 250, 438, 122, colors[1], sans, 700) +
      rect(111, 344, 304, 8, "url(#spectrum)", 4)
    );
  },
  bold(value, colors) {
    const { slice, pin, slash } = bold(colors);
    return (
      at(831, 270, 1.37, slice) +
      at(298, -82, 0.85, slash) +
      move(496, 160, pin) +
      title(value || "Bold.", 296, 365, 537, 203, colors[1], heavy, 900)
    );
  },
};

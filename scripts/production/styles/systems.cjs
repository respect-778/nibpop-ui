const {
  round,
  repeat,
  rect: R,
  circle: C,
  path: P,
  put: at,
  text: T,
  center: M,
  small: S,
  ring,
  spokes,
  grid,
} = require("./drawing.cjs");

function bento({ a, b, c, bg, ink, accent, alt, tint, k }) {
  if (k === 0)
    return (
      R(77, 72, 1046, 531, accent, 60) +
      T(146, 289, a, 171, bg, 511) +
      T(141, 476, b, 181, bg, 554) +
      ring(893, 341, 138, bg, 38) +
      P("M894 342l61-113", "none", tint, 23) +
      S(159, 551, c, bg)
    );
  if (k === 2)
    return (
      R(77, 72, 1046, 531, tint, 60) +
      ring(887, 337, 150, bg, 37) +
      P("M811 335l61 61 95-109", "none", bg, 26) +
      T(145, 329, a, 157, bg, 427) +
      T(142, 473, b, 139, bg, 323) +
      S(153, 162, c, bg)
    );
  const progress = 468;
  return (
    R(40, 40, 552, 362, accent, 34) +
    T(75, 201, a, 129, bg, 386) +
    T(75, 328, b, 124, bg, 343) +
    R(611, 40, 549, 362, tint, 34) +
    ring(886, 221, 117, "#1C292433", 40) +
    `<circle cx="886" cy="221" r="117" fill="none" stroke="${bg}" stroke-width="40" stroke-dasharray="${progress} 780" transform="rotate(-90 886 221)"/>` +
    M(886, 243, Math.round(progress / 7.35) + "%", 57, bg, 132, "mono") +
    R(40, 420, 342, 215, alt, 34) +
    repeat(10, (i) => {
      const h = 35 + ((i * 127 + 22 * k) % 112);
      return R(74 + 28 * i, 602 - h, 18, h, bg, 9);
    }) +
    R(403, 420, 757, 215, ink, 34) +
    S(445, 481, c, bg) +
    T(441, 592, "0" + (k + 1), 89, bg, 105, "mono") +
    P("M604 570l60-25 58 8 37-34 78 39 57-36 56 11 58-50 65 26", "none", accent, 11)
  );
}
function blueprint({ a, b, c, ink, accent, alt, k }) {
  const gear = (teeth, size, stroke) =>
    at(
      0,
      0,
      size,
      spokes(teeth, () => R(-21, -188, 42, 51, stroke, 3)) +
        ring(0, 0, 141, stroke, 13) +
        ring(0, 0, 110, stroke, 3) +
        ring(0, 0, 53, stroke, 8) +
        ring(0, 0, 34, stroke, 3) +
        spokes(6, () => ring(0, -82, 14, stroke, 4)),
    );
  if (k === 1)
    return (
      grid(alt, 31) +
      grid(alt, 155, 0.28) +
      R(32, 32, 1136, 611, "none", 0, ink, 2) +
      P("M74 341h1052M308 114v452M823 205v278", "none", alt, 2) +
      at(308, 341, 1, gear(16, 1, ink), 12) +
      at(823, 341, 0.63, gear(10, 1, accent), -19) +
      P("M489 272l163-157h288M838 432l112 120h155", "none", ink, 2) +
      S(672, 99, c, accent) +
      T(81, 599, a + " " + b, 63, ink, 313, "mono") +
      S(972, 537, "FIG. 02", ink)
    );
  return (
    grid(alt, 31) +
    grid(alt, 155, 0.28) +
    R(32, 32, 1136, 611, "none", 0, ink, 2) +
    P("M490 300h657M768 68v465M768 462h270V139M530 111h484", "none", alt, 2) +
    at(767, 300, 1, gear(16, 1, ink), k * 12) +
    at(994, 467, 1, gear(10, 0.63, accent), -k * 19) +
    S(73, 109, c, accent) +
    T(69, 270, a, 139, ink, 397, "narrow") +
    T(69, 404, b, 137, ink, 427, "narrow") +
    P("M64 532H518L677 367M518 532V643M32 532H65", "none", ink, 3) +
    C(677, 367, 8, ink) +
    S(79, 598, "DRAWING  /  0" + (k + 1), ink) +
    S(951, 106, "FIG. 0" + (k + 1), accent)
  );
}
function terminal({ a, b, c, bg, ink, accent, alt, tint, k }) {
  if (k === 2)
    return (
      grid(tint, 44, 0.27) +
      S(82, 179, "> " + c, accent) +
      T(72, 353, a + " " + b, 137, ink, 775, "mono", 700) +
      R(883, 250, 52, 114, accent) +
      repeat(58, (i) => R(82 + i * 17, 472, 12, 34, accent)) +
      S(81, 568, "03 / 03", ink)
    );
  const mesh = repeat(18, (i) => {
    const ang = (Math.PI * (i + 1)) / 19,
      y = Math.cos(ang) * 219;
    return repeat(39, (j) => {
      const t = (j * Math.PI) / 38,
        x = 826 + Math.sin(ang) * 237 * Math.cos(t);
      return C(
        x,
        337 + y + Math.sin(ang) * Math.sin(t) * 36,
        round((1.35 + Math.sin(i * 0.64 + j * 0.21) ** 2) * 1.35),
        i === k * 4 + 5 ? ink : accent,
      );
    });
  });
  if (k === 1)
    return (
      grid(tint, 44, 0.27) +
      S(71, 91, "> " + c, accent) +
      R(70, 126, 1058, 2, tint) +
      at(295, 118, 0.75, mesh) +
      S(77, 246, "01    LINK ESTABLISHED", alt) +
      T(71, 368, "> " + a, 83, ink, 334, "mono") +
      T(73, 465, b, 78, accent, 218, "mono") +
      R(325, 408, 37, 67, accent) +
      S(74, 594, "02 / 03    CONNECT", ink)
    );
  return (
    grid(tint, 44, 0.27) +
    S(71, 91, "> " + c, accent) +
    R(70, 126, 1058, 2, tint) +
    at(826, 338, 1, at(-826, -338, 1, mesh), -18) +
    P("M625 378Q818 36 1108 148M721 510Q638 266 980 169", "none", alt, 2) +
    C(624, 378, 11, ink) +
    C(980, 169, 11, ink) +
    T(63, 294, a, 128, ink, 419, "mono", 600) +
    T(63, 412, b, 120, accent, 331, "mono", 600) +
    R(424, 319, 47, 98, accent) +
    repeat(39, (i) => R(73 + i * 11, 514, 7, 28, i < (k + 1) * 13 ? accent : tint)) +
    S(76, 591, "0" + (k + 1) + " / 03   CONNECT", ink)
  );
}
function studio({ a, b, c, bg, ink, accent, alt, tint, k }) {
  if (k === 2)
    return (
      R(74, 59, 1052, 558, tint, 32) +
      at(
        586,
        212,
        1,
        repeat(18, (i) => ring(i * 10 - 83, 0, 104 - i * 2, i % 3 ? accent : alt, 4)),
      ) +
      M(600, 471, a + " " + b, 124, ink, 617, "narrow") +
      M(600, 550, c, 25, accent, 239, "mono")
    );
  return (
    S(59, 74, "●  " + c, accent) +
    R(55, 108, 1090, 3, tint) +
    T(49, 286, a, 144, ink, 477, "narrow") +
    T(49, 410, b, 129, accent, 321, "narrow") +
    R(570, 140, 571, 264, tint, 9) +
    repeat(14, (i) => ring(797 + i * 10, 272, 89 - i * 2, i % 4 === 1 ? accent : alt, 4)) +
    repeat(61, (i) => R(57 + i * 18, 448, 2, i % 5 ? 10 : 18, ink)) +
    repeat(
      5,
      (i) =>
        R(60 + i * 217, 481, 209, 65, i === k + 1 ? accent : tint, 5) +
        S(77 + i * 217, 519, "0" + (i + 1), i === k + 1 ? bg : ink),
    ) +
    R(60, 558, 1077, 60, alt, 6) +
    repeat(178, (i) => {
      const h = 5 + round(37 * (0.5 + 0.5 * Math.sin(i * 0.72)) * (0.7 + 0.3 * Math.sin(i * 0.23)));
      return R(66 + i * 6, 588 - h / 2, 3, h, bg);
    }) +
    at(366 + 217 * k, 436, 1, P("M-11 0h22v14L0 27-11 14Z", accent) + R(-2, 16, 4, 173, accent))
  );
}
function flip({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const row = (line, y, n) => {
    const value = line.padEnd(6, " ");
    return repeat(6, (i) =>
      at(
        63 + i * 181,
        y,
        1,
        R(0, 0, 169, 197, tint, 9) +
          M(83, 155, value[i], 157, n === k % 2 ? accent : ink, 107, "mono", 700) +
          R(0, 93, 169, 7, bg) +
          C(8, 98, 4, alt) +
          C(161, 98, 4, alt),
      ),
    );
  };
  return (
    R(62, 54, 35, 35, accent, 7) +
    S(121, 79, c, accent) +
    S(947, 79, "TABLE  0" + (k + 1), ink) +
    row(a, 135, 0) +
    row(b, 345, 1) +
    R(62, 587, 1074, 1.5, alt) +
    S(62, 627, "LOCAL   /   EAST", alt)
  );
}
function chart({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const values = [34, 45, 63, 55, 91, 71, 66];
  if (k === 0)
    return (
      S(65, 85, c, ink) +
      R(66, 115, 1074, 2, ink) +
      T(56, 302, a, 149, ink, 360, "sans") +
      T(56, 436, b + "?", 142, ink, 370, "sans") +
      C(845, 369, 204, accent) +
      repeat(8, (i) => at(845, 369, 1, P("M0 0V-190", "none", bg, 9), 45 * i)) +
      P("M845 169Q767 109 661 155Q716 229 845 169Z", alt) +
      S(64, 607, "DEMO DATA", ink)
    );
  return (
    S(65, 85, c, ink) +
    R(66, 115, 1074, 2, ink) +
    T(56, 302, a, 149, ink, 360, "sans") +
    T(56, 436, b, 142, ink, 370, "sans") +
    C(121, 521, 38, accent) +
    repeat(8, (i) => at(121, 521, 1, P("M0 0V-32", "none", bg, 3), 45 * i)) +
    P("M122 483Q97 427 66 457Q82 491 122 483Z", alt) +
    repeat(4, (i) => R(489, 197 + i * 121, 648, 2, "#DDD8C8")) +
    values
      .map((v, i) => {
        const x = 490 + i * 94,
          h = v * 3.55;
        return (
          R(
            x,
            560 - h,
            75,
            h,
            i === values.indexOf(Math.max(...values)) ? accent : k === 2 ? "#DAD8C4" : i % 2 ? tint : alt,
            15,
          ) +
          M(x + 38, 538 - h, v, 31, ink, 44, "mono") +
          M(x + 38, 606, ["FIG", "KIWI", "LIME", "PEAR", "ORANGE", "APPLE", "PLUM"][i], 18, ink, 62, "mono")
        );
      })
      .join("") +
    S(64, 607, "DEMO DATA", ink)
  );
}
module.exports = { bento, blueprint, terminal, studio, flip, chart };

const {
  round,
  repeat,
  rect: R,
  circle: C,
  path: P,
  group: G,
  put: at,
  text: T,
  center: M,
  small: S,
  ring,
  spokes,
  burst,
  dots,
  clip,
} = require("./drawing.cjs");

function neo({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const pop = burst(14, 238, 162, alt, ink, 8);
  const speaker =
    R(-133, -183, 266, 366, tint, 24, ink, 9) +
    R(-119, -173, 240, 346, accent, 18, ink, 6) +
    C(0, 54, 98, ink) +
    ring(0, 54, 81, bg, 5) +
    C(0, 54, 48, tint, ink, 6) +
    C(0, 54, 27, ink) +
    C(-47, -108, 32, alt, ink, 6) +
    C(-47, -108, 13, ink) +
    repeat(3, (i) => R(8, -132 + i * 20, 75, 10, ink, 5));
  if (k === 1)
    return (
      dots("pips", ink, 22, 3) +
      R(0, 0, 415, 675, alt) +
      R(0, 0, 415, 675, "url(#pips)") +
      at(204, 333, 0.94, speaker, -12) +
      R(412, 0, 8, 675, ink) +
      S(498, 147, c, ink, 268) +
      T(485, 320, a, 183, ink, 572) +
      R(506, 367, 607, 189, ink) +
      R(489, 350, 607, 189, accent, 0, ink, 7) +
      T(516, 496, b, 155, ink, 543)
    );
  if (k === 2)
    return (
      dots("pips", ink, 27, 4) +
      R(0, 0, 1200, 675, tint) +
      R(0, 0, 1200, 675, "url(#pips)") +
      at(606, 352, 1, G("scale(1.78 1)", burst(15, 318, 248, ink))) +
      at(591, 335, 1, G("scale(1.78 1)", burst(15, 318, 248, alt, ink, 6))) +
      M(600, 266, a, 115, ink, 420) +
      M(600, 431, b, 164, ink, 583) +
      M(600, 501, c, 32, ink, 294)
    );
  const title = at(82, 0, 1, T(6, 301, a, 182, ink, 522) + T(0, 479, b, 178, ink, 518));
  return (
    dots("dots", ink, 22, 3) +
    R(652, 0, 560, 675, tint) +
    R(652, 0, 560, 675, "url(#dots)") +
    R(648, 0, 8, 675, ink) +
    at(
      225,
      86,
      1,
      R(-151, -27, 314, 65, ink) + R(-160, -36, 314, 65, alt, 0, ink, 6) + M(-3, 7, c, 26, ink, 271),
      -4,
    ) +
    title +
    R(78, 550, 470, 16, ink) +
    P("M550 524l50 34-50 34Z", ink) +
    at(891, 335, 1.13, pop) +
    at(915, 336, 1, speaker, 12) +
    at(
      721,
      115,
      1,
      C(0, 0, 67, bg, ink, 7) +
        C(-18, -17, 8, ink) +
        C(18, -17, 8, ink) +
        P("M-30 10Q0 57 30 10", "none", ink, 7),
      -18,
    ) +
    at(1074, 537, 1, P("M-8-87L-65 9H-12L-37 82 56-22H5L35-87Z", alt, ink, 7), 10)
  );
}
function swiss({ a, b, c, bg, ink, accent, k }) {
  if (k === 1)
    return (
      R(55, 52, 1090, 5, ink) +
      R(55, 562, 1090, 3, ink) +
      S(54, 602, "02  /  03", ink) +
      T(42, 249, a, 202, ink, 427, "sans", 800) +
      T(590, 249, b, 120, ink, 281, "sans", 800) +
      R(58, 284, 1086, 2, ink) +
      R(59, 313, 425, 194, accent) +
      T(596, 504, c, 42, ink, 480, "sans", 500)
    );
  if (k === 2)
    return (
      C(125, 310, 66, accent) +
      T(239, 365, a + " " + b, 148, ink, 790, "sans", 800) +
      R(59, 440, 1082, 5, ink) +
      T(244, 499, c, 34, ink, 396, "sans", 500)
    );
  const spin = spokes(16, () => R(-10, -265, 20, 171, ink));
  return (
    R(55, 52, 1090, 5, ink) +
    S(56, 95, "FORM / STUDIES", ink) +
    S(829, 95, "0" + (k + 1) + "    —    03", ink) +
    T(45, 298, a, 197, ink, 487, "sans", 800) +
    T(44, 474, b, 183, ink, 530, "sans", 800) +
    at(877, 323, 0.78, spin + C(0, 0, 88, accent)) +
    R(55, 552, 1090, 3, ink) +
    T(57, 617, c, 42, ink, 418, "sans", 700) +
    T(1080, 616, "0" + (k + 1), 39, ink, 60)
  );
}
function bauhaus({ a, b, c, ink, accent, alt, tint, k }) {
  const forms =
    R(-250, -250, 250, 250, alt) +
    C(-125, -125, 125, tint) +
    R(0, -250, 250, 250, accent) +
    P("M0-250A250 250 0 0 1 250 0H0Z", ink) +
    P("M-250 250L0 0V250Z", accent) +
    C(125, 125, 125, alt) +
    repeat(7, (i) => R(-250, 18 + i * 17, 119 - i * 9, 9, ink));
  if (k === 1)
    return (
      R(65, 65, 527, 545, alt) +
      C(325, 337, 207, tint) +
      P("M325 337V130A207 207 0 0 1 532 337Z", accent) +
      R(320, 70, 10, 534, ink) +
      R(70, 332, 527, 10, ink) +
      S(650, 110, "GEOMETRY  /  02", ink) +
      T(638, 313, a, 170, ink, 375, "sans") +
      T(637, 492, b, 175, ink, 344, "sans") +
      S(651, 580, c, ink)
    );
  if (k === 2)
    return (
      at(598, 217, 0.64, forms, 180) +
      M(600, 529, a + " " + b, 136, ink, 559, "sans") +
      M(600, 604, c, 24, ink, 284, "mono")
    );
  return (
    S(60, 78, "GEOMETRY  /  0" + (k + 1), ink) +
    at(873, 330, 1.04, forms, 90 * k) +
    T(52, 310, a, 198, ink, 466, "sans", 800) +
    T(51, 469, b, 179, ink, 499, "sans", 800) +
    R(59, 523, 480, 10, ink) +
    S(62, 593, c, ink, c.length * 15) +
    R(578, 70, 4, 530, ink)
  );
}
function press({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const fish = "M-235 0Q-55-222 186-18L264-101V100L181 19Q-53 218-235 0Z";
  const art =
    P(fish, alt) +
    G("translate(-8 -9)", P(fish, accent)) +
    clip("scales", P(fish, ink), R(-63, -130, 301, 260, "url(#dots)")) +
    C(-151, -26, 17, bg) +
    C(-151, -26, 8, ink) +
    P("M-96-67Q-27-19-78 76", "none", bg, 9);
  if (k === 1)
    return (
      dots("dots", bg, 12, 3) +
      R(0, 0, 1200, 230, tint) +
      at(337, 347, 1.16, art, 18) +
      T(710, 198, a, 175, ink, 244, "narrow") +
      T(708, 406, b, 184, accent, 415, "narrow") +
      S(718, 489, c, ink)
    );
  if (k === 2)
    return (
      dots("dots", bg, 10, 3) +
      at(596, 252, 1.17, art) +
      M(600, 508, a + " " + b, 123, ink, 558, "narrow") +
      M(600, 593, c, 25, accent, 290, "mono")
    );
  return (
    dots("dots", bg, 10, 3) +
    R(582, 0, 618, 675, tint) +
    C(896, 333, 236, alt) +
    at(879, 332, 1.02, art, -24) +
    repeat(3, (i) => ring(674 + i * 39, 153 - i * 38, 11 + i * 6, accent, 5)) +
    T(53, 264, a, 185, ink, 476, "narrow") +
    T(53, 446, b, 192, accent, 482, "narrow") +
    R(57, 510, 471, 4, ink) +
    S(57, 563, c, ink) +
    repeat(3, (i) => C(455 + i * 26, 557, 17, [ink, alt, accent][i])) +
    P("M620 603h68m-34-34v68M1094 66h68m-34-34v68", "none", ink, 3)
  );
}
function editorial({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const leaf = P("M0 0Q-105-44-32-148Q45-88 0 0", ink) + P("M0 0L-32-129", "none", alt, 2);
  const flower =
    spokes(9, (i) => P("M0 0 Q-85-131-23-193Q5-214 32-185Q79-113 0 0", i % 2 ? accent : "#F77A41", bg, 1.7)) +
    C(0, 0, 55, ink) +
    spokes(24, () => C(0, -40, 5, tint)) +
    C(0, 0, 22, tint);
  if (k === 1)
    return (
      R(0, 0, 568, 675, "#EBE9D1") +
      clip("page", R(0, 0, 568, 675, bg), at(180, 380, 2.56, flower, 12)) +
      S(637, 91, "BOTANICA   /   02", ink) +
      T(631, 272, a, 122, ink, 372, "serif", 400) +
      T(628, 411, b, 121, ink, 392, "serif", 400, "start", 'font-style="italic"') +
      R(639, 482, 446, 1, ink) +
      T(642, 548, c, 36, ink, 337, "serif", 400)
    );
  if (k === 2)
    return (
      S(73, 91, "BOTANICA   /   03", ink) +
      R(71, 121, 1050, 1.6, ink) +
      at(604, 234, 0.39, flower) +
      M(600, 459, a + " " + b, 134, ink, 570, "serif", 400, 'font-style="italic"') +
      M(600, 549, c, 35, ink, 326, "serif", 400)
    );
  return (
    R(600, 41, 540, 592, "#EBE9D1", 265) +
    P("M864 620Q906 475 843 293", "none", ink, 10) +
    at(879, 560, 1.06, leaf, -50) +
    at(882, 525, 1.25, leaf, 72) +
    at(846, 269, 0.93, flower) +
    S(73, 91, "BOTANICA   /   0" + (k + 1), ink) +
    R(71, 121, 467, 1.6, ink) +
    T(62, 308, a, 158, ink, 409, "serif", 400) +
    T(52, 447, b, 145, ink, 488, "serif", 400, "start", 'font-style="italic"') +
    R(71, 525, 467, 1.6, ink) +
    T(74, 577, c, 31, ink, c.length * 17, "serif", 400)
  );
}
function minimal({ a, b, c, ink, accent, tint, k }) {
  if (k === 2) return M(577, 388, a, 173, ink, 371, "sans", 600) + C(799, 374, 14, accent);
  return (
    S(69, 86, c, ink) +
    S(1028, 86, "A—0" + (k + 1), ink, 95) +
    R(67, 164, 1066, 2, tint) +
    R(67, 488, 1066, 2, tint) +
    T(52, 466, a, 327, ink, [790, 875][k], "sans", [800, 300][k]) +
    R(70, 586, 1060, 4, tint) +
    C(90 + [735, 105][k], 588, 18, accent) +
    S(1040, 553, b, accent, 79)
  );
}
function memphis({ a, b, c, ink, accent, alt, tint, k }) {
  const zig = P("M0 0l36-32 36 32 36-32 36 32 36-32 36 32", "none", ink, 16);
  if (k === 1)
    return (
      dots("dots", ink, 30, 5) +
      R(64, 69, 475, 545, tint) +
      C(527, 122, 88, alt) +
      at(172, 322, 0.98, zig) +
      R(630, 69, 502, 545, alt) +
      T(683, 301, a, 150, ink, 382) +
      T(677, 455, b, 143, accent, 413) +
      S(689, 545, c, ink) +
      C(111, 566, 99, "url(#dots)")
    );
  if (k === 2)
    return (
      at(
        585,
        338,
        1,
        R(-303, -187, 650, 423, ink) +
          R(-326, -214, 650, 423, alt, 0, ink, 7) +
          M(0, -27, a, 138, ink, 457) +
          M(0, 105, b, 126, accent, 478) +
          M(0, 175, c, 26, ink, 326),
        -8,
      ) +
      at(882, 97, 0.8, zig, 26) +
      C(298, 552, 75, tint, ink, 6)
    );
  return (
    dots("dot", ink, 31, 5) +
    C(111, 89, 215, alt) +
    C(1136, 595, 308, tint) +
    C(1055, 487, 197, "url(#dot)") +
    at(243, 501, 1, R(-202, -67, 399, 134, accent), -42) +
    at(989, 122, 1, zig, 17) +
    at(105, 582, 0.83, zig, -13) +
    at(
      603,
      331,
      1,
      R(-341, -207, 735, 454, ink) +
        R(-375, -233, 735, 454, alt, 0, ink, 5) +
        M(0, -12, a, 175, ink, 533) +
        M(0, 160, b, 166, accent, 605),
      -7,
    ) +
    at(307, 126, 1, burst(13, 104, 76, tint, ink, 5) + C(0, 0, 32, ink), 12) +
    at(852, 556, 1, R(-161, -30, 322, 64, "#FFFFFF", 32, ink, 5) + M(0, 11, c, 25, ink, 244), 5)
  );
}
function op({ a, b, c, ink, accent, k }) {
  const waves = repeat(36, (i) => {
    const x = 435 + i * 26,
      offset = k === 2 ? 0 : round(112 * Math.sin(0.18 * i + k));
    return `M${x} -20C${x + offset * 2} 256 ${x - offset * 2} 386 ${x} 710`;
  });
  const edge = [481, 718, 861][k];
  return (
    clip("lines", R(edge, 0, 1200 - edge, 675, ink), P(waves, "none", ink, 13)) +
    C(edge + 171, 331, 121 - k * 24, accent) +
    C(edge + 171, 331, 31, ink) +
    T(39, 274, a, 155, ink, 408 + 118 * k, "narrow") +
    T(39, 420, b, 154, ink, 409 + 112 * k, "narrow") +
    S(48, 515, c, ink) +
    R(47, 68, 58, 58, ink)
  );
}
module.exports = { neo, swiss, bauhaus, press, editorial, minimal, memphis, op };

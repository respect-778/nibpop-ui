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
  gradient,
  clip,
} = require("./drawing.cjs");

function contour({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const loops = repeat(27, (i) => {
    const r = 52 + i * 21,
      drift = 12 * Math.sin(i * 0.24);
    return at(
      839 + drift,
      310 + i * 2,
      r / 210,
      P(
        "M0-204C81-191 82-127 186-111S244 6 170 95S132 205 27 197S-221 178-230 89S-141-28-150-124S-51-216 0-204Z",
        "none",
        i % 5 ? tint : alt,
        round(((i % 5 ? 2.7 : 2) * 210) / r),
      ),
      i * 0.95 - 10,
    );
  });
  const route = [
    "M517 599l170-89 21-80 81-5 80-127",
    "M517 599l170-89 21-80 81-5 80-127 76-16 21-79",
    "M517 599l170-89 21-80 81-5 80-127 76-16 21-79 105-83",
  ][k];
  if (k === 1)
    return (
      loops +
      P(route, "none", accent, 7) +
      C(966, 203, 14, accent) +
      P("M965 203L888 109H618", "none", ink, 2) +
      R(52, 78, 565, 456, bg, 16, alt, 2) +
      S(102, 157, c, accent) +
      T(93, 299, a, 123, ink, 367, "sans") +
      T(91, 411, b, 110, ink, 354, "sans") +
      S(102, 492, "02   /   03", alt) +
      ring(966, 203, 31, accent, 3)
    );
  if (k === 2)
    return (
      loops +
      P(route, "none", accent, 8) +
      C(1071, 120, 14, accent) +
      C(517, 599, 14, accent) +
      R(0, 0, 430, 675, bg) +
      S(78, 240, c, accent) +
      T(72, 345, a, 105, ink, 301, "sans") +
      T(72, 440, b, 103, ink, 270, "sans")
    );
  return (
    loops +
    R(0, 0, 440, 675, bg) +
    P(route, "none", accent, 8) +
    ring(869, 298, 24, ink, 3) +
    C(869, 298, 11, accent) +
    P("M958 489l-40 94 40-22 40 22Z", ink) +
    P("M958 489v72l40 22Z", accent) +
    S(72, 102, c, accent) +
    T(62, 288, a, 143, ink, 391, "sans") +
    T(62, 407, b, 136, ink, 470, "sans") +
    repeat(6, (i) => R(72 + i * 43, 529, 42, 11, i % 2 ? bg : ink, 0, ink, 2)) +
    S(72, 583, "N   /   ROUTE 0" + (k + 1), ink)
  );
}
function pixel({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const cloud = P("M0 0v-21h27v-24h26v-22h61v24h21v18h27V0Z", "#FFFEF5");
  const hills = repeat(30, (i) => {
    const j = Math.round(2 + Math.sin(i * 0.44) * 1.9);
    return R(40 * i, 451 + j * 24, 40, 240, tint);
  });
  const token =
    P("M-30-60h60v12h19v20h13v56H49v20H30v12h-60V48h-19V28h-13v-56h13v-20h19Z", accent, ink, 9) +
    R(-9, -34, 18, 68, alt) +
    R(-36, -26, 9, 28, "white");
  const label = (y, l) =>
    T(80, y + 10, l, 164, ink, 495, "mono", 900, "start", 'stroke="' + ink + '" stroke-width="21"') +
    T(73, y, l, 164, "#FFFEEE", 495, "mono", 900, "start", 'stroke="' + ink + '" stroke-width="5"');
  if (k > 0)
    return (
      at(183, 194, 1, cloud) +
      at(874, 248, 0.96, cloud) +
      hills +
      R(0, 571, 1200, 104, ink) +
      R(0, 579, 1200, 30, "#BBE848") +
      R(0, 612, 1200, 67, alt) +
      repeat(29, (i) => R(i * 42, 612, 10, 63, ink)) +
      R(0, 640, 1200, 8, ink) +
      at(601, 154, 1.16, token) +
      M(600, 350, a + " " + b, 126, ink, 694, "mono") +
      M(600, 411, c, 29, ink, 362, "mono") +
      R(343, 456, 514, 61, ink) +
      repeat(8, (i) => R(355 + i * 63, 467, 49, 38, i < (k === 1 ? 5 : 8) ? accent : bg))
    );
  return (
    at(651, 180, 1.2, cloud) +
    at(994, 329, 0.89, cloud) +
    at(944, 89, 0.48, cloud) +
    hills +
    R(0, 571, 1200, 110, ink) +
    R(0, 579, 1200, 30, "#BBE848") +
    R(0, 612, 1200, 67, alt) +
    repeat(29, (i) => R(i * 42, 612, 10, 63, ink)) +
    R(0, 640, 1200, 8, ink) +
    at(851, 281, 1.27, token) +
    at(671, 421, 0.53, token) +
    at(1038, 402, 0.55, token) +
    S(85, 97, c, ink) +
    label(273, a) +
    label(441, b) +
    R(725, 484, 258, 39, accent, 0, ink, 8) +
    repeat(8, (i) => R(740 + i * 30, 495, 15, 15, alt))
  );
}
function scrap({ a, b, c, ink, accent, alt, tint, k }) {
  const scene =
    R(0, 0, 644, 453, tint) +
    R(29, 29, 586, 334, "#8FCFDC") +
    C(442, 155, 83, "#FFE285") +
    P("M29 318L173 139 237 203 320 110 615 330V363H29Z", "#347E73") +
    R(29, 273, 586, 90, alt) +
    P("M235 292L301 293L290 309H249Z", accent) +
    P("M266 286v-85l-38 85Z", tint) +
    P("M273 217v68h36Z", tint) +
    repeat(15, (i) => R(46 + ((i * 121) % 487), 281 + ((i * 23) % 67), 37, 3, tint)) +
    T(101, 424, c, 28, ink, 217, "serif", 400, "start", 'font-style="italic"');
  if (k === 1)
    return (
      at(69, 69, 1.15, scene, 4) +
      at(155, 82, 1, R(0, -49, 211, 76, "#FFFBDFB0"), -4) +
      at(
        756,
        279,
        1,
        R(-45, -122, 421, 309, tint) +
          T(0, 8, a, 108, alt, 313, "narrow") +
          T(0, 144, b, 132, accent, 313, "narrow"),
        -6,
      )
    );
  return (
    repeat(20, (i) => R(0, i * 38, 1200, 1, "#DFA849")) +
    at(497, 62, 0.99, scene, 8 - k * 5) +
    at(791, 58, 0.9, R(-119, -19, 238, 62, "#FFF5CBBD"), -9) +
    at(
      70,
      195,
      1,
      R(-19, -35, 437, 363, tint) +
        T(0, 120, a, 143, alt, 393, "narrow") +
        T(0, 278, b, 163, alt, 393, "narrow"),
      -6,
    ) +
    at(
      951,
      491,
      1,
      ring(0, 0, 114, accent, 6) +
        ring(0, 0, 97, accent, 3) +
        M(0, 7, "MAIL", 47, accent, 152, "narrow") +
        M(0, 53, "ISLAND", 18, accent, 95, "mono") +
        P("M-66-52h132", "none", accent, 5),
      -17,
    )
  );
}
function iso({ a, b, c, bg, ink, accent, alt, tint, k }) {
  // Unit vectors project the ground axes at ±30 degrees. z goes straight up.
  function block(x, y, w, d, h, top, left, right) {
    const l = round(d * 0.57735),
      r = round(w * 0.57735);
    return at(
      x,
      y,
      1,
      P(`M0 0l-${d}-${l}v-${h}l${d} ${l}Z`, left) +
        P(`M0 0l${w}-${r}v-${h}L0-${h}Z`, right) +
        P(`M0-${h}l-${d}-${l} ${w}-${r} ${d} ${l}Z`, top),
    );
  }
  const lit = k !== 2;
  const room =
    block(0, 0, 286, 286, 20, alt, tint, "#5B63B5") +
    block(276, -179, 10, 286, 272, ink, "#6A6CBD", tint) +
    block(-276, -179, 286, 10, 272, ink, tint, alt) +
    block(54, -86, 165, 91, 53, "#EEA3A7", "#A45E82", "#CA78A0") +
    block(126, -139, 40, 91, 97, "#FECCC2", "#BF748A", "#A95480") +
    block(-72, -84, 64, 58, 39, lit ? accent : ink, "#BE855E", "#90526A") +
    block(-132, -193, 50, 50, 12, ink, alt, tint) +
    R(-136, -361, 9, 143, ink) +
    P("M-183-329L-164-390H-100L-81-329Z", lit ? accent : alt) +
    (lit ? G("", C(-132, -354, 111, "url(#light)"), 0.55) : "");
  return (
    gradient("light", ["#FFF3BF", "#FFBB6000"], true) +
    at(842, k === 2 ? 543 : 628, k === 2 ? 0.71 : 1, room) +
    (k === 1 ? P("M512 136h105l93 118", "none", accent, 4) + ring(710, 254, 16, accent, 4) : "") +
    S(74, 124, c, accent) +
    T(64, 306, a, 131, ink, 438, "sans") +
    T(64, 430, b, 122, ink, 462, "sans") +
    R(75, 500, 121, 63, lit ? accent : tint, 34) +
    C(lit ? 164 : 108, 531, 24, bg)
  );
}
function lunar({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const stars = repeat(160, (i) =>
    C((i * 671 + 71) % 1201, (i * i * 569 + 23) % 677, i % 11 ? 1.2 : 2.5, i % 3 ? ink : alt),
  );
  const planet =
    C(0, 0, 201, "url(#luna)") +
    G(
      "",
      repeat(25, (i) => C(((i * 71) % 271) - 135, ((i * i * 47) % 263) - 131, 6 + (i % 18), "#B8805F")),
      0.23,
    );
  if (k === 1)
    return (
      stars +
      gradient("luna", [ink, "#E8BA89", "#A17482"], true) +
      at(330, 339, 1.36, planet + clip("eclipse", C(0, 0, 201, bg), C(84, 27, 219, tint))) +
      P("M204 337L369 108H717", "none", accent, 3) +
      C(204, 337, 9, accent) +
      S(749, 111, c, accent) +
      T(691, 329, a, 109, ink, 316, "serif", 400) +
      T(691, 447, b, 106, ink, 341, "serif", 400)
    );
  if (k === 2)
    return (
      stars +
      at(600, 325, 1, repeat(5, (i) => ring(0, 0, 147 + i * 44, tint, 2)) + C(0, -235, 12, accent)) +
      M(600, 346, a + " " + b, 111, ink, 553, "serif", 400) +
      M(600, 421, c, 22, accent, 303, "mono")
    );
  return (
    stars +
    gradient("luna", [ink, "#E8BA89", "#A17482"], true) +
    at(
      855,
      332,
      1,
      ring(0, 0, 249, tint, 2) +
        ring(0, 0, 287, alt, 1) +
        planet +
        clip("shadow", C(0, 0, 201, bg), C(177, 27, 219, tint)) +
        C(0, -249, 7, accent) +
        C(248, 144, 14, accent),
    ) +
    S(81, 124, c, accent) +
    T(72, 295, a, 141, ink, 438, "serif", 400) +
    T(72, 427, b, 138, ink, 408, "serif", 400) +
    repeat(6, (i) => C(92 + i * 54, 532, 14, i === k + 1 ? accent : tint, accent, 1))
  );
}
function synth({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const title = (y, v, w) =>
    M(0, y + 9, v, 153, tint, w, "narrow") +
    M(0, y, v, 153, "url(#type)", w, "narrow", 900, 'stroke="' + ink + '" stroke-width="2"');
  return (
    gradient("sky", [bg, tint, accent]) +
    gradient("sun", ["#FFD67D", accent]) +
    gradient("type", [ink, alt, ink]) +
    R(0, 0, 1200, 502, "url(#sky)") +
    clip(
      "sunset",
      C(608, 324, 275, ink),
      repeat(15, (i) => R(0, 36 + i * 34, 1200, 34 - i, "url(#sun)")),
    ) +
    P("M0 284L165 393 233 354 510 502H0ZM1200 306L1085 405 984 378 753 502H1200Z", bg) +
    P(
      repeat(21, (i) => "M" + (500 + i * 10) + " 501L" + (-600 + i * 180) + " 695") +
        repeat(8, (i) => "M0 " + (503 + i * i * 3.45) + "h1200"),
      "none",
      alt,
      1.5,
    ) +
    (k === 2
      ? R(336, 344, 528, 8, ink, 4)
      : k === 1
        ? M(
            600,
            338,
            a + " " + b,
            123,
            ink,
            636,
            "narrow",
            700,
            'stroke="' + bg + '" stroke-width="12" paint-order="stroke"',
          )
        : G("translate(652 0) skewX(-11)", title(256, a, 456) + title(408, b, 543))) +
    R(410, 443, 380, 50, bg, 25) +
    M(600, 477, c, 22, ink, 253, "mono")
  );
}
function paper({ a, b, c, ink, accent, alt, tint, k }) {
  const h = 250 - k * 19;
  const shapes = [
    "M0 370L145 234 287 329 454 248 605 343 861 243 1076 361 1200 210V675H0Z",
    "M0 138Q245 181 368 358T841 337Q1044 151 1200 122V675H0Z",
    "M0 278Q154 237 353 458T822 448Q1004 239 1200 308V675H0Z",
    "M0 463Q161 437 350 558T815 548Q1035 401 1200 423V675H0Z",
  ];
  const tree = P("M0 0v-75M-40-17l21-50h-13L0-145 32-67H19L40-17Z", ink, ink, 5);
  if (k === 2)
    return (
      C(600, 264, 184, accent) +
      at(600, 448, 1.96, tree) +
      M(600, 548, a + " " + b, 74, ink, 418, "round", 700) +
      M(600, 606, c, 21, ink, 227, "mono")
    );
  return (
    C(k === 1 ? 831 : 600, h, 99, accent) +
    shapes
      .map((v, i) => G("translate(0 -8)", P(v, "#15271726")) + P(v, ["#FFCB8D", alt, tint, ink][i]))
      .join("") +
    repeat(8, (i) => at(36 + i * 42, 515 + i * 12, 0.9 + (i % 3) * 0.33, tree)) +
    repeat(7, (i) => at(897 + i * 43, 552 - i * 14, 0.74 + (i % 4) * 0.32, tree)) +
    (k === 1
      ? T(135, 123, a + " " + b, 81, ink, 403, "round", 700) + S(191, 178, c, ink)
      : M(600, 135, a + " " + b, 98, ink, 524, "round", 700) + M(600, 635, c, 21, "#FFF0D1", 280, "mono"))
  );
}
function wash({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const ridge = (r, color, offset) =>
    P(
      "M-10 710" +
        repeat(160, (i) => {
          const v =
            offset +
            r *
              (0.45 * Math.sin(i * 0.13) +
                0.37 * Math.sin(i * 0.057) +
                0.095 * Math.cos(i * 0.63) +
                0.043 * Math.cos(i * 2.3));
          return "L" + i * 8 + " " + round(v);
        }) +
        "V710Z",
      color,
    );
  if (k === 2)
    return (
      gradient("mist", ["#F4EFDF00", bg]) +
      ridge(175, tint, 522) +
      R(0, 390, 1200, 285, "url(#mist)") +
      M(600, 310, a + b, 71, ink, 314, "serif", 400) +
      R(587, 354, 38, 38, accent, 3) +
      M(606, 382, "山", 26, bg, 25, "serif", 400)
    );
  return (
    gradient("mist", ["#F4EFDF00", bg]) +
    C(k === 1 ? 535 : 816, 157, 66, accent) +
    ridge(203, tint, 317) +
    R(0, 300, 1200, 174, "url(#mist)") +
    ridge(166, alt, 437) +
    R(0, 380, 1200, 214, "url(#mist)") +
    R(0, 491, 1200, 184, bg) +
    G("translate(0 983) scale(1 -1)", ridge(103, tint, 437), 0.27) +
    R(0, 518, 1200, 157, "url(#mist)") +
    at(
      680 + k * 131,
      546,
      0.82,
      P("M-72-6Q0 8 69-8L51 7H-53Z", ink) + P("M-9-11L-9-93 34-11Z", ink) + R(-12, 20, 94, 2, alt),
    ) +
    (k === 1
      ? T(81, 129, a + b, 64, ink, (a + b).length * 64, "serif", 400) +
        T(86, 188, c, 29, ink, 143, "serif", 400)
      : T(111, 166, a, 104, ink, 208, "serif", 500) +
        T(184, 267, b, 91, ink, 93 * b.length, "serif", 500) +
        R(109, 216, 53, 51, ink, 4) +
        M(135, 251, "山", 34, bg, 34, "serif", 400) +
        T(113, 318, c, 24, ink, 135, "serif", 400))
  );
}
module.exports = { contour, pixel, scrap, iso, lunar, synth, paper, wash };

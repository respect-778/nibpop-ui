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
  gradient,
  clip,
} = require("./drawing.cjs");

function glass({ a, b, c, ink, accent, alt, tint, k }) {
  if (k === 2)
    return (
      gradient("aura", [accent, alt]) +
      G("", P("M-30 440Q209 218 612 323T1250 150", "none", "url(#aura)", 105), 0.35) +
      P("M-30 523Q236 277 612 409T1250 214", "none", accent, 3) +
      M(600, 359, a + " " + b, 103, ink, 652, "sans", 700) +
      M(600, 566, c, 23, accent, 242, "mono")
    );
  return (
    gradient("sphere", [ink, accent, "#4271E5", "#22204B"], true) +
    gradient("pearl", ["#FFDFE7", "#F58EDD", alt, "#361D71"], true) +
    gradient("glass", ["#15133028", "#22123852"]) +
    C(318 - 40 * k, 271, 240, "url(#sphere)") +
    C(924, 431, 292, "url(#pearl)") +
    C(1087, 79, 52, "url(#sphere)") +
    C(136, 615, 95, "url(#pearl)") +
    C(700, 67, 56, tint) +
    '<defs><filter id="mist"><feGaussianBlur stdDeviation="30"/></filter></defs>' +
    clip(
      "panel",
      R(207, 120, 786, 438, ink, 58),
      '<g filter="url(#mist)">' +
        C(318 - 40 * k, 271, 253, tint) +
        C(924, 431, 305, "#9557D8") +
        C(330, 224, 135, "#3867C8") +
        "</g>",
    ) +
    R(207, 120, 786, 438, "url(#glass)", 58, "#FFFFFF91", 2.4) +
    M(600, 202, c, 20, ink, 222, "mono", 500) +
    (k === 1
      ? T(277, 332, a, 79, ink, 283, "sans", 700) +
        T(277, 414, b, 74, ink, 188, "sans", 400) +
        ring(732, 339, 84, accent, 6) +
        ring(815, 339, 84, ink, 6)
      : M(600, 367, a, 169, ink, 421, "sans", 600) + M(600, 441, b, 52, ink, 188, "sans", 300)) +
    repeat(43, (i) => {
      const h = 10 + round(Math.abs(Math.cos(i * 0.39 + k)) * 32);
      return R(435 + i * 8, 502 - h / 2, 4, h, ink, 2);
    })
  );
}
function physical({ a, b, c, ink, accent, alt, tint, k }) {
  const dial =
    gradient("knob", ["#FFFDE8", "#E2D9BE", "#A29A86"], true) +
    C(8, 15, 202, "#785D4635") +
    C(0, 0, 209, ink) +
    C(0, 0, 201, alt) +
    C(0, -7, 195, "url(#knob)", tint, 4) +
    spokes(72, () => P("M0-190v14", "none", alt, 2)) +
    C(0, -5, 166, "url(#knob)", tint, 2) +
    G("rotate(" + [38, 89, 119][k] + ")", R(-9, -158, 18, 72, accent, 8));
  if (k === 1)
    return (
      gradient("plate", ["#FFFBDF", "#D2C5A5"]) +
      R(0, 0, 1200, 675, "url(#plate)") +
      at(871, 343, 1.34, spokes(60, (i) => R(-2, -239, 4, i % 5 ? 12 : 22, ink)) + dial) +
      R(72, 113, 445, 117, ink, 12, alt, 5) +
      M(294, 189, "98.6 FM", 65, tint, 359, "mono", 600) +
      T(63, 380, a, 126, ink, 356) +
      T(63, 497, b, 115, ink, 357) +
      S(74, 582, c, ink)
    );
  return (
    gradient("face", ["#FFFBDF", "#D2C5A5"]) +
    R(25, 26, 1150, 622, alt, 47) +
    R(25, 18, 1150, 612, "url(#face)", 47, tint, 4) +
    repeat(4, (i) =>
      at(i % 2 ? 1125 : 75, i < 2 ? 67 : 585, 1, C(0, 0, 10, alt) + R(-6, -2, 12, 4, ink), 33),
    ) +
    R(89, 102, 496, 160, ink, 15, alt, 6) +
    repeat(43, (i) => R(113 + 10.55 * i, 217 - (i % 6 ? 20 : 48), 2, i % 6 ? 20 : 48, tint)) +
    repeat(7, (i) => S(110 + 63 * i, 149, String(88 + i * 3), tint, 34)) +
    R(260 + 74 * k, 117, 6, 121, accent) +
    T(99, 365, a, 80, ink, 237) +
    T(369, 364, b, 75, ink, 187, "mono") +
    repeat(15, (i) => R(104 + i * 23, 420, 11, 111, ink, 6)) +
    C(508, 472, 28, ink) +
    C(508, 472, 19, accent) +
    at(862, 329, 1, spokes(60, (i) => R(-2, -239, 4, i % 5 ? 12 : 22, ink)) + dial) +
    M(858, 599, c, 19, ink, 269, "mono")
  );
}
function clay({ a, b, c, ink, accent, alt, tint, k }) {
  const face =
    gradient("blush", ["#FFF8FC", "#FFD4E3", accent, "#C564A0"], true) +
    gradient("honey", ["#FFFDDD", "#FFE784", tint, "#EA9140"], true) +
    gradient("lilac", ["#F0E3FF", "#BA9DFF", alt, "#6F43C3"], true) +
    spokes(7, () => C(0, -137, 92, "url(#blush)")) +
    C(0, 0, 107, "url(#honey)") +
    at(-35, -8, 1, C(0, 0, 12, ink) + C(-3, -4, 4, "white")) +
    at(35, -8, 1, C(0, 0, 12, ink) + C(-3, -4, 4, "white")) +
    P("M-19 28Q0 52 19 28", "none", ink, 9);
  if (k === 1)
    return (
      at(269, 303, 0.75, face, 9) +
      T(584, 249, a, 103, ink, 306, "round") +
      T(580, 365, b, 106, ink, 447, "round") +
      S(592, 454, c, ink) +
      repeat(5, (i) =>
        C(235 + 171 * i, 551, 24 + i * 5, ["url(#lilac)", "url(#blush)", "url(#honey)"][i % 3]),
      )
    );
  if (k === 2)
    return (
      at(600, 237, 0.81, face) +
      M(600, 540, a + " " + b, 127, ink, 588, "round") +
      M(600, 607, c, 22, ink, 208, "round")
    );
  return (
    '<ellipse cx="873" cy="580" rx="161" ry="13" fill="#53219022"/>' +
    at(876, 323, 1, face, -12) +
    C(592, 212, 43, "url(#lilac)") +
    C(1100, 508, 51, "url(#lilac)") +
    C(1124, 85, 25, "url(#honey)") +
    T(79, 299, a, 152, ink, 444, "round", 850, "start", 'stroke="' + ink + '" stroke-width="5"') +
    T(76, 436, b, 134, ink, 484, "round", 850, "start", 'stroke="' + ink + '" stroke-width="5"') +
    R(86, 506, 338, 71, alt, 35) +
    R(86, 498, 338, 71, "#FFF8FF", 35) +
    M(255, 542, c, 23, ink, 239, "round")
  );
}
function deco({ a, b, c, ink, accent, alt, k }) {
  const fan = repeat(23, (i) => G("rotate(" + (i - 11) * 7 + ")", P("M0 0L-12-210H12Z", "none", accent, 2)));
  if (k === 2)
    return (
      at(
        600,
        264,
        1,
        spokes(4, () => P("M0-193L123 0 0 193-123 0Z", "none", accent, 3)) +
          burst(12, 119, 35, accent) +
          C(0, 0, 23, ink),
      ) +
      M(600, 545, a + b, 89, ink, 346, "serif", 400) +
      M(600, 606, c, 23, accent, 304, "mono")
    );
  return (
    R(32, 28, 1136, 619, "none", 0, alt, 3) +
    R(44, 40, 1112, 595, "none", 0, accent, 1.5) +
    repeat(2, (i) => at(i ? 1145 : 55, 339, k === 1 ? 0.64 : 1, fan, i ? 270 : 90)) +
    repeat(4, (i) =>
      R(277 + i * 17, 95 - i * 10, 646 - i * 34, 485 + i * 20, "none", 0, i ? alt : accent, 1.5),
    ) +
    M(600, 183, c, 22, accent, 335, "sans", 400) +
    M(600, 322, a, 124, ink, k === 1 ? 293 : 389, "serif", 400) +
    M(600, 456, b, 125, ink, k === 1 ? 108 : 416, "serif", 400) +
    P("M455 518h105m80 0h105M600 485l25 33-25 33-25-33Z", "none", accent, 3) +
    at(600, 518, 0.13, burst(8, 107, 29, accent))
  );
}
function product({ a, b, c, ink, accent, alt, tint, k }) {
  const color = [accent, tint, alt][k];
  const cup =
    R(-85, -33, 147, 199, ink, 59) +
    R(-63, -29, 124, 189, tint, 45) +
    R(-47, -46, 138, 206, "url(#paint)", 61) +
    R(-31, -33, 106, 178, color, 48, "#FFFFFF70", 3) +
    P("M-1 24v52m12-64v76m12-56v36", "none", "#FAF0D2", 5);
  const phones =
    P("M-176 20C-197-326 202-333 181 21", "none", ink, 52) +
    P("M-179 2C-195-341 197-342 184 1", "none", color, 36) +
    P("M-183-9C-187-313 164-361 187-31", "none", "#FFFFFF72", 4) +
    at(-173, 18, 0.99, G("scale(-1 1)", cup), -17) +
    at(177, 21, 1, cup, 16);
  if (k === 1)
    return (
      gradient("paint", ["#BBC3C8", color, "#181D21"]) +
      C(817, 301, 350, alt) +
      at(832, 183, 2.37, cup, 13) +
      S(74, 102, c, ink) +
      T(63, 284, a, 126, ink, 299, "sans") +
      T(63, 417, b, 122, ink, 357, "sans") +
      P("M69 506h373l257-186", "none", ink, 3) +
      C(699, 320, 11, accent)
    );
  return (
    gradient("paint", ["#FFB29A", color, "#451C1C"]) +
    C(871, 310, 278, alt) +
    '<ellipse cx="859" cy="584" rx="173" ry="11" fill="#1013161F"/>' +
    at(868, 345, 0.94, phones, k === 2 ? 0 : -13) +
    S(74, 102, c, ink) +
    T(63, 307, a, 145, ink, 478, "sans", 900) +
    T(63, 446, b, 151, ink, 458, "sans", 900) +
    repeat(
      3,
      (i) =>
        C(105 + i * 69, 548, 23, [accent, tint, alt][i]) +
        (i === k ? ring(105 + i * 69, 548, 32, ink, 3) : ""),
    )
  );
}
function ink({ a, b, c, bg, ink, accent, alt, tint, k }) {
  const egg =
    P(
      "M-179-114C-135-181-55-139-6-173C91-237 212-126 179-32C155 44 225 127 106 176C13 219-33 150-132 151C-221 153-263 55-203-9Q-180-30-179-114Z",
      "#FFFEF4",
      ink,
      9,
    ) +
    C(2, 3, 97, accent, ink, 8) +
    C(-8, -9, 85, tint) +
    P("M-57-21Q-41-55-9-56", "none", bg, 17) +
    C(-20, 12, 6, ink) +
    C(36, 12, 6, ink) +
    P("M-8 37q17 17 33 0", "none", ink, 6);
  const leaf = P("M0 0Q-83-97 0-121Q72-77 0 0", alt, ink, 7) + P("M0-80V14", "none", ink, 5);
  if (k === 1)
    return (
      at(367, 331, 1.27, egg, -15) +
      P("M703 157Q526 95 434 270l11-50m-11 50 54-24", "none", ink, 8) +
      T(752, 260, a, 142, ink, 264, "round") +
      T(736, 395, b, 136, ink, 324, "round") +
      P("M717 431Q863 410 1083 443", "none", accent, 8) +
      T(728, 509, c, 31, ink, 325, "serif", 600)
    );
  if (k === 2)
    return (
      at(611, 221, 0.85, egg, 10) +
      M(599, 512, a + " " + b, 114, ink, 517, "round") +
      P("M286 566Q512 506 884 545", "none", accent, 10) +
      M(600, 610, c, 33, ink, 254, "serif", 600)
    );
  return (
    at(
      888,
      306,
      1,
      repeat(8, (i) => G("rotate(" + i * 45 + ")", R(-12, -280, 15, 562, tint, 6))) +
        C(0, 0, 266, "#FFF9EA", ink, 8) +
        ring(0, 0, 222, accent, 4),
    ) +
    at(881, 312, 1, egg, 9) +
    at(1030, 444, 0.94, leaf, 63) +
    at(1027, 441, 0.8, leaf, 12) +
    at(77, 320, 1, T(0, 0, a, 155, ink, 467, "round", 900) + T(31, 152, b, 156, ink, 403, "round", 900), -7) +
    P("M114 497Q320 437 507 464M142 514Q342 475 401 488", "none", accent, 9) +
    T(122, 580, c, 32, ink, 319, "serif", 700, "start", 'font-style="italic"')
  );
}
module.exports = { glass, physical, clay, deco, product, ink };

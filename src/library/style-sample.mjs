import { sans, heavy, serif, mono, hand, repeat, rect, path, line, disc, move, gradient, glow, dots, burst, title } from "./style-drawing.mjs";
import { interfaceCovers } from "./interface-art.mjs";

// 画幅只展示视觉语言。所有文字都来自同一个可替换的标题，图形不依赖特定题材。
const compositions = {
  ...interfaceCovers,
  neo(value, [bg, ink, pink, yellow, violet]) {
    const plate = rect(-377, -105, 754, 210, yellow) + title(value || "NEO BRUTAL", 0, 0, 660, 142, ink);
    return (
      dots("dot", ink, 19, 3.6) +
      path("M0 340L960 65V540H0Z", violet, ink, 10) +
      path("M0 340L960 65V540H0Z", "url(#dot)") +
      move(748, 116, burst(0, 0, 12, 144, 95, ink) + burst(0, 0, 12, 122, 81, pink)) +
      move(473, 265, rect(-364, -89, 770, 228, ink) + rect(-388, -116, 776, 232, ink) + plate, -6) +
      move(
        166,
        433,
        disc(7, 9, 74, ink) +
          disc(0, 0, 72, ink) +
          disc(0, 0, 63, pink) +
          line("M-37 0H34M5-31L36 0 5 31", ink, 13),
        -23,
      ) +
      line("M95 44L140 101M78 122L33 108M181 36L186 77", ink, 11)
    );
  },
  glass(value, [, ink, ice, violet, blue]) {
    const orbs =
      disc(190, 141, 191, "url(#ice)") + disc(737, 420, 240, "url(#iris)") + disc(682, 82, 57, "url(#ice)");
    return (
      glow("ice", "#FFFFFF", ice, "#427DEF", "#282059") +
      glow("iris", "#FFE0FA", violet, "#684FE1", blue) +
      gradient("pane", "#FFFFFF40", "#08053566", "#FFFFFF38") +
      `<filter id="frost"><feGaussianBlur stdDeviation="25"/></filter>
        <clipPath id="paneEdge"><rect x="133" y="85" width="694" height="370" rx="46"/></clipPath>
        ${orbs}
        <g clip-path="url(#paneEdge)"><g filter="url(#frost)">${orbs}</g></g>
        <rect x="133" y="85" width="694" height="370" rx="46" fill="url(#pane)" stroke="#FFFFFF91" stroke-width="2"/>` +
      line("M181 148h51M181 160h30M729 392h49", "#FFFFFFBB", 4) +
      disc(762, 149, 11, "#FFFFFF90") +
      disc(748, 149, 11, "#FFFFFF60") +
      title(value || "Glass", 480, 272, 594, 158, ink, sans, 600) +
      disc(147, 435, 66, "url(#iris)") +
      disc(853, 206, 30, "url(#ice)")
    );
  },
  swiss(value, [bg, ink, red]) {
    return (
      rect(0, 0, 960, 128, red) +
      rect(48, 45, 40, 12, bg) +
      rect(62, 31, 12, 40, bg) +
      line("M48 170H912 M48 467H912", ink, 4) +
      move(
        764,
        319,
        repeat(4, (i) => rect(i * 51 - 95, -103, 31, 206, ink)),
        35,
      ) +
      title(value || "Swiss", 48, 358, 521, 184, ink, sans, 700, 'style="text-anchor:start"') +
      rect(48, 487, 120, 14, ink) +
      rect(597, 487, 72, 14, red)
    );
  },
  paper(value, [bg, ink, sun, tint, dark]) {
    const layers = [
      ["#F7CD96", "M0 186Q121 384 278 319T611 358Q762 410 960 152"],
      [tint, "M0 116C149 417 214 204 426 374S855 263 960 291"],
      ["#27898C", "M0 238C96 194 216 529 460 427S772 371 960 213"],
      [dark, "M0 299C150 382 232 331 395 457S720 338 960 304"],
      [ink, "M0 355C238 487 441 377 610 449S787 390 960 374"],
    ];
    return (
      `<filter id="shadow" x="-20%" y="-50%" width="140%" height="200%"><feDropShadow dx="-5" dy="-11" stdDeviation="8" flood-color="#14343D" flood-opacity=".34"/></filter>` +
      disc(487, 308, 102, sun) +
      layers.map(([color, d]) => `<g filter="url(#shadow)">${path(d + "V570H0Z", color)}</g>`).join("") +
      title(value || "Paper Cut", 480, 126, 689, 119, ink, sans, 700)
    );
  },
  pixel(value, [sky, ink, gold, red, green]) {
    const heart =
      path("M0 10H10V0H30V10H40V0H60V10H70V40H60V50H50V60H40V70H30V60H20V50H10V40H0Z", red, ink, 8) +
      rect(10, 10, 10, 10, "white");
    const cloud = path("M0 40V20H20V10H40V0H90V10H100V30H130V40Z", "white");
    const label = (color) =>
      value
        ? title(
            value,
            480,
            268,
            755,
            160,
            "white",
            mono,
            900,
            `stroke="${color}" stroke-width=".085em" paint-order="stroke"`,
          )
        : move(
            141,
            189,
            ["1e11111e101010", "1f04040404041f", "11110a040a1111", "1f10101e10101f", "1010101010101f"]
              .map((glyph, g) =>
                repeat(7, (y) =>
                  repeat(5, (x) =>
                    parseInt(glyph.slice(y * 2, y * 2 + 2), 16) & (16 >> x)
                      ? rect(g * 140 + x * 22, y * 22, 22.25, 22.25, color)
                      : "",
                  ),
                ),
              )
              .join(""),
          );
    return (
      move(38, 74, cloud) +
      move(813, 170, cloud) +
      move(439, 50, heart) +
      repeat(6, (i) => burst(132 + i * 137, i % 2 ? 406 : 142, 4, 18, 6, gold)) +
      move(8, 9, label(gold)) +
      label(ink) +
      path("M0 392H90V422H171V450H263V490H697V450H789V422H870V392H960V540H0Z", green, ink, 6) +
      repeat(24, (i) => rect(i * 40, 509, 40, 31, i % 2 ? gold : red)) +
      rect(0, 502, 960, 7, ink)
    );
  },
  editorial(value, [bg, ink, red, sage]) {
    const leaf = path("M0 0Q-71-78 3-194Q77-91 0 0Z", ink) + line("M0 0Q-8-87 1-164", sage, 1.6);
    return (
      path("M586 0H960V540H695Q470 390 586 0", sage) +
      disc(802, 125, 83, red) +
      move(
        840,
        585,
        line("M0 0Q-27-224 56-487", ink, 5) +
          repeat(5, (i) => move(2 + i * i * 2.2, -70 - i * 69, leaf, i % 2 ? 57 : -63)),
        -15,
      ) +
      line("M46 51H510 M46 477H510", ink, 2) +
      disc(60, 87, 10, red) +
      line("M88 87H180 M413 447H510", ink, 2) +
      title(value || "Editorial", 271, 263, 436, 152, ink, serif, 400, 'font-style="italic"')
    );
  },
  bauhaus(value, [bg, ink, red, blue, yellow]) {
    return (
      rect(0, 0, 360, 360, red) +
      disc(180, 180, 180, ink) +
      path("M360 0a360 360 0 0 0 360 360V0Z", yellow) +
      path("M360 0V360H720Z", blue) +
      rect(720, 0, 240, 540, ink) +
      repeat(3, (i) => path(`M810 ${i * 180}a90 90 0 0 1 0 180H720V${i * 180}Z`, [red, bg, yellow][i])) +
      title(value || "Bauhaus", 360, 448, 636, 130, ink, sans, 800)
    );
  },
  terminal(value, [bg, ink, green, teal, dim]) {
    const cells = repeat(13, (row) => {
      const d = repeat(
        29,
        (i) =>
          `M${52 + i * 31} ${(382 + 8 * row + 36 * Math.sin((i + row / 2) * 0.32) + (i - 14) ** 2 * 0.31).toFixed(1)}h7`,
      );
      return line(d, row < 3 ? green : teal, 3);
    });
    return (
      dots("grid", dim, 20, 1.4) +
      rect(0, 0, 960, 540, "url(#grid)") +
      line("M49 99H911", dim, 2) +
      repeat(3, (i) => disc(62 + i * 29, 61, 7, i === 0 ? green : dim)) +
      rect(810, 53, 99, 16, dim) +
      rect(810, 53, 67, 16, green) +
      line("M63 181L106 223 63 265", green, 14) +
      title(value || "Terminal", 481, 220, 657, 122, ink, mono, 700) +
      rect(829, 169, 46, 109, green) +
      cells
    );
  },
  wash(value, [paper, ink, red, sage, light]) {
    const brush = repeat(36, (i) => {
      const dx = ((i * 29) % 37) - 16;
      return line(
        `M${634 + i * 2} ${60 + dx}C${150 - dx * 2} ${-40 + i * 2} ${84 + dx} ${470 + i} 501 ${489 - i * 2}Q${701 + i} 463 ${753 + dx} ${259 + ((i * 37) % 151)}`,
        i % 3 ? ink : sage,
        i % 5 ? 2 : 7,
      );
    });
    return (
      `<filter id="fiber" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence baseFrequency=".014 .036" numOctaves="4" seed="8" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="42" xChannelSelector="R" yChannelSelector="G"/>
      </filter>` +
      `<g opacity=".4" filter="url(#fiber)">${disc(257, 298, 85, light) + brush}</g>` +
      disc(708, 98, 49, red) +
      rect(821, 411, 28, 38, red, 2) +
      line("M830 418V442M840 418V442M830 432H840", paper, 2) +
      title(value || "水墨", 493, 255, 405, 126, ink, serif, 500)
    );
  },
  physical(value, [bg, ink, red, bronze, cream]) {
    const screw =
      disc(0, 2, 13, cream) +
      disc(0, 0, 13, bronze) +
      disc(0, 0, 11, "url(#chrome)") +
      rect(-8, -2, 16, 4, "#564F47", 2);
    return (
      gradient("face", cream, bg, "#C1AE90") +
      gradient("chrome", "white", "#9B9280", "#FAF7E6") +
      gradient("readout", "#111617", "#383933", "#232520") +
      rect(0, 0, 960, 540, "url(#face)") +
      repeat(4, (i) => move(i % 2 ? 913 : 47, i < 2 ? 43 : 497, screw, i * 44 + 12)) +
      rect(104, 105, 752, 290, "#FFF9DF", 35) +
      rect(104, 97, 752, 290, bronze, 35) +
      rect(111, 106, 738, 275, "url(#readout)", 29) +
      repeat(69, (i) => rect(140 + 10 * i, 337 - (i % 4 ? 19 : 38), 2, i % 4 ? 19 : 38, bg)) +
      rect(639, 280, 6, 94, red) +
      path("M629 285H655L642 268Z", red) +
      title(value || "Analog", 480, 202, 646, 104, cream, mono, 700) +
      repeat(29, (i) => rect(266 + i * 15, 431, 7, 42, cream, 4) + rect(266 + i * 15, 428, 7, 42, ink, 4)) +
      disc(151, 451, 18, bronze) +
      disc(151, 451, 14, red) +
      disc(147, 447, 5, "#FFFFFF88")
    );
  },
  memphis(value, [bg, ink, violet, yellow, teal]) {
    const wave = line("M0 0l30-40 30 40 30-40 30 40 30-40 30 40", ink, 15);
    return (
      dots("dot", ink, 29, 6) +
      disc(100, 0, 191, yellow) +
      disc(800, 551, 230, teal) +
      disc(675, 496, 136, "url(#dot)") +
      path("M680 0H960V246Z", violet) +
      move(735, 125, wave, -11) +
      move(11, 443, wave, 21) +
      move(287, 38, rect(0, 0, 53, 109, teal, 28), 28) +
      burst(209, 425, 7, 61, 32, violet) +
      disc(889, 397, 72, yellow) +
      disc(566, 103, 38, "#FF7062") +
      disc(566, 103, 17, bg) +
      move(475, 252, title(value || "Memphis", 0, 0, 674, 145, ink), -7)
    );
  },
  minimal(value, [, ink, blue]) {
    return title(value || "Minimal", 480, 263, 554, 104, ink, sans, 400) + disc(480, 385, 11, blue);
  },
  press(value, [, ink, blue, coral, yellow]) {
    const type = (color) =>
      title(
        value || "PRINT",
        480,
        270,
        766,
        215,
        color,
        heavy,
        900,
        color === ink && value ? 'stroke="#FFF1C8" stroke-width=".065em" paint-order="stroke"' : "",
      );
    return (
      dots("ink", blue, 9, 3.25) +
      disc(326, 281, 210, yellow) +
      disc(593, 266, 224, coral) +
      disc(385, 235, 210, "url(#ink)") +
      line(
        "M36 53H76 M56 33V73 M884 487H924 M904 467V507 M36 487H76 M56 467V507 M884 53H924 M904 33V73",
        ink,
        2.5,
      ) +
      move(-5, 4, type(coral)) +
      move(4, -3, type(blue)) +
      type(ink)
    );
  },
  iso(value, [bg, ink, accent, lavender, blue]) {
    const block = (x, y, gold = false) =>
      move(
        x,
        y,
        path("M0-84L146 0V160L0 244-146 160V0Z", gold ? "#C45C45" : blue) +
          path("M0-84L146 0 0 84-146 0Z", gold ? "#FFE4A4" : "#C9C8FF") +
          path("M-146 0L0 84V244L-146 160Z", gold ? accent : lavender),
      );
    return (
      block(44, 79) +
      block(201, -46) +
      block(814, -138, true) +
      block(927, 49) +
      block(157, 416, true) +
      block(459, 503) +
      block(761, 416) +
      block(927, 321, true) +
      title(value || "Isometric", 484, 262, 608, 117, ink, sans, 800)
    );
  },
  deco(value, [bg, ink, gold, , tint]) {
    const rays = repeat(25, (i) => move(0, 0, line("M0 0V-255", gold, 2), i * 7.5 - 90));
    const motif =
      line("M-256 0H-165V-14H-135V-29H-100V-42H-69L0-94 69-42H100V-29H135V-14H165V0H256", gold, 3) +
      path("M-23-36L0-71 23-36 0-1Z", gold) +
      path("M-12-36L0-56 12-36 0-16Z", bg);
    return (
      disc(480, 270, 221, tint) +
      move(0, 270, rays, 90) +
      move(960, 270, rays, -90) +
      repeat(3, (i) =>
        line(`M${29 + i * 9} ${28 + i * 9}H${931 - i * 9}V${512 - i * 9}H${29 + i * 9}Z`, gold, 1.5),
      ) +
      move(480, 167, motif) +
      move(480, 373, motif, 180) +
      title(value || "ART DECO", 480, 269, 455, 93, ink, serif, 400, 'letter-spacing="5"')
    );
  },
  flat(value, [bg, white, orange, lilac, lime]) {
    const flower = (color) => repeat(8, (i) => move(0, 0, rect(-34, -134, 68, 143, color, 34), i * 45));
    return (
      rect(0, 0, 960, 540, lime) +
      rect(0, 0, 320, 313, orange) +
      rect(320, 0, 320, 313, lilac) +
      move(160, 154, flower(bg)) +
      disc(160, 154, 43, white) +
      path("M480 22L603 155 480 288 357 155Z", white) +
      disc(480, 155, 48, orange) +
      path("M665 155a135 135 0 0 1 270 0a135 135 0 0 1-270 0", bg) +
      path("M703 142a97 97 0 0 0 194 0Z", lime) +
      rect(0, 313, 960, 227, orange) +
      title(value || "Flat Design", 480, 422, 777, 122, bg, sans, 700)
    );
  },
  ink(value, [bg, ink, red, green, gold]) {
    const scribble = line("M-56-1Q-64-58 0-56Q71-50 59 10Q54 68-8 58Q-77 46-56-4", ink, 6);
    return (
      disc(166, 121, 64, gold) +
      move(156, 122, scribble + repeat(11, (i) => move(0, 0, line("M2-75Q6-91 2-103", ink, 6), i * 33))) +
      move(
        836,
        370,
        path("M-67 3L-45-64 3-21 64-45 56 23 7 74Z", green) +
          line("M-74 15L-49-69 0-9 60-54 53 11 3 67-74 15 M-28 0L-7 17 23-10", ink, 6),
        -23,
      ) +
      line("M241 392Q408 360 654 356Q451 371 388 409Q566 386 701 394", red, 9) +
      move(712, 102, line("M0 40Q44 11 95 38T91 79Q48 78 95 5L116 28", ink, 5), -34) +
      move(478, 254, title(value || "Doodle", 0, 0, 610, 141, ink, hand, 700), -5)
    );
  },
  drafting(value, [bg, ink, yellow, ice, grid]) {
    const rings = repeat(
      5,
      (i) =>
        `<circle cx="708" cy="270" r="${50 + i * 39}" fill="none" stroke="${i === 3 ? yellow : ink}" stroke-width="${i === 3 ? 4 : 1.7}"/>`,
    );
    const scale = repeat(60, (i) => move(708, 270, line(i % 5 ? "M0-197V-188" : "M0-197V-176", ink, 2), 6 * i));
    return (
      `<pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">${line("M0 32V0H32", grid, 2)}</pattern>` +
      rect(0, 0, 960, 540, "url(#grid)") +
      line("M708 0V540 M484 270H960 M512 74L904 466M512 466L904 74 M33 80H926V460H33Z", ice, 1) +
      rings +
      scale +
      path("M708 155L810 330H606Z", "none", ink, 4) +
      line("M49 389H362L478 436 588 390 M49 126H322 M45 111V141 M49 438V417M38 427H60", ice, 2) +
      disc(588, 390, 8, yellow) +
      disc(708, 270, 10, yellow) +
      title(value || "Blueprint", 264, 263, 416, 92, ink, mono, 700)
    );
  },
  clay(value, [bg, ink, pink, violet, yellow]) {
    const puff = (x, y, r, fill) => disc(x, y, r, `url(#${fill})`);
    return (
      glow("pink", "#FFF3E8", pink, "#CA6495") +
      glow("purple", "#ECE5FF", violet, "#6846BC") +
      glow("gold", "#FFF8E0", yellow, "#E49143") +
      `<filter id="lift" x="-40%" y="-40%" width="200%" height="200%"><feDropShadow dx="9" dy="18" stdDeviation="13" flood-color="#543289" flood-opacity=".28"/></filter>
      <g filter="url(#lift)">` +
      repeat(6, (i) => move(150, 49, puff(0, 111, 70, "pink"), i * 60)) +
      puff(150, 49, 68, "gold") +
      puff(86, 381, 68, "purple") +
      puff(318, 482, 36, "gold") +
      move(761, 455, `<rect x="-69" y="-162" width="138" height="324" rx="69" fill="url(#purple)"/>`, 53) +
      puff(848, 106, 99, "gold") +
      puff(583, 102, 45, "pink") +
      "</g>" +
      title(
        value || "Clay",
        480,
        282,
        564,
        177,
        ink,
        heavy,
        900,
        `stroke="${ink}" stroke-linejoin="round" stroke-width=".018em"`,
      )
    );
  },
  op(value, [bg, ink, red]) {
    return (
      repeat(48, (i) => {
        const x = i * 26 - 134;
        const shift = Math.round(Math.sin(i * 0.15) * 133);
        return line(`M${x}-20Q${x + shift} 72 ${x} 270T${x} 560`, ink, 13);
      }) +
      rect(109, 162, 742, 216, bg) +
      title(value || "OP ART", 480, 270, 651, 141, ink) +
      disc(790, 416, 62, red)
    );
  },
  scrap(value, [bg, ink, red, blue, paper]) {
    const edge = repeat(48, (i) => `L${i * 22 - 24} ${((i % 5) * 23 + (i % 3) * 13) % 27}`);
    const torn = (color) => path("M-32 30" + edge + "V300H-32Z", color);
    return (
      dots("dot", ink, 13, 3.5) +
      move(0, -100, torn(blue), -7) +
      move(0, 314, torn(red), 6) +
      move(70, 289, rect(0, 0, 302, 287, "url(#dot)"), -17) +
      move(548, 53, rect(0, 0, 349, 378, ink), 11) +
      disc(757, 279, 123, red) +
      move(
        476,
        277,
        rect(-359, -119, 720, 236, ink) +
          rect(-364, -124, 720, 236, paper) +
          title(value || "Collage", -5, -4, 640, 156, ink, serif, 900),
        -7,
      ) +
      move(122, 140, rect(0, 0, 169, 54, "#D6C8AAA8"), 14) +
      move(687, 376, rect(0, 0, 182, 51, "#FFF0BDAB"), -31) +
      line("M622 491Q739 443 857 455", ink, 7)
    );
  },
  synth(value, [bg, ink, magenta, cyan, purple]) {
    const type = (color) =>
      title(
        value || "Synthwave",
        480,
        277,
        758,
        147,
        color,
        heavy,
        900,
        color === magenta
          ? 'font-style="italic"'
          : `font-style="italic" stroke="${bg}" stroke-width=".045em" paint-order="stroke"`,
      );
    return (
      gradient("sky", bg, purple, magenta) +
      gradient("sun", "#FFDE65", magenta) +
      gradient("chrome", "#FDF9FF", cyan, "#4849BA", ink, "#E996E5") +
      rect(0, 0, 960, 377, "url(#sky)") +
      disc(498, 246, 204, "url(#sun)") +
      repeat(9, (i) => rect(282, 135 + i * 29, 442, 4 + i, purple)) +
      path("M0 240L178 346 243 321 377 375H620L795 271 827 304 960 214V392H0Z", bg) +
      rect(0, 376, 960, 164, bg) +
      repeat(17, (i) => line(`M480 338L${i * 150 - 720} 540`, cyan, 1.8)) +
      rect(0, 333, 960, 43, bg) +
      repeat(8, (i) => line(`M0 ${376 + i * i * 3.4}H960`, cyan, 1.7)) +
      move(0, -4, move(6, 7, type(magenta)) + type("url(#chrome)"), -3)
    );
  },
};

/**
 * @param {(typeof import("./styles.json"))[number]} style
 * @param {string} [headline]
 */
export function sampleSvg(style, headline = "") {
  const colors = style.examples[0].colors;
  const key = style.id.slice("style-".length);
  const text = headline.trim().replace(/[\u0000-\u001f\uD800-\uDFFF\uFFFE\uFFFF]/gu, "");
  const body = compositions[key](text, colors);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 960 540">
<title>${style.name}</title>
${rect(0, 0, 960, 540, colors[0])}
${body}
</svg>\n`;
}

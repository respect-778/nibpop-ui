const sans = "Arial, Microsoft YaHei, sans-serif";
const heavy = "Arial Black, Arial, Microsoft YaHei, sans-serif";
const serif = "Georgia, Times New Roman, Songti SC, SimSun, serif";
const mono = "Consolas, Courier New, Microsoft YaHei, monospace";
const hand = "Comic Sans MS, Kaiti SC, KaiTi, cursive";
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const rect = (x, y, w, h, fill, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const path = (d, fill, stroke = "none", width = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d, stroke, width) => path(d, "none", stroke, width);
const disc = (x, y, radius, fill) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}"/>`;
const move = (x, y, content, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle})">${content}</g>`;
const stops = (colors) =>
  colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("");
const gradient = (id, ...colors) =>
  `<linearGradient id="${id}" x2="0" y2="1">${stops(colors)}</linearGradient>`;
const glow = (id, ...colors) =>
  `<radialGradient id="${id}" cx=".35" cy=".23" r=".8">${stops(colors)}</radialGradient>`;
const dots = (id, color, size, radius) =>
  `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${disc(size / 2, size / 2, radius, color)}</pattern>`;
const burst = (x, y, n, r, inner, color) =>
  move(
    x,
    y,
    path(
      repeat(n * 2, (i) => {
        const a = (i * Math.PI) / n;
        const size = i % 2 ? inner : r;
        return (i ? "L" : "M") + Math.round(size * Math.cos(a)) + " " + Math.round(size * Math.sin(a));
      }) + "Z",
      color,
    ),
  );

// 中文按全角处理。长标题缩小字号，保留完整字形。文本只进入 SVG 文本节点。
function title(value, x, y, width, size, fill, font = heavy, weight = 900, extra = "") {
  const units = [...value].reduce(
    (w, c) =>
      w +
      (/[^\x20-\x7e]/.test(c)
        ? 1
        : font === mono
          ? 0.6
          : /[ilI' .,:!|]/.test(c)
            ? 0.34
            : /[MWmw@]/.test(c)
              ? 0.94
              : /[A-Z]/.test(c)
                ? 0.75
                : 0.57),
    0,
  );
  const em = Math.min(size, width / units);
  const text = value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<text x="${x}" y="${y + em * 0.34}" font-size="${em}" text-anchor="middle" font-family="${font}" font-weight="${weight}" fill="${fill}" textLength="${em * units}" lengthAdjust="spacingAndGlyphs" ${extra}>${text}</text>`;
}

export {
  sans,
  heavy,
  serif,
  mono,
  hand,
  repeat,
  rect,
  path,
  line,
  disc,
  move,
  stops,
  gradient,
  glow,
  dots,
  burst,
  title,
};

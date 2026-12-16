const round = (n) => Math.round(n * 100) / 100;
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const escape = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const rect = (x, y, w, h, fill, r = 0, stroke = "none", width = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const circle = (x, y, r, fill, stroke = "none", width = 0) =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const path = (d, fill = "none", stroke = "none", width = 0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const group = (transform, parts, opacity = 1) =>
  `<g transform="${transform}" opacity="${opacity}">${parts}</g>`;
const put = (x, y, z, parts, rotation = 0) =>
  group(`translate(${x} ${y}) rotate(${rotation}) scale(${z})`, parts);
const fonts = {
  bold: "Arial Black,Arial,Helvetica,sans-serif",
  sans: "Arial,Helvetica,sans-serif",
  serif: "Georgia,Times New Roman,serif",
  mono: "Consolas,Courier New,monospace",
  narrow: "Impact,Arial Narrow,Arial,sans-serif",
  round: "Arial Rounded MT Bold,Trebuchet MS,Arial,sans-serif",
};
// Text stays editable. Fix the advance so different local fonts respect the same column.
function text(x, y, label, size, fill, width, font = "bold", weight = 900, align = "start", extra = "") {
  // Impact already has a heavy face. Synthetic bold closes the counters of small glyphs.
  if (font === "narrow") weight = 400;
  return `<text x="${x}" y="${y}" font-family="${fonts[font]}" font-weight="${weight}" font-size="${size}" text-anchor="${align}" fill="${fill}" textLength="${width}" lengthAdjust="spacingAndGlyphs" ${extra}>${escape(label)}</text>`;
}
const center = (x, y, label, size, fill, width, font, weight, extra) =>
  text(x, y, label, size, fill, width, font, weight, "middle", extra);
const small = (x, y, label, color, width = label.length * 13) =>
  text(x, y, label, 20, color, width, "mono", 600);
const ring = (x, y, r, color, w) => circle(x, y, r, "none", color, w);
const spokes = (n, fn) => repeat(n, (i) => group("rotate(" + round((i * 360) / n) + ")", fn(i)));
const burst = (n, r, s, fill, stroke, w) =>
  path(
    repeat(2 * n, (i) => {
      const a = (i * Math.PI) / n,
        v = i % 2 ? s : r;
      return (i ? "L" : "M") + round(Math.cos(a) * v) + " " + round(Math.sin(a) * v);
    }) + "Z",
    fill,
    stroke,
    w,
  );
function gradient(id, colors, radial = false) {
  const tag = radial ? "radialGradient" : "linearGradient";
  const axis = radial ? 'cx="35%" cy="25%" r="80%"' : 'x2="0" y2="100%"';
  return (
    `<defs><${tag} id="${id}" ${axis}>` +
    colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join("") +
    `</${tag}></defs>`
  );
}
function grid(color, step = 40, opacity = 0.18) {
  return group(
    "",
    path(
      repeat(Math.ceil(1200 / step), (i) => "M" + step * i + " 0v675") +
        repeat(Math.ceil(675 / step), (i) => "M0 " + step * i + "h1200"),
      "none",
      color,
      1.5,
    ),
    opacity,
  );
}
function dots(id, color, step, r) {
  return `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${step}" height="${step}">${circle(step / 2, step / 2, r, color)}</pattern></defs>`;
}
function clip(id, shape, content) {
  return `<defs><clipPath id="${id}">${shape}</clipPath></defs><g clip-path="url(#${id})">${content}</g>`;
}
module.exports = {
  round,
  repeat,
  escape,
  rect,
  circle,
  path,
  group,
  put,
  text,
  center,
  small,
  ring,
  spokes,
  burst,
  gradient,
  grid,
  dots,
  clip,
};

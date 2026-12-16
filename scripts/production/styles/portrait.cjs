// 将同一份中文脚本独立排成 9:16，检验换题材后哪些视觉规则仍然成立。
const {
  rect,
  circle,
  path,
  group,
  ring,
  round,
  gradient,
  clip,
  text: label,
  escape,
} = require("./drawing.cjs");

function portrait({ name, colors }, copy = "沿河漫步/RIVER WALK") {
  const [bg, ink, hot, alt, tint] = colors;
  const [title, sub] = copy.split("/");
  const serif = "serif",
    bold = "bold";
  const times = (n, f) => {
    for (let i = 0; i < n; i++) f(i);
  };
  let body = rect(0, 0, 270, 480, bg),
    serial = 0;
  function box(x, y, w, h, fill, r = 0) {
    body += rect(x, y, w, h, fill, r);
  }
  function dot(x, y, r, fill) {
    body += circle(x, y, r, fill);
  }
  function line(color, w, ...pts) {
    body += path("M" + pts.map(round).join(" "), "none", color, w);
  }
  function text(str, x, y, size, color = ink, font = bold, weight = 800, align = "left") {
    const chinese = /[\u4e00-\u9fff]/.test(str);
    const spacing = chinese ? 1 : font === "monospace" ? 0.61 : font === "Impact" ? 0.5 : 0.635;
    const width = Math.min(size * spacing * String(str).length, align === "center" ? 240 : 252 - x);
    const family = { monospace: "mono", Impact: "narrow", Arial: "sans", Georgia: "serif" }[font] || font;
    body += label(
      x,
      y,
      str,
      size,
      color,
      round(width),
      family,
      weight,
      align === "center" ? "middle" : "start",
    );
  }
  const center = (str, y, size, color = ink, font = bold, weight = 800) =>
    text(str, 135, y, size, color, font, weight, "center");
  function orbit(x, y, r, color, w = 1) {
    body += ring(x, y, r, color, w);
  }
  function grid(step, color) {
    for (let x = 0; x < 270; x += step) line(color, 0.5, x, 0, x, 480);
    for (let y = 0; y < 480; y += step) line(color, 0.5, 0, y, 270, y);
  }
  function city(y, color, step = 33) {
    for (let i = 0; i < 270 / step; i++) {
      const h = 42 + ((i * 73) % 94);
      box(i * step, y - h, step + 1, h, color);
    }
  }
  function ball(x, y, r, a, b) {
    const id = "glow" + serial++;
    body += gradient(id, ["white", a, b], true);
    dot(x, y, r, "url(#" + id + ")");
  }
  function transformed(t, fn) {
    const original = body;
    body = "";
    fn();
    body = original + group(t, body);
  }
  switch (name) {
    case "新野兽派":
      box(0, 229, 270, 251, tint);
      dot(178, 282, 78, alt);
      city(462, ink, 40);
      box(0, 458, 270, 22, ink);
      box(23, 49, 237, 148, ink);
      box(17, 43, 237, 148, ink);
      box(20, 46, 231, 142, hot);
      text(title, 32, 121, 49, ink);
      text(sub, 35, 162, 24);
      line(ink, 7, 21, 293, 105, 293, 85, 273);
      line(ink, 7, 105, 293, 85, 313);
      break;
    case "等高线地景":
      times(22, (i) => {
        const d = Array.from({ length: 41 }, (_, j) => {
          const a = (j * Math.PI) / 20,
            r = (26 + 10 * i) * (1 + Math.sin(3 * a + 0.02 * i) * 0.22);
          return (j ? "L" : "M") + round(183 + r * Math.cos(a)) + " " + round(346 + r * Math.sin(a));
        }).join("");
        body += path(d, "none", i % 5 ? tint : alt, i % 5 ? 1 : 1.6);
      });
      box(0, 0, 270, 132, bg);
      text(sub, 23, 50, 14, hot, "monospace");
      text(title, 20, 105, 43);
      line(hot, 4, 27, 434, 105, 386, 123, 289, 193, 267, 211, 175);
      dot(211, 175, 7, hot);
      orbit(211, 175, 13, ink);
      break;
    case "瑞士风格":
      box(20, 40, 230, 3, ink);
      text("01 / 03", 20, 64, 13);
      text(title, 17, 147, 49);
      box(20, 192, 230, 1, ink);
      text(sub, 20, 215, 13);
      dot(143, 333, 94, hot);
      box(20, 425, 230, 2, ink);
      box(20, 333, 32, 92, ink);
      break;
    case "玻璃拟态":
      ball(43, 185, 120, hot, tint);
      ball(224, 332, 123, alt, tint);
      ball(202, 61, 32, hot, tint);
      box(21, 114, 228, 246, "#252653B0", 24);
      box(22, 115, 224, 241, "#ffffff1A", 24);
      center(title, 229, 44);
      center(sub, 271, 13, hot, "monospace");
      break;
    case "包豪斯几何":
      text("01    /    ROUTE", 22, 58, 14, ink, "monospace");
      text(title, 18, 147, 50);
      box(21, 192, 228, 4, ink);
      box(21, 212, 114, 114, alt);
      dot(78, 269, 57, tint);
      box(135, 326, 114, 114, hot);
      dot(192, 383, 57, ink);
      box(135, 212, 57, 114, hot);
      times(7, (i) => box(21, 343 + 13 * i, 114 - i * 8, 6, ink));
      break;
    case "丝网印刷":
      text(sub.split(" ")[0], 17, 99, 67, ink, "Impact");
      text(sub.split(" ")[1], 17, 170, 74, hot, "Impact");
      text(title, 22, 215, 21);
      dot(155, 329, 97, alt);
      transformed("translate(3 2)", () => city(439, alt, 39));
      city(439, hot, 39);
      times(40, (i) => times(10, (j) => dot(i * 7, 365 + j * 7, 1.3, bg)));
      break;
    case "像素复古":
      text(sub, 21, 72, 19, ink, "monospace");
      text(title, 21, 134, 44);
      times(3, (i) => box(156 + i * 11, 193 - i * 10, 88 - i * 22, 10, "white"));
      city(363, tint, 27);
      box(0, 362, 270, 12, ink);
      box(0, 373, 270, 107, alt);
      box(82, 316, 36, 46, ink);
      box(93, 301, 22, 18, hot);
      times(8, (i) => box(24 + 28 * i, 417, 23, 13, i < 4 ? hot : ink));
      break;
    case "杂志风":
      text("The River Journal", 20, 59, 20, ink, "Georgia", 400);
      box(20, 75, 230, 1, ink);
      text(title, 16, 163, 55, ink, serif, 400);
      text("A walk before dusk", 22, 197, 16, ink, "Georgia", 400);
      dot(163, 356, 103, alt);
      body += clip(
        "vignette",
        circle(163, 356, 103, alt),
        circle(131, 344, 53, hot) +
          Array.from({ length: 7 }, (_, i) => rect(36 * i, 342 + ((i * 37) % 58), 37, 150, ink)).join(""),
      );
      text("01", 19, 452, 17, ink, "Georgia", 400);
      break;
    case "便当盒布局":
      box(15, 26, 240, 206, hot, 20);
      text("01", 29, 98, 58, bg, "monospace");
      text(title, 28, 192, 45, bg);
      box(15, 242, 108, 203, ink, 20);
      box(133, 242, 122, 115, tint, 20);
      box(133, 367, 122, 78, alt, 20);
      text("2.4", 29, 326, 37, bg, "monospace");
      text("KM", 31, 354, 22, bg, "monospace");
      line(bg, 8, 155, 325, 195, 284, 232, 325);
      line(bg, 8, 195, 284, 195, 334);
      text(sub, 146, 415, 14, bg);
      break;
    case "工程蓝图":
      grid(13, tint);
      text(sub, 20, 64, 16, hot, "monospace");
      text(title, 19, 130, 47);
      line(ink, 2, 17, 354, 17, 330, 115, 288, 238, 330, 238, 355);
      line(ink, 2, 0, 353, 270, 353);
      times(7, (i) => line(ink, 1, 37 + 30 * i, 324 - 28 * Math.sin((i / 6) * Math.PI), 37 + 30 * i, 353));
      orbit(115, 288, 10, hot, 2);
      line(hot, 1, 115, 288, 175, 219, 248, 219);
      text("A", 226, 209, 13, hot, "monospace");
      break;
    case "拟物设计":
      box(20, 45, 231, 100, alt, 12);
      box(20, 39, 231, 100, ink, 12);
      text(title, 40, 102, 41, tint);
      dot(140, 301, 88, alt);
      ball(135, 292, 86, tint, alt);
      times(36, (i) =>
        dot(
          135 + 101 * Math.sin((i * Math.PI) / 18),
          292 + 101 * Math.cos((i * Math.PI) / 18),
          i % 3 ? 1 : 3,
          ink,
        ),
      );
      line(hot, 7, 135, 292, 181, 240);
      center(sub, 438, 15, ink, "monospace");
      break;
    case "拼贴风":
      transformed("translate(25 58) rotate(-5)", () => {
        box(-9, 0, 217, 123, tint);
        text(title, 6, 68, 42);
        text(sub, 8, 102, 20, hot);
      });
      transformed("translate(43 195) rotate(5)", () => {
        box(0, 0, 203, 222, tint);
        box(12, 12, 179, 166, alt);
        dot(127, 92, 40, bg);
        box(12, 125, 179, 53, ink);
        box(51, -15, 97, 34, "#F4EFB0C0");
      });
      orbit(190, 382, 42, hot, 4);
      break;
    case "终端风":
      grid(26, tint);
      text("> " + sub, 22, 63, 18, hot, "monospace");
      text(title, 20, 134, 46);
      box(21, 173, 226, 1, tint);
      times(5, (i) => {
        text(
          "0" + (i + 1) + "  " + ["START", "PARK", "BRIDGE", "WEST", "END"][i],
          27,
          220 + i * 39,
          20,
          i === 2 ? hot : ink,
          "monospace",
          500,
        );
        if (i === 2) box(180, 281, 14, 19, hot);
      });
      times(18, (i) => box(24 + 12 * i, 421, 8, 16, i < 10 ? hot : tint));
      break;
    case "黏土风":
      center(title, 102, 43);
      center(sub, 144, 17);
      box(57, 386, 156, 15, "#43124919", 8);
      ball(155, 289, 93, hot, alt);
      ball(64, 331, 56, bg, alt);
      ball(78, 226, 49, tint, hot);
      ball(219, 176, 22, bg, alt);
      break;
    case "极简主义":
      text("01", 24, 59, 14, ink, "Arial", 500);
      text(title, 18, 247, 48);
      text(sub, 21, 283, 14, ink, "Arial", 400);
      dot(235, 238, 7, hot);
      break;
    case "装饰艺术":
      times(3, (i) => {
        body += rect(21 + 6 * i, 39 - 6 * i, 228 - 12 * i, 402 + 12 * i, "none", 0, i ? alt : hot, 1);
      });
      times(13, (i) => {
        const x = 80 * Math.sin((i - 6) * 0.22),
          y = 99 * Math.cos((i - 6) * 0.22);
        line(hot, 1, 135, 149, 135 + x, 149 - y);
        line(hot, 1, 135, 331, 135 + x, 331 + y);
      });
      center(title, 237, 42, ink, serif, 400);
      center(sub, 273, 14, hot, "Georgia", 400);
      break;
    case "产品展示":
      text(sub, 20, 59, 15);
      text(title, 17, 115, 45);
      box(71, 392, 147, 9, alt, 5);
      box(77, 206, 116, 179, hot, 18);
      box(85, 185, 100, 34, tint, 9);
      box(96, 213, 13, 158, "#ffffff51", 7);
      text(sub.split(" ")[1], 115, 303, 21, bg);
      times(3, (i) => dot(108 + i * 29, 441, 8, [hot, tint, alt][i]));
      break;
    case "等距插画":
      text(title, 19, 108, 47);
      text(sub, 20, 152, 17, hot);
      function block(x, y, top) {
        transformed("translate(" + x + " " + y + ")", () => {
          body +=
            path("M0 0L48 -28V35L0 63Z", tint) +
            path("M0 0L-48 -28V35L0 63Z", alt) +
            path("M0 0L-48 -28 0 -56 48 -28Z", top);
        });
      }
      block(136, 257, ink);
      block(82, 290, hot);
      block(189, 290, ink);
      block(136, 323, ink);
      break;
    case "手绘风":
      text(title, 22, 119, 48);
      line(hot, 4, 25, 142, 138, 136, 237, 143);
      dot(177, 253, 69, tint);
      orbit(171, 249, 69, ink, 4);
      line(ink, 5, 20, 363, 92, 285, 150, 349, 189, 320, 248, 364);
      line(alt, 4, 26, 392, 73, 385, 163, 396, 241, 386);
      text(sub, 72, 434, 17, ink, "Georgia");
      break;
    case "专业工具":
      box(16, 36, 238, 222, tint, 8);
      text(sub, 29, 65, 12, hot, "monospace");
      text(title, 30, 164, 44);
      times(6, (i) => box(17 + i * 40, 313, 35, 36, i === 2 ? hot : tint, 3));
      times(57, (i) => {
        const h = Math.abs(Math.sin(i / 6)) * 38;
        box(20 + i * 4, 393 - h / 2, 2, h, alt);
      });
      line(hot, 2, 111, 288, 111, 423);
      box(106, 284, 10, 10, hot);
      break;
    case "星空图鉴":
      times(89, (i) => dot((i * 193) % 269, (i * i * 47) % 477, i % 11 ? 0.65 : 1.2, ink));
      text(title, 21, 110, 47, ink, serif, 500);
      text(sub, 24, 148, 13, alt, "monospace");
      times(4, (i) => orbit(136, 312, 89 + 17 * i, tint));
      ball(136, 312, 71, ink, hot);
      dot(162, 297, 60, tint);
      dot(136, 207, 5, hot);
      break;
    case "复古翻牌":
      box(18, 58, 22, 22, hot, 4);
      text(sub, 54, 76, 17, hot, "monospace");
      [title, "WEST", "0830"].forEach((str, i) =>
        [...str].forEach((s, j) => {
          const x = 16 + j * 61,
            y = 124 + i * 85;
          box(x, y, 55, 78, tint, 3);
          text(s, x + 27, y + 55, 42, i === 1 ? hot : ink, "monospace", 700, "center");
          box(x, y + 38, 55, 3, bg);
        }),
      );
      break;
    case "数据叙事":
      text(title, 20, 100, 48);
      text(sub + "  /  KM", 23, 145, 16);
      box(21, 163, 228, 1, ink);
      [1.2, 1.8, 1.5, 0.7].forEach((v, i) => {
        const h = v * 94,
          x = 24 + i * 58;
        box(x, 392 - h, 43, h, i === 1 ? hot : alt, 5);
        text(v, x + 2, 382 - h, 16, ink, "monospace");
      });
      box(19, 392, 231, 2, ink);
      text("演示数据", 24, 432, 13);
      break;
    case "孟菲斯":
      dot(220, 52, 99, tint);
      dot(32, 433, 112, alt);
      times(9, (i) => times(7, (j) => dot(i * 13, 25 + j * 13, 2, ink)));
      box(19, 163, 234, 148, alt);
      text(title, 30, 244, 46);
      text(sub, 34, 286, 18, hot);
      line(hot, 9, 89, 379, 117, 353, 145, 379, 173, 353, 201, 379);
      break;
    case "合成器浪潮":
      dot(135, 203, 96, hot);
      times(11, (i) => box(0, 134 + i * 16, 270, i * 0.79, bg));
      times(16, (i) => line(alt, 1, 135, 298, -261 + i * 51, 480));
      times(8, (i) => line(alt, 1, 0, 298 + i * i * 4, 270, 298 + i * i * 4));
      box(15, 221, 240, 38, bg, 2);
      transformed("translate(17 0) skewX(-5)", () => {
        text(title, 22, 210, 48, bg);
        text(title, 20, 207, 48);
        center(sub, 246, 15);
      });
      break;
    case "层叠纸雕":
      center(title, 109, 46);
      center(sub, 153, 16);
      dot(144, 282, 68, hot);
      [alt, tint, ink, bg].forEach((color, i) => {
        const d =
          "M0 480" +
          Array.from(
            { length: 31 },
            (_, j) => "L" + j * 9 + " " + round(268 + 56 * i + Math.sin((j * 9) / 58 + i) * 44),
          ).join("") +
          "V480Z";
        body += group("translate(0 -4)", path(d, "#30221228")) + path(d, color);
      });
      break;
    case "欧普艺术":
      times(24, (i) => {
        body += path(
          "M-20 " +
            (210 + i * 13) +
            "C65 " +
            (145 + i * 13) +
            " 170 " +
            (315 + i * 11) +
            " 297 " +
            (252 + i * 13),
          "none",
          ink,
          6,
        );
      });
      text(title, 20, 99, 49);
      text(sub, 22, 146, 16);
      dot(142, 319, 43, hot);
      break;
    case "水墨留白":
      text(title.slice(0, 2), 40, 104, 41, ink, serif, 400);
      text(title.slice(2), 92, 151, 41, ink, serif, 400);
      box(54, 128, 23, 23, hot);
      [tint, alt, ink].forEach((color, i) => {
        const d =
          "M0 480" +
          Array.from(
            { length: 136 },
            (_, j) =>
              "L" +
              2 * j +
              " " +
              round(
                279 + i * 57 + Math.sin(j / 17 + i * 2) * 41 + Math.cos(j * 0.4) * 5 + Math.sin(j * 36) * 4,
              ),
          ).join("") +
          "V480Z";
        body += gradient("ridge" + i, [color, bg]) + path(d, "url(#ridge" + i + ")");
      });
      break;
    default:
      throw Error(name);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 270 480">
<title>${escape(name + " · 竖屏 · " + title)}</title>
${body}
</svg>\n`;
}
module.exports = { portrait };

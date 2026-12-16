const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const styles = require("../../../src/library/styles.json");
const { stylePrompt } = require("../../../src/library/style-prompt.mjs");
const { render, stages } = require("./render.cjs");

function digest(style) {
  const hash = createHash("sha256").update(stylePrompt(style));
  for (let i = 0; i < stages.length; i++) hash.update(render(style, i));
  return hash.digest("hex");
}

function checkStyles(files, media, verified) {
  const motions = media.filter((m) => m.group === "前端动效").map((m) => m.id);
  assert.deepEqual(
    styles.flatMap((s) => s.related || []).sort(),
    motions.sort(),
    "检查风格与动效的一对一关系",
  );
  for (const id of Object.keys(verified))
    assert(
      styles.some((s) => s.id === id),
      id,
    );
  const unique = new Set();
  for (const style of styles) {
    const { id, colors } = style;
    assert.match(id, /^style-[a-z0-9-]+$/);
    for (const key of ["name", "english", "usage", "design"])
      assert(style[key]?.trim(), id + " " + key);
    assert.equal(colors.length, 5, id);
    assert.equal(new Set(colors).size, 5, id);
    for (const color of colors) assert.match(color, /^#[0-9A-F]{6}$/);
    const prompt = stylePrompt(style);
    assert(!/\d+\s*(秒|帧|fps|px)|分镜|片头|片尾|转场|交付|渲染|HTML|MP4|气泡水/i.test(prompt), id + " 风格提示词混入了制作要求");
    assert(!/file:\/\/|127\.0\.0\.1|[A-Z]:[\\/]|示例提示词|复制 Agent 指令|undefined/.test(prompt), id);
    if (Object.hasOwn(verified, id))
      assert.equal(verified[id], digest(style), id + " 风格或提示词有改动，需要复验");
    for (const [i, stage] of stages.entries()) {
      const file = `library/styles/${id}/${stage}.svg`;
      const svg = readFileSync(resolve(__dirname, "../../../public", file), "utf8");
      assert(svg === render(style, i), file + " 与绘制脚本不一致");
      assert(
        !/<(?:script|foreignObject|image|style|a)\b|\b(?:on\w+|href)\s*=|url\((?!#)|<!|NaN|Infinity|undefined/i.test(
          svg,
        ),
        file,
      );
      const body = svg.replace(/<title>.*?<\/title>/, "");
      assert(!unique.has(body), file + " 画面重复");
      unique.add(body);
      files.add(file);
    }
  }
}
module.exports = { digest, checkStyles };

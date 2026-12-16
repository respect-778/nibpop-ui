const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const styles = require("../../../src/library/styles.json");
const { stylePrompt } = require("../../../src/library/style-prompt.mjs");
const { sampleSvg } = require("../../../src/library/style-sample.mjs");
const { render, stages } = require("./render.cjs");

function digest(style) {
  const hash = createHash("sha256").update(stylePrompt(style)).update(sampleSvg(style));
  for (const example of style.examples) for (let i = 0; i < stages.length; i++) hash.update(render(example, i));
  return hash.digest("hex");
}

function checkStyles(files, media, verified) {
  const motions = media.filter((m) => m.group === "前端动效").map((m) => m.id);
  const examples = styles.flatMap((s) => s.examples);
  assert.equal(new Set(examples.map((e) => e.id)).size, examples.length, "案例重复归类");
  assert.equal(new Set(styles.map((s) => s.design)).size, styles.length, "重复的视觉规则");
  assert.deepEqual(
    examples.flatMap((s) => s.related || []).sort(),
    motions.sort(),
    "检查案例与动效的一对一关系",
  );
  for (const id of Object.keys(verified))
    assert(
      styles.some((s) => s.id === id),
      id,
    );
  const unique = new Set();
  function checkSvg(file, expected) {
    const svg = readFileSync(resolve(__dirname, "../../../public", file), "utf8");
    assert(svg === expected, file + " 与绘制脚本不一致");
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
  for (const style of styles) {
    const { id } = style;
    assert.match(id, /^style-[a-z0-9-]+$/);
    for (const key of ["name", "english", "usage", "design"]) assert(style[key]?.trim(), id + " " + key);
    assert(style.examples.length, id);
    const prompt = stylePrompt(style);
    assert(!/#[a-f\d]{6}|沿河漫步|示例文案/i.test(prompt), id + " 提示词不绑定案例配色或文案");
    assert(
      !/\d+\s*(秒|帧|fps|px)|分镜|片头|片尾|转场|交付|渲染|HTML|MP4|气泡水/i.test(prompt),
      id + " 风格提示词混入了制作要求",
    );
    assert(!/file:\/\/|127\.0\.0\.1|[A-Z]:[\\/]|示例提示词|复制 Agent 指令|undefined/.test(prompt), id);
    if (Object.hasOwn(verified, id))
      assert.equal(verified[id], digest(style), id + " 风格或提示词有改动，需要复验");
    checkSvg(`library/styles/${id}/sample.svg`, sampleSvg(style));
    for (const example of style.examples) {
      assert.match(example.id, /^style-[a-z0-9-]+$/);
      assert(example.label && example.name, id);
      assert.equal(example.colors.length, 5, id);
      assert.equal(new Set(example.colors).size, 5, id);
      for (const color of example.colors) assert.match(color, /^#[0-9A-F]{6}$/);
      for (const [i, stage] of stages.entries())
        checkSvg(`library/styles/${example.id}/${stage}.svg`, render(example, i));
    }
  }
}
module.exports = { digest, checkStyles };

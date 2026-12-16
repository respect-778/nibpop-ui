const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync, readdirSync, statSync } = require("node:fs");
const { resolve } = require("node:path");
const catalog = require("../src/library/catalog.json");
const pilots = require("../src/library/pilots.json");
const release = require("../src/library/release.json");
const prompts = require("../src/library/prompts.json");
const waveforms = require("../src/library/waveforms.json");
const styles = require("../src/library/styles.json");
const verified = require("../src/library/styles-verified.json");
const { checkStyles } = require("./production/styles/check.cjs");

const root = resolve(__dirname, "../public");
const files = new Set([
  "library/NOTICE.md",
  "library/source/motion-prompt/LICENSE",
  "library/source/motion-prompt/THIRD-PARTY-NOTICES.md",
  "previews/mp-3.webp",
  "previews/mp-8.webp",
  "previews/mp-27.webp",
  "previews/scene-stills.webp",
]);
const media = [...release, ...pilots, ...catalog.media];
const items = [...media, ...catalog.effects, ...styles];
const ids = new Set(items.map((item) => item.id));
assert.equal(ids.size, items.length, "素材编号重复");
checkStyles(files, media, verified);

for (const item of items) {
  for (const key of ["example", "scene", "editable", "svg", "brief"]) {
    assert(!Object.hasOwn(item, key), item.id + " 包含内部字段 " + key);
  }
}
for (const item of catalog.effects) {
  assert.equal(item.scope, "reference_only");
  assert.equal(item.source, "motion-prompt");
  assert(!item.file);
}
for (const item of media) {
  assert.equal(item.source, "project");
  assert.match(item.file, /^media\/(video|graphics|music|sfx)\/[a-z0-9-]+\.(mp4|png|wav)$/);
  const file = "library/" + item.file;
  assert(!files.has(file), "文件重复 " + file);
  files.add(file);
  const data = readFileSync(resolve(root, file));
  assert.equal(data.length, item.bytes, file);
  assert.equal(createHash("sha256").update(data).digest("hex"), item.sha256, file);
  if (item.media_kind === "video") files.add("previews/" + item.id + ".jpg");
  if (item.group === "背景") {
    assert(item.media_kind === "video" && item.loop && !item.hasAudio, item.id + " 需为无声循环背景");
    assert([9 / 16, 16 / 9].includes(item.width / item.height), item.id);
  }
  if (item.media_kind === "audio") {
    const bars = waveforms[item.id];
    assert.equal(bars?.length, 96, file);
    assert(bars.every((n) => Number.isFinite(n) && n >= 0 && n <= 100), file);
    if (item.sync) assert(item.sync.at >= 0 && item.sync.at < item.duration, file);
  }
}
for (const [id, text] of Object.entries(prompts)) {
  assert(ids.has(id) && !styles.some(style => style.id === id) && text.trim(), id);
  const { group } = items.find(item => item.id === id);
  if (group === "前端动效") assert.match(text, /手动操作/, id);
  if (group === "镜头与变速" || group === "转场与剪辑") {
    assert(!/HTML|Canvas|1920×1080/.test(text), id + " 剪辑手法不绑定实现工具或输出画幅");
  }
  assert(!/file:\/\/|127\.0\.0\.1|[A-Z]:[\\/]|示例提示词|复制 Agent 指令/.test(text), id);
}
for (const file of files) assert(statSync(resolve(root, file)).isFile(), file);
for (const raw of readdirSync(root, { recursive: true })) {
  const file = raw.replaceAll("\\", "/");
  if (statSync(resolve(root, file)).isDirectory()) continue;
  if (/^brand\/nibpop-(icon|logo-light|logo-dark)\.png$/.test(file)) continue;
  assert(files.has(file), "未登记的公开文件 " + file);
}
console.log([media.length + " 件成品", styles.length + " 套前端风格", catalog.effects.length + " 条手法参考",
  (Object.keys(prompts).length + Object.keys(verified).length) + " 条提示词"].join(" · "));

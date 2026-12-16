const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const styles = require("../../../src/library/styles.json");
const { stylePrompt } = require("../../../src/library/style-prompt.mjs");
const { sampleSvg } = require("../../../src/library/style-sample.mjs");
const { render, stages } = require("./render.cjs");
const { digest } = require("./check.cjs");

// 分别替换横版和竖版文案，检查不同的字长和标点。翻牌每行只有六格。
const copy = ["CITY/WALKS/URBAN JOURNAL", "WEST/BANK/ALONG THE RIVER", "HOME/AGAIN/AFTER THE RAIN"];
const cn = ["城中/漫步/沿河而行", "河西/小路/风过石桥", "雨后/归来/灯火初明"];

async function verify() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const checked = {};
    async function checkFrame(frame, id, vertical, headline) {
      const issue = await page.evaluate(
        async ([svg, vertical]) => {
          const image = new Image();
          image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
          await image.decode();
          if (
            image.naturalWidth !== (vertical ? 1080 : 1920) ||
            image.naturalHeight !== (vertical ? 1920 : 1080)
          )
            return "尺寸有误";
          document.body.innerHTML = svg;
          const root = document.querySelector("svg").getBoundingClientRect();
          return [...document.querySelectorAll("text")].flatMap((t) => {
            const box = t.getBoundingClientRect();
            return box.left < root.left - 1 ||
              box.right > root.right + 1 ||
              box.top < root.top - 1 ||
              box.bottom > root.bottom + 1
              ? [t.textContent]
              : [];
          });
        },
        [frame, vertical],
      );
      assert.deepEqual(issue, [], id + " " + issue);
      if (headline) {
        const actual = await page.locator("svg text").allTextContents();
        assert.deepEqual([...new Set(actual)], [headline], id + " 试写标题不一致");
      }
    }
    const titles = ["城市观察", "AI & <数据>", "这段标题测试十四个字能否放下", "WWWWWWWWWWWWWW", "#182048"];
    for (const style of styles) {
      const prompt = stylePrompt(style);
      for (const value of [style.name, style.english, style.design]) assert(prompt.includes(value));
      await checkFrame(sampleSvg(style), style.id, false);
      for (const title of titles) {
        assert(!prompt.includes(title));
        await checkFrame(sampleSvg(style, title), style.id, false, title);
      }
      for (const example of style.examples) {
        for (const [i, stage] of stages.entries()) {
          const alternate =
            stage === "portrait" ? "山间清晨/HILL WALK" : (example.id === "style-wash" ? cn : copy)[i];
          const original = render(example, i);
          const revised = render(example, i, alternate);
          assert.notEqual(
            revised.replace(/<title>.*?<\/title>/, ""),
            original.replace(/<title>.*?<\/title>/, ""),
          );
          for (const frame of [original, revised])
            await checkFrame(frame, example.id + " " + stage, stage === "portrait");
        }
      }
      checked[style.id] = digest(style);
    }
    console.log(
      `${styles.length} 种风格，${titles.length * styles.length} 张试写预览，${stages.length * styles.flatMap((s) => s.examples).length} 张案例和同等数量的换文案测试图解码及文字边界通过`,
    );
    if (process.argv.includes("--record")) {
      writeFileSync(
        resolve(__dirname, "../../../src/library/styles-verified.json"),
        JSON.stringify(checked, null, 2) + "\n",
      );
    }
  } finally {
    await browser.close();
  }
}
verify().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

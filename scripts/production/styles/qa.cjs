const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const styles = require("../../../src/library/styles.json");
const verified = require("../../../src/library/styles-verified.json");
const { stylePrompt } = require("../../../src/library/style-prompt.mjs");
const { sampleSvg } = require("../../../src/library/style-sample.mjs");
const { render, stages } = require("./render.cjs");

async function test() {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    ignoreDefaultArgs: ["--hide-scrollbars"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()]);
    });
    // 只截取本页写入的内容，不触碰系统剪贴板。
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (value) => {
            if (window.denyCopy) throw new Error("blocked");
            window.copied = value;
          },
        },
      });
    });
    const base = process.env.NIBPOP_URL || "http://127.0.0.1:3217/";
    const loc = (selector) => page.locator(selector);
    const count = async (n) =>
      page.waitForFunction((n) => document.querySelectorAll("article").length === n, n);
    const button = (title) => page.getByRole("button", { name: title, exact: true });
    const card = (id) => loc(`[data-asset="${id}"] .open`);
    const close = async () => {
      await page.keyboard.press("Escape");
      await loc("dialog").waitFor({ state: "detached" });
    };
    const dims = new Set();
    await page.goto(base + "?group=前端风格");
    await count(styles.length);
    assert.equal(await loc(".style-tile").count(), styles.length);
    const headline = "AI & <数据>";
    const input = page.getByLabel("试写标题");
    await input.fill(headline);
    await page.waitForFunction(
      (n) => document.querySelectorAll('.style-cover[src^="data:"]').length === n,
      styles.length,
    );
    await loc(".style-cover").evaluateAll((list) =>
      Promise.all(
        list.map((el) => {
          el.loading = "eager";
          return el.decode();
        }),
      ),
    );
    let downloads = 0;
    async function checkDownload(id, stage, expected) {
      const preview = loc(".style-viewer > img");
      await preview.evaluate((el) => el.decode());
      const href = await preview.getAttribute("src");
      if (!href.startsWith("data:")) assert.equal(href, `/library/styles/${id}/${stage}.svg`);
      assert.equal(await loc("dialog .primary").getAttribute("href"), href);
      const [download] = await Promise.all([page.waitForEvent("download"), loc("dialog .primary").click()]);
      assert.equal(download.suggestedFilename(), id + "-" + stage + ".svg");
      assert(readFileSync(await download.path(), "utf8") === expected, id + " " + stage);
      downloads++;
    }
    for (const style of styles) {
      const cover = await loc(`[data-asset="${style.id}"] .style-cover`).getAttribute("src");
      assert.equal(decodeURIComponent(cover.split(",")[1]), sampleSvg(style, headline));
      await card(style.id).click();
      await loc("dialog[open]").waitFor();
      dims.add(JSON.stringify(await loc("dialog").boundingBox()));
      assert.equal(await loc("#asset-title").textContent(), style.name);
      assert.deepEqual(await loc(".palette li").allTextContents(), style.examples[0].colors);
      assert.equal(await loc(".style-viewer > img").getAttribute("src"), cover);
      await checkDownload(style.id, "sample", sampleSvg(style, headline));
      if (verified[style.id]) {
        const expected = stylePrompt(style);
        assert.equal(await loc("#instruction-title").textContent(), "风格提示词");
        assert.equal(await loc(".instruction p").textContent(), expected);
        await button("复制提示词").click();
        assert.equal(await page.evaluate(() => window.copied), expected);
      } else {
        assert.equal(await button("复制提示词").count(), 0);
      }
      for (const example of style.examples) {
        if (style.examples.length > 1) await button(example.label).click();
        for (const [i, stage] of stages.entries()) {
          await loc(".frames button")
            .nth(i + 1)
            .click();
          await checkDownload(example.id, stage, render(example, i));
          assert.deepEqual(await loc(".palette li").allTextContents(), example.colors);
        }
        if (verified[style.id]) assert.equal(await loc(".instruction p").textContent(), stylePrompt(style));
        if (example.related) {
          await button("查看动效").click();
          assert.equal(await loc("dialog .asset-id").textContent(), example.related);
          await button("查看风格").click();
          assert.equal(await loc("#asset-title").textContent(), style.name);
          assert.equal(
            await loc(".style-viewer > img").getAttribute("src"),
            `/library/styles/${example.id}/portrait.svg`,
          );
        } else assert.equal(await button("查看动效").count(), 0);
      }
      await close();
    }
    assert.equal(dims.size, 1);
    await button("清空试写").click();
    await page.waitForFunction(() => !document.querySelector('.style-cover[src^="data:"]'));
    await page.evaluate(() => (window.denyCopy = true));
    await card("style-neo").click();
    await checkDownload("style-neo", "sample", sampleSvg(styles[0]));
    await button("复制提示词").click();
    assert.equal(
      await page.evaluate(() => getSelection().toString()),
      await loc(".instruction p").textContent(),
    );
    await button("收藏此项").click();
    await button("竖屏").click();
    await page.keyboard.press("ArrowRight");
    assert.equal(await loc("#asset-title").textContent(), styles[1].name);
    assert.equal(await button("竖屏").getAttribute("aria-pressed"), "true");
    await close();
    const tabs = () =>
      loc(".category-count").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
    const widths = await tabs();
    await button("我的收藏").click();
    await count(1);
    assert.deepEqual(await tabs(), widths);
    assert.equal(await loc(".tile").getAttribute("data-asset"), "style-neo");
    await button("我的收藏").click();
    await loc('[aria-label="按格式筛选"]').click();
    await page.getByRole("option", { name: "SVG", exact: true }).click();
    await count(styles.length);
    await page.getByRole("searchbox").fill("新野兽派");
    await count(1);
    await page.getByRole("searchbox").fill("");
    await count(styles.length);
    for (const [width, height] of [
      [1024, 768],
      [852, 510],
      [768, 960],
      [390, 844],
      [320, 615],
    ]) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: width < 800 ? "dark" : "light" });
      await page.waitForTimeout(120);
      const more = await loc(".more").isVisible();
      assert.equal(more, await loc(".categories").evaluate((e) => e.scrollWidth > e.clientWidth));
      if (more) await button("查看更多分类").click();
      await card("style-neo").click();
      await button("正文").click();
      const over = await page.evaluate(() =>
        ["body", "dialog", ".dialog-grid", ".style-viewer", ".palette", ".details"].filter((s) => {
          const el = document.querySelector(s);
          return el.scrollWidth > el.clientWidth + 1;
        }),
      );
      assert.deepEqual(over, [], width + " 横向溢出 " + over.join(","));
      const rect = await loc(".style-viewer > img").boundingBox();
      assert(rect.width > 180 && rect.height > 110, JSON.stringify(rect));
      await close();
      if (more)
        await loc(".categories").evaluate((el) => {
          el.scrollLeft = 0;
        });
    }
    assert.deepEqual(errors, []);
    await page.evaluate(() =>
      localStorage.setItem(
        "nibpop-saved",
        JSON.stringify(["style-contour", "style-lunar", "style-product", "style-bento"]),
      ),
    );
    await page.goto(base + "?group=前端风格&q=星空图鉴");
    await count(1);
    assert.equal(await loc(".tile").getAttribute("data-asset"), "style-drafting");
    await button("我的收藏").click();
    await count(3);
    const ids = await loc(".tile").evaluateAll((els) => els.map((el) => el.dataset.asset));
    assert.deepEqual(ids.sort(), ["style-drafting", "style-flat", "style-minimal"]);
    assert.deepEqual(errors, []);
    console.log(`风格详情、${downloads} 个下载、试写标题、提示词、关联动效、筛选、旧收藏和响应式检查通过`);
  } finally {
    await browser.close();
  }
}
test().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

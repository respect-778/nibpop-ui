// Usage: node scripts/render-pilot.cjs echo|coast [--proof]
const { chromium } = require("playwright-core");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const id = process.argv[2];
if (!["echo", "coast"].includes(id)) throw Error("Choose echo or coast");
const proof = process.argv.includes("--proof");
const path = (name) => resolve(__dirname, "../public", name);

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.on("pageerror", (err) => console.error(err.message));
    const source = resolve(__dirname, "../studio/library/originals", id + ".html");
    await page.goto(pathToFileURL(source).href);
    const total = await page.evaluate(() => frames);
    if (!Number.isInteger(total)) throw Error("Invalid frame count");
    const sample = async (frame, width) =>
      Buffer.from(
        await page.evaluate(
          ([n, w]) => {
            draw(n);
            const out = document.createElement("canvas");
            out.width = w;
            out.height = (w * 9) / 16;
            out.getContext("2d").drawImage(canvas, 0, 0, w, (w * 9) / 16);
            return out.toDataURL("image/jpeg", 0.97).split(",")[1];
          },
          [frame, width],
        ),
        "base64",
      );
    if (proof) {
      for (const f of [0, 0.125, 0.25, 0.5, 0.75, 1])
        writeFileSync(id + "-" + f + ".jpg", await sample(Math.round(total * f), 960));
      return;
    }
    const video = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        "30",
        "-vcodec",
        "mjpeg",
        "-i",
        "pipe:0",
        "-an",
        "-c:v",
        "libx264",
        "-threads",
        "4",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "16",
        "-preset",
        "fast",
        "-movflags",
        "+faststart",
        path("library/media/video/" + id + ".mp4"),
      ],
      { stdio: ["pipe", "ignore", "inherit"], windowsHide: true },
    );
    const exit = once(video, "exit");
    try {
      for (let f = 0; f < total; f++) {
        const data = await sample(f, 1920);
        if (!video.stdin.write(data)) await once(video.stdin, "drain");
      }
    } finally {
      video.stdin.end();
    }
    if ((await exit)[0] !== 0) throw Error("FFmpeg encode failed");
    writeFileSync(path("previews/" + id + ".jpg"), await sample(id === "echo" ? 0 : total / 2, 1280));
    console.log(id, total);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

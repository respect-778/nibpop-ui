/** @param {(typeof import("./styles.json"))[number]} style */
export function stylePrompt(style) {
  const [base, ink, accent, secondary, detail] = style.colors;
  return [
    `请用「${style.name} / ${style.english}」为我的整条视频定调。沿用我给的脚本、素材、画幅和时长。缺少主题或关键内容时先问我，不要编造文案或数据。`,
    `主背景用 ${base}，主文字用 ${ink}，重点用 ${accent}，辅助色为 ${secondary} 和 ${detail}。浅色块上用色板中最深的颜色排字，深色块上用最浅的颜色。\n${style.design}`,
    style.scenes,
    style.timing,
    "先用我的内容排出片头、正文和片尾三个关键帧，再按脚本完成各镜头。全片沿用同一套字阶、色板和转场。以 1920 × 1080、30 fps 为基准，按目标画幅和帧率换算，竖屏重新排版。交付前检查字幕安全区、文字对比度与画面裁切，保证静音时也能读懂重点。",
  ].join("\n\n");
}

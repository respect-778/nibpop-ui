/** @param {(typeof import("./styles.json"))[number]} style */
export function stylePrompt(style) {
  const [base, ink, accent, ...secondary] = style.colors;
  return [
    `采用「${style.name} / ${style.english}」视觉风格。${style.design}`,
    `参考配色为底色 ${base}，文字 ${ink}，强调色 ${accent}，辅助色 ${secondary.join("、")}。`,
  ].join("\n\n");
}

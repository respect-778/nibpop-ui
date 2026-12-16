/** @param {(typeof import("./styles.json"))[number]} style */
export function stylePrompt(style) {
  return `采用「${style.name} / ${style.english}」视觉风格。${style.design}`;
}

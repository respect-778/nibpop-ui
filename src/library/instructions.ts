import approved from "./prompts.json";
import { styles } from "./styles";
import { stylePrompt } from "./style-prompt.mjs";
import verified from "./styles-verified.json";

// 独立复验通过后才加入清单。旧参考只有说明时不提供复制入口。
const prompts = new Map(Object.entries(approved));
for (const style of styles) {
  if (Object.hasOwn(verified, style.id)) prompts.set(style.id, stylePrompt(style));
}

export function promptFor(id: string) {
  return prompts.get(id);
}

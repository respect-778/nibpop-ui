import approved from "./prompts.json";

// 独立复验通过后才加入清单。旧参考只有说明时不提供复制入口。
const prompts = new Map(Object.entries(approved));

export function promptFor(id: string) {
  return prompts.get(id);
}

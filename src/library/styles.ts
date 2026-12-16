import data from "./styles.json";
import { sampleSvg } from "./style-sample.mjs";

export const styles = data.map((style) => ({
  ...style,
  colors: style.examples[0].colors,
  group: "前端风格" as const,
  source: "project" as const,
}));
export type FrontendStyle = (typeof styles)[number];
export type StyleExample = FrontendStyle["examples"][number];

export const frames = [
  { key: "sample", label: "风格" },
  { key: "intro", label: "片头" },
  { key: "body", label: "正文" },
  { key: "outro", label: "片尾" },
  { key: "portrait", label: "竖屏" },
] as const;

export function framePath(
  style: FrontendStyle,
  frame: (typeof frames)[number],
  example = style.examples[0],
  headline = "",
) {
  if (frame.key === "sample" && headline.trim()) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(sampleSvg(style, headline));
  }
  const id = frame.key === "sample" ? style.id : example.id;
  return `/library/styles/${id}/${frame.key}.svg`;
}

// 同一风格可以有多个案例。保留原收藏，并让动效返回自己的案例。
export const styleAliases = new Map<string, string>();
export const motionStyles = new Map<string, { styleId: string; exampleId: string }>();
for (const style of styles) {
  for (const example of style.examples) {
    if (example.id !== style.id) styleAliases.set(example.id, style.id);
    if (example.related) motionStyles.set(example.related, { styleId: style.id, exampleId: example.id });
  }
}

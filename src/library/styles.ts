import data from "./styles.json";

export const styles = data.map((style) => ({
  ...style,
  group: "前端风格" as const,
  source: "project" as const,
}));
export type FrontendStyle = (typeof styles)[number];

export const frames = [
  { key: "intro", label: "片头" },
  { key: "body", label: "正文" },
  { key: "outro", label: "片尾" },
  { key: "portrait", label: "竖屏" },
] as const;

export function framePath(style: FrontendStyle, frame: (typeof frames)[number]) {
  return `/library/styles/${style.id}/${frame.key}.svg`;
}

export const counterpart = new Map<string, string>();
for (const style of styles) {
  if (style.related) {
    counterpart.set(style.id, style.related);
    counterpart.set(style.related, style.id);
  }
}

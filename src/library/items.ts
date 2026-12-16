import catalog from "./catalog.json";
import pilots from "./pilots.json";
import release from "./release.json";
import { promptFor } from "./instructions";
import { styles, styleAliases, type FrontendStyle } from "./styles";
import waveforms from "./waveforms.json";

export const groups = ["视频", "背景", "动态图形", "前端动效", "前端风格", "镜头与变速", "转场与剪辑", "配乐", "音效", "图形"] as const;
export type Group = (typeof groups)[number];
export type Source = keyof typeof catalog.sources | "project";
export const sources: Record<Source, string> = {
  project: "Nibpop",
  "motion-prompt": "Motion Prompt",
};

type Base = { id: string; name: string; group: Group; source: Source; tags?: string[] };
export type Media = Base & {
  file: string;
  bytes: number;
  usage?: string;
  media_kind: "video" | "image" | "audio";
  duration?: number;
  width?: number;
  height?: number;
  fps?: number;
  bpm?: number;
  hasAudio?: boolean;
  sync?: { at: number };
  under_voiceover_db?: number;
  loop?: boolean;
  category?: string;
  fits_seconds?: number[];
};
export type Technique = Base & { english: string; meaning: string; scope: "reference_only" };
export type Item = Media | Technique | FrontendStyle;
export function isStyle(item: Item): item is FrontendStyle {
  return item.group === "前端风格";
}
export function isMedia(item: Item): item is Media {
  return "file" in item;
}
export function fileFormat(item: Item) {
  if (isStyle(item)) return "SVG";
  return isMedia(item) ? item.file.split(".").pop()?.toUpperCase() : null;
}
export function origin(item: Item) {
  return item.source === "project" ? null : catalog.sources[item.source];
}
export function waveform(id: string) {
  return waveforms[id as keyof typeof waveforms];
}
export function mediaPath(path: string) {
  return "/library/" + path;
}
export function mpNumber(id: string) {
  return Number(id.slice(3));
}

export function description(item: Item) {
  if (isStyle(item)) return item.usage;
  return isMedia(item) ? item.usage ?? item.group : item.meaning;
}

export const replacements = new Map([
  ...styleAliases,
  ["MP-028", "midnight"],
  ["MP-038", "serve"],
  ["MP-045", "twilight"],
  ["MP-047", "arrival"],
]);

export function formatTime(s: number) {
  if (s < 1) return Math.round(s * 1000) + " ms";
  if (!Number.isInteger(s)) return Number(s.toFixed(2)) + " 秒";
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}

export function fileSize(bytes: number) {
  return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + " MB" : Math.ceil(bytes / 1024) + " KB";
}

export const allItems: Item[] = [
  ...styles,
  ...(release as Media[]),
  ...(pilots as Media[]),
  ...(catalog.media as Media[]),
  ...(catalog.effects as Technique[]),
];
export const byId = new Map(allItems.map((item) => [item.id, item]));
export const searchIndex = new Map(
  allItems.map((item) => [
    item.id,
    [
      item.id,
      item.name,
      item.group,
      sources[item.source],
      description(item),
      promptFor(item.id) && "提示词 有提示词 复制提示词 agent prompt",
      ...(item.tags ?? []),
      ...(isStyle(item)
        ? [item.english, item.design, ...item.examples.flatMap(e => [e.id, e.label, ...e.colors]),
          "定调 视觉设计 风格提示词 SVG Vibe Motion 片头 正文 片尾 竖屏 沿河漫步"]
        : isMedia(item) ? [item.file, item.bpm && item.bpm + " bpm"] : [item.english, "动效 手法 参考"]),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  ]),
);

// 先混排不同媒介，再轮流取各类别余下的内容。
const featured = [
  "habitat", "stackwich", "jellyfall", "whip-cut", "reel-camera", "silkpress",
  "tide-station", "style-neo", "black-drift", "tangerine", "ripplecut", "halftone-snap", "moonday", "caption-tap",
  "velo", "film-window", "duneflight", "catwalk-cut", "moonrise", "squeeze",
  "dial", "postmark", "launch-rocket", "spring-bubble", "nodeway", "midnight", "black-flex",
  "petaltime", "shutter-snap", "cursor-click", "punch", "arrival", "stalls", "style-glass",
  "twilight", "gold-token", "gauge", "serve", "lumen", "rubber-stamp",
  "corner-table", "grove", "rift", "index26", "phase", "parcel", "black-scan",
  "tempo", "echo", "wind", "paper-turn", "pinwheel", "orbitals",
  "MP-008", "paper-run", "coast", "ribbon", "MP-003", "window-light", "polar-veil",
];
const rest = groups.map((g) => allItems.filter((item) => item.group === g && !featured.includes(item.id)));
export const recommended = featured.map((id) => byId.get(id)!);
for (let i = 0; rest.some((list) => i < list.length); i++) {
  for (const list of rest) if (list[i]) recommended.push(list[i]);
}

export function ratio(item: Item) {
  if (isStyle(item)) return 1 / (9 / 16 + 0.115);
  if (!isMedia(item)) {
    const n = mpNumber(item.id);
    if (n === 8) return 0.93;
    if (n === 27) return 1.28;
    if (n === 3) return 1.39;
    return [1.58, 1.06, 1.34, 1.75, 1.18, 1.48][n % 6];
  }
  if (item.media_kind === "video") return item.width && item.height ? item.width / item.height : 16 / 9;
  if (item.media_kind === "image") return 1.32;
  return item.bpm ? 1.22 : 2.18;
}

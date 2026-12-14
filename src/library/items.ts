import catalog from "./catalog.json";
import waveforms from "./waveforms.json";

export const groups = ["视频", "动态图形", "镜头与变速", "转场与剪辑", "配乐", "音效", "图形"] as const;
export type Group = (typeof groups)[number];
export type Source = keyof typeof catalog.sources | "project";
export const sources: Record<Source, string> = {
  project: "Nibpop",
  "meta-piano": "Nibpop · Meta Piano 采样",
  "sfx-kit": "Wyzowl SFX Kit",
  tabler: "Tabler Icons",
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
  scene?: string;
  svg?: string;
  sync?: { at: number };
  under_voiceover_db?: number;
  loop?: boolean;
  category?: string;
  fits_seconds?: number[];
};
export type Technique = Base & { english: string; meaning: string; example: string; scope: "reference_only" };
export type Item = Media | Technique;
export function isMedia(item: Item): item is Media {
  return "file" in item;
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

const audioUses: Record<string, string> = {
  whooshes: "运镜",
  "swishes-and-zips": "切换",
  "reverse-whooshes": "切换",
  "risers-and-fallers": "起伏",
  "bounce-spin-zoom": "运镜",
  impacts: "强调",
  "cinematic-hits": "强调",
  pops: "弹出",
  interface: "交互",
  keyboard: "交互",
  "writing-and-drawing": "书写",
  notifications: "提示",
  shimmers: "提示",
  "logo-stings": "片尾",
  time: "计时",
  digital: "科技",
  data: "数据",
};

export function description(item: Item) {
  if (!isMedia(item)) return item.meaning;
  if (item.usage) return item.usage;
  return (audioUses[item.category ?? ""] ?? "剪辑") + "音效";
}

export function formatTime(s: number) {
  if (s < 1) return Math.round(s * 1000) + " ms";
  if (s < 4 && !Number.isInteger(s)) return Number(s.toFixed(2)) + " s";
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}

export function fileSize(bytes: number) {
  return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + " MB" : Math.ceil(bytes / 1024) + " KB";
}

export function brief(item: Item) {
  if (!isMedia(item)) return item.example;
  const sync = item.sync ? "将文件内 " + item.sync.at + " 秒的同步点对准画面动作。" : "";
  return "使用「" + item.name + "」（" + item.id + "），" + description(item) + "。" + sync;
}

export const allItems: Item[] = [...(catalog.media as Media[]), ...(catalog.effects as Technique[])];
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
      ...(item.tags ?? []),
      ...(isMedia(item)
        ? [item.file, item.bpm && item.bpm + " bpm"]
        : [item.english, item.example, "动效 手法 参考"]),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  ]),
);

// 先混排不同媒介，再轮流取各类别余下的内容。
const featured = [
  "scene-sundown",
  "MP-008",
  "MP-027",
  "score-first-light",
  "MP-003",
  "scene-orbit",
  "MP-045",
  "sfx-whoosh-fast-hard",
  "MP-130",
  "MP-029",
  "MP-012",
  "icon-bulb",
  "MP-126",
  "MP-181",
  "scene-countdown",
  "score-pocket-notes",
  "MP-022",
  "MP-138",
  "MP-016",
  "MP-007",
  "MP-044",
  "MP-134",
];
const rest = groups.map((g) => allItems.filter((item) => item.group === g && !featured.includes(item.id)));
export const recommended = featured.map((id) => byId.get(id)!);
for (let i = 0; rest.some((list) => i < list.length); i++) {
  for (const list of rest) if (list[i]) recommended.push(list[i]);
}
// 手机上将第一首配乐放到第三位，直接展示试听入口。
export const mobileRecommended = [
  recommended[0],
  recommended[1],
  recommended[3],
  recommended[2],
  ...recommended.slice(4),
];

export function ratio(item: Item) {
  if (!isMedia(item)) {
    const n = mpNumber(item.id);
    if (n === 8) return 0.93;
    if (n === 27) return 1.28;
    if (n === 3) return 1.39;
    if (n === 45) return 1.05;
    return [1.58, 1.06, 1.34, 1.75, 1.18, 1.48][n % 6];
  }
  if (item.media_kind === "video") return 16 / 9;
  if (item.media_kind === "image") return 1.32;
  return item.bpm ? 1.22 : 2.18;
}

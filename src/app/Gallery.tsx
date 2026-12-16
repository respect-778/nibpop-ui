"use client";

import { memo, useMemo, useState, type CSSProperties } from "react";
import {
  AudioLines,
  Blend,
  Camera,
  Clapperboard,
  Copy,
  Download,
  Eye,
  Heart,
  Image as ImageIcon,
  Layers,
  Music2,
  Palette,
  PanelsTopLeft,
  Shapes,
} from "lucide-react";
import { fileFormat, formatTime, isMedia, isStyle, ratio, type Item } from "../library/items";
import { promptFor } from "../library/instructions";
import { Preview, type AudioPlayer } from "./Preview";

export const icons = {
  视频: Clapperboard,
  背景: Layers,
  动态图形: Shapes,
  前端动效: PanelsTopLeft,
  前端风格: Palette,
  镜头与变速: Camera,
  转场与剪辑: Blend,
  配乐: Music2,
  音效: AudioLines,
  图形: ImageIcon,
};

type Actions = {
  headline?: string;
  favorite: (item: Item) => void;
  show: (item: Item) => void;
  audio: AudioPlayer;
};

const Tile = memo(function Tile({
  item,
  headline,
  saved,
  show,
  favorite,
  audio,
  suspended,
}: Actions & { item: Item; saved: boolean; suspended: boolean }) {
  const [hovered, setHovered] = useState(false);
  const Icon = icons[item.group];
  function start() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setHovered(true);
  }
  const format = fileFormat(item);
  const hasInstruction = !!promptFor(item.id);
  const type = (format ? "可下载 · " + format : "手法参考") + (hasInstruction ? " · 有提示词" : "");
  return (
    <article
      className={isStyle(item) ? "tile style-tile" : "tile"}
      data-asset={item.id}
      data-ui-preview={item.group === "前端动效" && hovered && !suspended}
      style={{ "--ratio": ratio(item) } as CSSProperties}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") start();
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <Preview item={item} animate={hovered && !suspended} audio={audio} headline={headline} />
      <button
        className="open"
        aria-label={"查看" + item.name + "，" + type}
        onClick={() => show(item)}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) start();
        }}
        onBlur={() => setHovered(false)}
      >
        <span className="caption">
          <Icon />
          {item.name}
        </span>
        <span className="kind">
          {format ? <Download /> : hasInstruction ? <Copy /> : <Eye />}
          {type}
        </span>
        {isStyle(item) ? (
          <span className="swatches" aria-hidden="true">
            {item.colors.map((color) => <i key={color} style={{ backgroundColor: color }} />)}
          </span>
        ) : (
          <span className="duration">
            <span>{format || "手法参考"}</span>
            {isMedia(item) && item.duration && formatTime(item.duration)}
          </span>
        )}
      </button>
      <button
        className="save"
        aria-label={(saved ? "取消收藏" : "收藏") + item.name}
        aria-pressed={saved}
        onClick={() => favorite(item)}
      >
        <Heart fill={saved ? "currentColor" : "none"} />
      </button>
    </article>
  );
});

type Props = Actions & { items: Item[]; saved: Set<string>; suspended: boolean };

export default function Gallery({ items, saved, show, favorite, audio, suspended, headline }: Props) {
  const { toggle, seek } = audio;
  const idle = useMemo(() => ({ activeId: null, playing: false, progress: 0, toggle, seek }), [toggle, seek]);
  return (
    <div className="gallery">
      {items.map((item) => (
        <Tile
          key={item.id}
          item={item}
          headline={headline}
          saved={saved.has(item.id)}
          show={show}
          favorite={favorite}
          audio={item.id === audio.activeId ? audio : idle}
          suspended={suspended}
        />
      ))}
    </div>
  );
}

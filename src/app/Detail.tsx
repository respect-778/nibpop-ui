"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Heart,
  Pause,
  Play,
  X,
} from "lucide-react";
import {
  brief,
  description,
  fileSize,
  formatTime,
  isMedia,
  mediaPath,
  origin,
  ratio,
  sources,
  type Item,
} from "../library/items";
import { Preview, type AudioPlayer } from "./Preview";

type Props = {
  item: Item;
  position: number;
  total: number;
  saved: boolean;
  message: string;
  audio: AudioPlayer;
  favorite: () => void;
  move: (by: number) => void;
  close: () => void;
};

function CopyBrief({ item }: { item: Item }) {
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready");
  const value = brief(item);
  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("ready"), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  if (state === "manual")
    return (
      <textarea
        aria-label="请手动复制"
        readOnly
        autoFocus
        onFocus={(e) => e.currentTarget.select()}
        value={value}
      />
    );
  return (
    <button
      className={isMedia(item) ? "secondary" : "primary"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setState("copied");
        } catch {
          setState("manual");
        }
      }}
    >
      {state === "copied" ? (
        <>
          <Check />
          已复制
        </>
      ) : (
        <>
          <Copy />
          {isMedia(item) ? "复制用法" : "复制提示词"}
        </>
      )}
    </button>
  );
}

function Information({ item }: { item: Item }) {
  const source = origin(item);
  const file = isMedia(item) ? item : null;
  const ext = file?.file.split(".").pop()?.toUpperCase();
  const facts = file
    ? [
        ext,
        file.width && file.width + " × " + file.height,
        file.fps && file.fps + " fps",
        file.loop && "可循环",
        file.duration && formatTime(file.duration),
        file.bpm && file.bpm + " BPM",
        fileSize(file.bytes),
      ].filter(Boolean)
    : [];
  return (
    <section className="information">
      <span className="eyebrow">
        {item.group} · {file ? "素材文件" : "手法参考"}
      </span>
      <h2 id="asset-title">{item.name}</h2>
      <div className="asset-id">
        {!isMedia(item) && item.english + " · "}
        {item.id}
      </div>
      <p>{description(item)}</p>
      {file && (
        <ul className="facts">
          {facts.map((fact) => (
            <li key={String(fact)}>{fact}</li>
          ))}
        </ul>
      )}
      {file?.sync && (
        <div className="note">
          <b>音画同步</b>
          <p>
            将音频第 {file.sync.at} 秒对准画面动作。
            {file.fits_seconds && "适合 " + file.fits_seconds.join("–") + " 秒的动作。"}
            {typeof file.under_voiceover_db === "number" &&
              file.under_voiceover_db < 0 &&
              "有旁白时建议降低 " + Math.abs(file.under_voiceover_db) + " dB。"}
          </p>
        </div>
      )}
      {!isMedia(item) && (
        <div className="note">
          <b>提示词示例</b>
          <p>{item.example}</p>
        </div>
      )}
      <div className="actions">
        {file && (
          <a className="primary" download href={mediaPath(file.file)}>
            <Download />
            下载 {ext}
          </a>
        )}
        {file?.svg && (
          <a className="secondary" download href={mediaPath(file.svg)}>
            <Download />
            SVG
          </a>
        )}
        {file?.scene && (
          <a className="secondary" download href={mediaPath(file.scene)}>
            <Download />
            场景 JSON
          </a>
        )}
        <CopyBrief item={item} />
      </div>
      <div className="credits">
        {source ? (
          <>
            <a href={source.origin} target="_blank" rel="noreferrer">
              {sources[item.source]}
              <ArrowUpRight />
            </a>
            <a href={mediaPath(source.notice)} download={item.source + "-LICENSE.txt"}>
              <Download />
              下载 {source.license} {item.source === "meta-piano" && "采样"}许可
            </a>
          </>
        ) : (
          "Nibpop · 项目原创"
        )}
      </div>
    </section>
  );
}

function Viewer({ item, audio }: Pick<Props, "item" | "audio">) {
  const [play, setPlay] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return (
    <div className="viewer">
      <div className="stage" style={{ aspectRatio: ratio(item) }}>
        <Preview item={item} audio={audio} animate={play} detail />
        {!isMedia(item) && (
          <button
            className="motion-control"
            aria-label={play ? "暂停演示" : "播放演示"}
            onClick={() => setPlay(!play)}
          >
            {play ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          </button>
        )}
      </div>
    </div>
  );
}

export default function Detail({
  item,
  position,
  total,
  saved,
  audio,
  favorite,
  move,
  close,
  message,
}: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  async function dismiss() {
    const dialog = modal.current;
    if (!dialog || dialog.hasAttribute("data-closing")) return;
    dialog.setAttribute("data-closing", "");
    // 只等弹框自身的过渡，避免预览里的循环动画阻塞关闭。
    await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
    if (dialog.open) close();
  }
  useEffect(() => {
    modal.current?.scrollTo(0, 0);
  }, [item.id]);
  return (
    <dialog
      ref={modal}
      aria-labelledby="asset-title"
      onCancel={(e) => {
        e.preventDefault();
        void dismiss();
      }}
      onClick={(e) => {
        if (e.target === modal.current) void dismiss();
      }}
      onKeyDown={(e) => {
        if (e.currentTarget.hasAttribute("data-closing")) return;
        if ((e.target as HTMLElement).matches("input,video,textarea") || e.altKey || e.ctrlKey) return;
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div className="dialog-body">
        <div className="dialog-bar">
          <button className="square" disabled={total < 2} aria-label="上一项" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {position + 1} / {total}
          </span>
          <button className="square" disabled={total < 2} aria-label="下一项" onClick={() => move(1)}>
            <ChevronRight />
          </button>
          <button
            className="square save"
            aria-pressed={saved}
            aria-label={saved ? "取消收藏" : "收藏此项"}
            onClick={favorite}
          >
            <Heart fill={saved ? "currentColor" : "none"} />
          </button>
          <button className="square" aria-label="关闭详情" onClick={dismiss}>
            <X />
          </button>
        </div>
        <div className="dialog-grid" key={item.id}>
          <Viewer item={item} audio={audio} />
          <Information item={item} />
        </div>
        {message && (
          <div className="toast" role="alert">
            {message}
          </div>
        )}
      </div>
    </dialog>
  );
}

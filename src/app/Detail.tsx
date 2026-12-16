"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Heart,
  Palette,
  PanelsTopLeft,
  Pause,
  Play,
  X,
} from "lucide-react";
import {
  description,
  fileFormat,
  fileSize,
  formatTime,
  isMedia,
  isStyle,
  mediaPath,
  origin,
  ratio,
  sources,
  type Item,
} from "../library/items";
import { Preview, type AudioPlayer } from "./Preview";
import { promptFor } from "../library/instructions";
import { framePath, frames, motionStyles, type StyleExample } from "../library/styles";

type Props = {
  item: Item;
  headline: string;
  position: number;
  total: number;
  saved: boolean;
  message: string;
  audio: AudioPlayer;
  favorite: () => void;
  move: (by: number) => void;
  related: (id: string) => void;
  close: () => void;
};

const promptTitles: Partial<Record<Item["group"], string>> = {
  前端风格: "风格提示词",
  前端动效: "交互动效提示词",
  动态图形: "动效复刻提示词",
  镜头与变速: "运镜与变速提示词",
  转场与剪辑: "剪辑提示词",
  背景: "背景复刻提示词",
};

function Instruction({ value, title = "提示词" }: { value: string; title?: string }) {
  const text = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready");
  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("ready"), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      if (text.current) window.getSelection()?.selectAllChildren(text.current);
      setState("manual");
    }
  }
  return (
    <section className="instruction" aria-labelledby="instruction-title">
      <div className="instruction-bar">
        <h3 id="instruction-title">{title}</h3>
        <button onClick={copy} aria-label="复制提示词">
          {state === "copied" ? <Check /> : <Copy />}
          <span aria-live="polite">
            {state === "copied" ? "已复制" : state === "manual" ? "请手动复制" : "复制提示词"}
          </span>
        </button>
      </div>
      <p ref={text}>{value}</p>
    </section>
  );
}

function Information({ item, related, frame, example, preview }: Pick<Props, "item" | "related"> & {
  frame: (typeof frames)[number];
  example?: StyleExample;
  preview?: string;
}) {
  const source = origin(item);
  const sample = frame.key === "sample";
  const pair = isStyle(item)
    ? example?.related ?? (sample ? item.examples.find((e) => e.related)?.related : undefined)
    : motionStyles.get(item.id)?.styleId;
  const file = isMedia(item) ? item : null;
  const ext = fileFormat(item);
  const facts = file
    ? [
        ext,
        file.width && file.width + " × " + file.height,
        file.fps && file.fps + " fps",
        file.loop && "可循环",
        file.hasAudio && "带声音",
        file.media_kind === "image" && "透明背景",
        file.media_kind === "audio" && "48 kHz · 24 bit",
        file.duration && formatTime(file.duration),
        file.bpm && file.bpm + " BPM",
        fileSize(file.bytes),
      ].filter(Boolean)
    : [];
  return (
    <section className="information">
      <span className="eyebrow">
        {item.group} · {isStyle(item) ? item.english : file ? "素材文件" : "手法参考"}
      </span>
      <h2 id="asset-title">{item.name}</h2>
      {!isStyle(item) && (
        <div className="asset-id">
          {!isMedia(item) && item.english + " · "}
          {item.id}
        </div>
      )}
      <p>{description(item)}</p>
      {isStyle(item) && (
        <ul className="palette" aria-label="风格色板">
          {(sample || !example ? item.colors : example.colors).map((color) => (
            <li key={color}>
              <i style={{ backgroundColor: color }} />
              {color}
            </li>
          ))}
        </ul>
      )}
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
      <div className="actions">
        {isStyle(item) && (
          <a className="primary" href={preview} download={(sample ? item.id : example?.id) + "-" + frame.key + ".svg"}>
            <Download />
            下载{frame.label} SVG
          </a>
        )}
        {file && (
          <a className="primary" download href={mediaPath(file.file)}>
            <Download />
            下载 {ext}
          </a>
        )}
        {pair && (
          <button className="secondary" onClick={() => related(pair)}>
            {isStyle(item) ? <PanelsTopLeft /> : <Palette />}
            {isStyle(item) ? "查看动效" : "查看风格"}
          </button>
        )}
        <div className="credits">
          {source ? (
            <>
              <a href={source.origin} target="_blank" rel="noreferrer">
                {sources[item.source]}
                <ArrowUpRight />
              </a>
              <a href={mediaPath(source.notice)} download={item.source + "-LICENSE.txt"}>
                <Download />
                {source.license} 许可
              </a>
            </>
          ) : (
            <a href="/library/NOTICE.md" target="_blank" rel="noreferrer">
              Nibpop 原创 · 使用说明 <ArrowUpRight />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function Viewer({ item, audio }: Pick<Props, "item" | "audio">) {
  const [play, setPlay] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const video = isMedia(item) && item.media_kind === "video";
  return (
    <div
      className="viewer"
      data-portrait={video && ratio(item) < 1}
      style={{
        "--ratio": ratio(item),
        "--poster": video ? `url("/previews/${item.id}.jpg")` : undefined,
      } as CSSProperties}
    >
      <div className="stage">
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
  headline,
  position,
  total,
  saved,
  audio,
  favorite,
  related,
  move,
  close,
  message,
}: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  // 翻到其他风格时保留所选画面，便于对照相同的竖屏选题。
  const [frame, setFrame] = useState<(typeof frames)[number]>(frames[0]);
  const [exampleId, setExampleId] = useState<string>();
  const example = isStyle(item)
    ? item.examples.find((candidate) => candidate.id === exampleId) ?? item.examples[0]
    : undefined;
  const preview = isStyle(item) ? framePath(item, frame, example, headline) : undefined;
  function follow(id: string) {
    const motion = motionStyles.get(item.id);
    if (motion) setExampleId(motion.exampleId);
    related(id);
  }
  const instruction = promptFor(item.id);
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
          {isStyle(item) ? (
            <div className="viewer style-viewer">
              <img key={frame.key} src={preview} alt={item.name + " · " + frame.label} />
              <div className="frames" role="group" aria-label="选择画面">
                {frames.map((choice) => (
                  <button key={choice.key} aria-pressed={frame === choice} onClick={() => setFrame(choice)}>
                    <img src={framePath(item, choice, example, headline)} alt="" data-vertical={choice.key === "portrait"} />
                    {choice.label}
                  </button>
                ))}
              </div>
              {item.examples.length > 1 && (
                <div className="style-examples" role="group" aria-label="应用案例">
                  {item.examples.map((choice) => (
                    <button
                      key={choice.id}
                      aria-pressed={example === choice && frame.key !== "sample"}
                      onClick={() => {
                        setExampleId(choice.id);
                        if (frame.key === "sample") setFrame(frames[1]);
                      }}
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : <Viewer item={item} audio={audio} />}
          <div className="details">
            <Information item={item} related={follow} frame={frame} example={example} preview={preview} />
            {instruction && <Instruction value={instruction} title={promptTitles[item.group]} />}
          </div>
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

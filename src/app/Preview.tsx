"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { isMedia, isStyle, mediaPath, mpNumber, waveform, type Item, type Media } from "../library/items";
import { framePath, frames } from "../library/styles";
import { paint } from "../library/graphics";

let sheet: HTMLImageElement;
// 选在动作最清楚的一帧展示，转场封面要能同时看到前后两个镜头。
const keyframes: Record<number, number> = {
  8: 0.04,
  17: 0.247,
  18: 0.277,
  19: 0.263,
  20: 0.251,
  21: 0.237,
  43: 0.223,
  44: 0.29,
  137: 0.26,
  138: 0.27,
  139: 0.278,
  140: 0.29,
  141: 0.234,
  142: 0.244,
  186: 0.267,
  188: 0.29,
};
function Motion({ id, play, detail }: { id: string; play: boolean; detail: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const backdrop = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const number = mpNumber(id);
  const offset = keyframes[number] ?? 0.36;
  const position = useRef<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: "90px",
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = ref.current!;
    if (!visible) {
      canvas.width = 1;
      canvas.height = 1;
      return;
    }
    if (!sheet) {
      sheet = new Image();
      sheet.src = "/previews/scene-stills.webp";
    }
    const c = canvas.getContext("2d")!;
    let frame = 0;
    const start = performance.now();
    const from = detail && position.current !== null ? position.current : play ? 0 : offset;
    const render = (now: number) => {
      if (!sheet.naturalWidth || !canvas.width) return;
      const k = canvas.width / 800;
      const t = play ? (from + (now - start) / (number === 8 ? 5100 : 3600)) % 1 : from;
      position.current = t;
      c.save();
      c.scale(k, k);
      paint(c, sheet, number, Math.max(0, t), canvas.height / k);
      c.restore();
    };
    let previous = 0;
    const tick = (now: number) => {
      if (now - previous >= 30) {
        render(now);
        previous = now;
      }
      frame = requestAnimationFrame(tick);
    };
    function resize() {
      const density = Math.min(2, devicePixelRatio, 1440 / Math.max(1, canvas.clientWidth));
      canvas.width = Math.round(canvas.clientWidth * density);
      canvas.height = Math.round(canvas.clientHeight * density);
      render(performance.now());
      // 详情背景只绘制一次静态缩略图，避免转场时两侧跟着闪动。
      const still = backdrop.current;
      if (still && sheet.naturalWidth && !still.width) {
        still.width = 64;
        still.height = 64;
        const ctx = still.getContext("2d")!;
        ctx.scale(64 / 800, 64 / 450);
        paint(ctx, sheet, number, offset, 450);
      }
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    sheet.addEventListener("load", resize);
    resize();
    if (play) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sheet.removeEventListener("load", resize);
    };
  }, [visible, play, number, detail, offset]);

  const poster = [3, 8, 27].includes(number)
    ? `url(/previews/mp-${number}.webp) center/cover`
    : undefined;
  return (
    <>
      {detail && <canvas ref={backdrop} className="motion-backdrop" width={0} height={0} aria-hidden="true" />}
      <canvas ref={ref} aria-hidden="true" style={{ background: poster }} />
    </>
  );
}

function Clip({ item, play, detail }: { item: Media; play: boolean; detail: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    if (detail) return;
    if (play) void video.play().catch(() => {});
    else if (!video.paused) {
      video.pause();
      // 回到封面，循环视频的第一帧可能尚未出现主体。
      video.load();
    }
  }, [play, detail]);
  return (
    <video
      ref={ref}
      src={mediaPath(item.file)}
      poster={`/previews/${item.id}.jpg`}
      playsInline
      muted={!detail || !item.hasAudio}
      loop={detail ? item.loop : true}
      controls={detail}
      autoPlay={detail && play}
      preload={detail ? "metadata" : "none"}
      aria-label={item.name}
    />
  );
}

export type AudioPlayer = {
  activeId: string | null;
  playing: boolean;
  progress: number;
  toggle: (item: Media) => void;
  seek: (item: Media, part: number) => void;
};

function Sound({ item, player }: { item: Media; player: AudioPlayer }) {
  const isActive = player.activeId === item.id;
  const running = isActive && player.playing;
  const progress = isActive ? player.progress : 0;
  const music = !!item.bpm;
  const scheme = music ? item.id : item.name.charCodeAt(0) % 5;
  const bars = waveform(item.id).map(
    (value, i) => `M${i * 4 + 2} ${50 - Math.max(value, 4) * 0.47}v${Math.max(value, 4) * 0.94}`,
  );
  return (
    <div className={`sound sound-${scheme} ${music ? "record" : "effect"}`} data-playing={running}>
      {music && (
        <div className="album" aria-hidden="true">
          <div className="vinyl">
            <i />
          </div>
          <div className="sleeve">
            <span>{item.name}</span>
          </div>
        </div>
      )}
      <div className="transport">
        <button
          className="playback"
          aria-label={`${running ? "暂停" : "试听"}${item.name}`}
          onClick={() => player.toggle(item)}
        >
          {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        <div className="wave">
          <svg viewBox="0 0 384 100" preserveAspectRatio="none" aria-hidden="true">
            <g strokeWidth="2.35" strokeLinecap="round">
              <path stroke="currentColor" d={bars.join("")} />
              {progress > 0 && (
                <path
                  stroke="var(--wave-played)"
                  d={bars.slice(0, Math.ceil(progress * bars.length)).join("")}
                />
              )}
            </g>
          </svg>
          <input
            aria-label={item.name + " 播放进度"}
            type="range"
            min="0"
            max="1000"
            step="1"
            value={Math.round(progress * 1000)}
            onChange={(e) => player.seek(item, +e.currentTarget.value / 1000)}
          />
        </div>
      </div>
    </div>
  );
}

type Props = {
  item: Item;
  headline?: string;
  animate: boolean;
  audio: AudioPlayer;
  detail?: boolean;
};

export function Preview({ item, animate, audio, detail = false, headline }: Props) {
  if (isStyle(item)) {
    return <img className="style-cover" src={framePath(item, frames[0], undefined, headline)} alt={item.name + "预览"} loading="lazy" />;
  }
  if (!isMedia(item)) return <Motion id={item.id} play={animate} detail={detail} />;
  if (item.media_kind === "video") return <Clip item={item} play={animate} detail={detail} />;
  if (item.media_kind === "audio") return <Sound item={item} player={audio} />;
  return (
    <div className="graphic" style={{ "--tint": item.name.charCodeAt(0) % 4 } as CSSProperties}>
      <img src={mediaPath(item.file)} alt={item.name} loading={detail ? "eager" : "lazy"} />
    </div>
  );
}

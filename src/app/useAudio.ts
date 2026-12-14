import { useCallback, useEffect, useRef, useState } from "react";
import { mediaPath, type Media } from "../library/items";

export function useAudio() {
  const element = useRef<HTMLAudioElement | null>(null);
  const [activeId, setActive] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const stop = useCallback(() => {
    const current = element.current;
    if (!current) return;
    element.current = null;
    current.pause();
    current.removeAttribute("src");
    current.load();
    setActive(null);
    setProgress(0);
    setPlaying(false);
  }, []);
  useEffect(() => stop, [stop]);

  const load = useCallback(
    (item: Media) => {
      if (element.current?.dataset.id === item.id) return element.current;
      stop();
      setError("");
      setActive(item.id);
      const audio = new Audio(mediaPath(item.file));
      audio.dataset.id = item.id;
      element.current = audio;
      audio.onplay = () => {
        if (element.current === audio) setPlaying(true);
      };
      audio.onpause = () => {
        if (element.current === audio) setPlaying(false);
      };
      audio.ontimeupdate = () => {
        if (element.current === audio && audio.duration) setProgress(audio.currentTime / audio.duration);
      };
      audio.onended = () => {
        if (element.current === audio) setProgress(0);
      };
      return audio;
    },
    [stop],
  );
  const play = useCallback(
    (audio: HTMLAudioElement) => {
      void audio.play().catch((reason) => {
        if (audio === element.current && reason.name !== "AbortError") {
          setError("试听失败，请重新播放");
          stop();
        }
      });
    },
    [stop],
  );
  const toggle = useCallback(
    (item: Media) => {
      const audio = load(item);
      if (audio.paused) play(audio);
      else audio.pause();
    },
    [load, play],
  );
  const seek = useCallback(
    (item: Media, part: number) => {
      const audio = load(item);
      audio.currentTime = part * (audio.duration || item.duration || 0);
      if (audio.paused) play(audio);
    },
    [load, play],
  );
  return { player: { activeId, playing, progress, toggle, seek }, stop, error };
}

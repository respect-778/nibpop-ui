"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import * as Select from "@radix-ui/react-select";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
import {
  ArrowDownWideNarrow,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Moon,
  Search,
  SearchX,
  Shuffle,
  SlidersHorizontal,
  Sun,
  Type,
  X,
} from "lucide-react";
import { byId, fileFormat, groups, recommended, replacements, searchIndex, sources, type Item } from "../library/items";
import Detail from "./Detail";
import { promptFor } from "../library/instructions";
import Gallery, { icons } from "./Gallery";
import { useAudio } from "./useAudio";

type Category = "全部" | (typeof groups)[number];

function categoryCount(items: Item[], name: Category) {
  return name === "全部" ? items.length : items.filter((item) => item.group === name).length;
}

// 用未筛选的数量预留位数，切换收藏或搜索时保持每个分类的宽度。
const categories = (["全部", ...groups] as const).map((name) => ({
  name,
  countWidth: `${String(categoryCount(recommended, name)).length}ch`,
}));
const formats = ["全部格式", "MP4", "WAV", "PNG", "SVG", "手法参考", "有提示词"];
const sourceOptions = ["全部来源", ...Object.keys(sources)];
const compactSources: Record<string, string> = { "motion-prompt": "手法参考" };
const orders = ["推荐排序", "按名称排序", "按编号排序"];
const headlineLimit = 14;
const smallScreen = "(max-width:640px)";
function watchWidth(notify: () => void) {
  const media = matchMedia(smallScreen);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function Filter({
  label,
  options,
  value,
  change,
  shortLabel,
  align = "start",
  children,
}: {
  label: string;
  options: string[];
  value: string;
  change: (value: string) => void;
  shortLabel?: string;
  align?: "start" | "end";
  children?: ReactNode;
}) {
  const title = (key: string) => sources[key as keyof typeof sources] ?? key;
  return (
    <Select.Root value={value} onValueChange={change}>
      <Select.Trigger className="filter" data-applied={value !== options[0]} aria-label={label}>
        {children}
        <Select.Value>{shortLabel ?? title(value)}</Select.Value>
        <Select.Icon asChild>
          <ChevronDown className="chevron" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="filter-menu"
          position="popper"
          align={align}
          alignOffset={-8}
          sideOffset={6}
          collisionPadding={12}
          aria-label={label}
        >
          <Select.Viewport>
            {options.map((option) => (
              <Select.Item className="filter-option" key={option} value={option}>
                <Select.ItemText>{title(option)}</Select.ItemText>
                <Select.ItemIndicator asChild>
                  <Check />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

function Theme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      setDark(
        document.documentElement.dataset.theme
          ? document.documentElement.dataset.theme === "dark"
          : media.matches,
      );
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  const title = dark ? "切换到浅色模式" : "切换到深色模式";
  return (
    <button
      className="square theme"
      title={title}
      aria-label={title}
      onClick={() => {
        const theme = dark ? "light" : "dark";
        setDark(!dark);
        document.documentElement.dataset.theme = theme;
        try {
          localStorage.setItem("nibpop-theme", theme);
        } catch {}
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
}

function Top() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const scroll = () => setVisible(window.scrollY > window.innerHeight);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    visible && (
      <button
        className="back-top"
        aria-label="回到顶部"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          })
        }
      >
        <ArrowUp />
      </button>
    )
  );
}

export default function Home() {
  const [category, setCategory] = useState<Category>("全部");
  const [query, setQuery] = useState("");
  const [headline, setHeadline] = useState("");
  const previewText = useDeferredValue(category === "前端风格" ? headline : "");
  const [fileType, setType] = useState(formats[0]);
  const [source, setSource] = useState(sourceOptions[0]);
  const [order, setOrder] = useState(orders[0]);
  const [saved, setSaved] = useState(new Set<string>());
  const [onlySaved, setOnlySaved] = useState(false);
  const [localError, setLocalError] = useState("");
  const [detail, setDetail] = useState<{ list: Item[]; index: number; related?: Item } | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const mobile = useSyncExternalStore(
    watchWidth,
    () => matchMedia(smallScreen).matches,
    () => false,
  );
  const { player, stop, error } = useAudio();

  useEffect(() => {
    const row = tabs.current!;
    const observer = new ResizeObserver(() => {
      const last = row.lastElementChild as HTMLElement;
      setOverflowing(last.offsetLeft + last.offsetWidth > row.parentElement!.clientWidth);
      setAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 2);
    });
    observer.observe(row);
    for (const tab of row.children) observer.observe(tab);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (category === "全部") return;
    const row = tabs.current;
    const active = row?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (row && active && row.scrollWidth > row.clientWidth) {
      const left = active.offsetLeft - row.scrollLeft;
      if (left >= 0 && left + active.offsetWidth <= row.clientWidth - 26) return;
      row.scrollLeft = active.offsetLeft + active.offsetWidth / 2 - row.clientWidth / 2;
    }
  }, [category, mobile]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const group = groups.find((name) => name === params.get("group"));
    if (group) setCategory(group);
    setQuery(params.get("q") ?? "");
    try {
      const ids: unknown = JSON.parse(localStorage.getItem("nibpop-saved") || "[]");
      if (Array.isArray(ids)) {
        setSaved(new Set(ids.map((id) => replacements.get(id) ?? id).filter((id) => byId.has(id))));
      }
    } catch {}
  }, []);
  const favorite = useCallback(
    (item: Item) => {
      const updated = new Set(saved);
      if (updated.has(item.id)) updated.delete(item.id);
      else updated.add(item.id);
      setSaved(updated);
      try {
        localStorage.setItem("nibpop-saved", JSON.stringify([...updated]));
        setLocalError("");
      } catch {
        setLocalError("浏览器存储不可用，收藏仅在本次浏览期间有效");
      }
    },
    [saved],
  );
  useEffect(() => {
    if (!localError) return;
    const timer = setTimeout(() => setLocalError(""), 4500);
    return () => clearTimeout(timer);
  }, [localError]);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !e.altKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        !document.querySelector("dialog[open]") &&
        !(e.target as HTMLElement).matches("input,select,textarea")
      ) {
        e.preventDefault();
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  const matches = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/);
    return recommended.filter(
      (item) =>
        (!onlySaved || saved.has(item.id)) &&
        (fileType === "有提示词"
          ? !!promptFor(item.id)
          : fileType === formats[0] || (fileFormat(item) ?? "手法参考") === fileType) &&
        (source === sourceOptions[0] || source === item.source) &&
        words.every((word) => searchIndex.get(item.id)!.includes(word)),
    );
  }, [fileType, query, source, onlySaved, saved]);

  const results = useMemo(() => {
    const list = matches.filter((item) => category === "全部" || category === item.group);
    if (order !== orders[0]) {
      const key = order === orders[1] ? "name" : "id";
      const collator = new Intl.Collator("zh-CN", { numeric: true });
      list.sort((a, b) => collator.compare(a[key], b[key]));
    }
    return list;
  }, [matches, category, order]);

  useEffect(() => {
    if (!detail && player.activeId && !results.some((item) => item.id === player.activeId)) stop();
  }, [results, detail, player.activeId, stop]);
  function reset(favoritesOnly = false) {
    setCategory("全部");
    setQuery("");
    setType(formats[0]);
    setSource(sourceOptions[0]);
    setOnlySaved(favoritesOnly);
    tabs.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }
  const show = useCallback(
    (item: Item) => {
      if (player.activeId !== item.id) stop();
      setDetail({ list: results, index: results.indexOf(item) });
    },
    [results, stop, player.activeId],
  );
  const current = detail?.related ?? detail?.list[detail.index];
  const filtered = query !== "" || fileType !== formats[0] || source !== sourceOptions[0];
  const noFavorites = onlySaved && saved.size === 0;
  return (
    <>
      <header>
        <div className="shell bar">
          <a
            href="/"
            className="brand"
            aria-label="Nibpop 首页"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey) return;
              e.preventDefault();
              reset();
              setOrder(orders[0]);
            }}
          >
            <img className="light-logo" src="/brand/nibpop-logo-light.png" alt="Nibpop" />
            <img className="dark-logo" src="/brand/nibpop-logo-dark.png" alt="Nibpop" />
          </a>
          <div className="search">
            <Search />
            <input
              ref={search}
              type="search"
              aria-label="搜索素材"
              placeholder="搜索素材"
              value={query}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setQuery("");
                  search.current?.blur();
                }
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                window.scrollTo(0, 0);
                tabs.current
                  ?.querySelector("[aria-pressed=true]")
                  ?.scrollIntoView({ inline: "nearest", block: "nearest" });
              }}
            />
            {query ? (
              <button
                aria-label="清空搜索"
                onClick={() => {
                  setQuery("");
                  search.current?.focus();
                }}
              >
                <X />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <button
            className="favorites"
            aria-label="我的收藏"
            aria-pressed={onlySaved}
            onClick={() => reset(!onlySaved)}
          >
            <Heart fill={onlySaved ? "currentColor" : "none"} />
            <span>收藏{saved.size > 0 && " " + saved.size}</span>
          </button>
          <a
            className="github"
            href="https://github.com/respect-778/nibpop-ui"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Nibpop GitHub 项目仓库（新标签页）"
            title="GitHub · Nibpop"
          >
            <GitHubLogoIcon aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <Theme />
          <button
            className="random"
            aria-label="随机看看"
            title="随机看看"
            disabled={!results.length}
            onClick={() => show(results[Math.floor(Math.random() * results.length)])}
          >
            <Shuffle />
            <span>随机看看</span>
          </button>
        </div>
      </header>
      <main className="shell">
        <h1 className="sr">{onlySaved ? "我的收藏" : "Nibpop 素材库"}</h1>
        <div className="category-line" data-overflow={overflowing}>
          <div
            className="categories"
            ref={tabs}
            role="group"
            aria-label="素材分类"
            onScroll={(e) => {
              const el = e.currentTarget;
              setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
            }}
          >
            {categories.map(({ name, countWidth }) => {
              const Icon = name === "全部" ? null : icons[name];
              return (
                <button
                  key={name}
                  aria-pressed={category === name}
                  onClick={(e) => {
                    setCategory(name);
                    e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                  }}
                >
                  {Icon && <Icon />}
                  {name}
                  <span className="category-count" style={{ width: countWidth }}>
                    {categoryCount(matches, name)}
                  </span>
                </button>
              );
            })}
          </div>
          <button
            className="more"
            aria-label={atEnd ? "返回首个分类" : "查看更多分类"}
            onClick={() => {
              const row = tabs.current!;
              row.scrollTo({
                left: atEnd ? 0 : row.scrollLeft + row.clientWidth * 0.76,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
              });
            }}
          >
            {atEnd ? <ChevronLeft /> : <ChevronRight />}
          </button>
        </div>
        <div className="filters">
          <Filter label="按格式筛选" value={fileType} options={formats} change={setType}>
            <SlidersHorizontal />
          </Filter>
          <Filter
            label="按来源筛选"
            value={source}
            shortLabel={mobile ? compactSources[source] : undefined}
            options={sourceOptions}
            change={setSource}
          />
          {filtered && (
            <button className="clear" onClick={() => reset(onlySaved)} aria-label="重置筛选">
              <X />
              <span>重置</span>
            </button>
          )}
          {category === "前端风格" && (
            <div className="style-input">
              <Type aria-hidden="true" />
              <input
                aria-label="试写标题"
                placeholder="输入自己的标题，预览风格"
                maxLength={headlineLimit}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
              {headline.length >= headlineLimit - 2 && <small>{headline.length}/{headlineLimit}</small>}
              {headline && (
                <button aria-label="清空试写" onClick={() => setHeadline("")}>
                  <X />
                </button>
              )}
            </div>
          )}
          <Filter label="排序" value={order} options={orders} change={setOrder} align="end">
            <ArrowDownWideNarrow />
          </Filter>
        </div>
        <div className="sr" role="status">
          共 {results.length} 项
        </div>
        {results.length > 0 ? (
          <Gallery
            items={results}
            headline={previewText}
            saved={saved}
            show={show}
            favorite={favorite}
            suspended={!!detail}
            audio={player}
          />
        ) : (
          <div className="empty">
            {noFavorites ? <Heart /> : <SearchX />}
            <h2>{noFavorites ? "还没有收藏" : "没有找到匹配的素材"}</h2>
            <button className="secondary" onClick={() => reset()}>
              {onlySaved ? "浏览全部素材" : "清空筛选"}
            </button>
          </div>
        )}
        <Top />
      </main>
      {!detail && (error || localError) && (
        <div className="toast" role="alert">
          {error || localError}
        </div>
      )}
      {detail && current && (
        <Detail
          item={current}
          headline={previewText}
          saved={saved.has(current.id)}
          audio={player}
          position={detail.index}
          total={detail.list.length}
          favorite={() => favorite(current)}
          message={error || localError}
          related={(id) => {
            stop();
            setDetail({ ...detail, related: detail.list[detail.index].id === id ? undefined : byId.get(id) });
          }}
          close={() => {
            stop();
            setDetail(null);
          }}
          move={(by) => {
            if (detail.list.length < 2) return;
            stop();
            setDetail({ list: detail.list, index: (detail.index + detail.list.length + by) % detail.list.length });
          }}
        />
      )}
    </>
  );
}

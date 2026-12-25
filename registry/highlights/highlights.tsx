"use client";

/*
  Highlights: a gallery that plays itself. Big cards glide past, and the dots are the timer: the current one is a bar
  that fills up. Swipe, press a dot or pause at any time. Self-contained: React only.
  The idea comes from the highlights gallery on Apple's product pages. This is an independent version of it.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Highlight = {
  id: string;
  /** Name for screen readers. */
  label: string;
  /** What the card shows. As a function it learns whether it is the current card. */
  content: ReactNode | ((active: boolean) => ReactNode);
  /** How long it stays. */
  seconds?: number;
};

export type HighlightsProps = {
  items: Highlight[];
  /** Starts by itself once it is in view. */
  autoPlay?: boolean;
  /** Time for each card that has none of its own. */
  seconds?: number;
  height?: string;
  /** Widest a card gets. */
  cardWidth?: number;
  gap?: number;
  radius?: number;
  label?: string;
  ink?: string;
  /** Background of cards and controls. */
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.hil{position:relative;color:var(--hil-i)}
.hil-row{display:flex;gap:var(--hil-g);overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain;padding:0 var(--hil-side);margin:0;list-style:none;--hil-side:max(20px,calc((100% - var(--hil-w))/2))}
.hil-row::-webkit-scrollbar{display:none}
.hil-row[data-glide]{scroll-snap-type:none}
.hil-row:focus{outline:none}
.hil-row:focus-visible .hil-card[data-on]::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 3px var(--hil-i),inset 0 0 0 6px var(--hil-p);pointer-events:none}
.hil-card{flex:none;width:min(var(--hil-w),100%);height:var(--hil-h);box-sizing:border-box;scroll-snap-align:center;border-radius:var(--hil-r);overflow:hidden;position:relative;background:var(--hil-p)}
.hil-card:not([data-on]){cursor:pointer}
.hil-bar{position:sticky;bottom:24px;z-index:1;display:flex;justify-content:center;gap:12px;margin-top:24px;pointer-events:none}
.hil-dots,.hil-play{height:56px;border-radius:28px;background:color-mix(in srgb,var(--hil-p) 78%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);pointer-events:auto}
.hil-dots{display:flex;align-items:center;box-sizing:border-box;overflow:hidden;width:0;opacity:0;margin-right:-12px;transition:width .7s cubic-bezier(.3,.95,.2,1),margin .7s cubic-bezier(.3,.95,.2,1),opacity .2s}
.hil-bar[data-in] .hil-dots{width:var(--hil-dots);opacity:1;margin-right:0}
.hil-dots button{all:unset;flex:none;display:grid;place-items:center;height:56px;width:24px;cursor:pointer;transition:width .5s cubic-bezier(.3,.95,.2,1);-webkit-tap-highlight-color:transparent}
.hil-dots button:first-child{margin-left:18px}
.hil-dots button[aria-current]{width:64px}
.hil-dots i{display:block;position:relative;overflow:hidden;width:8px;height:8px;border-radius:4px;background:color-mix(in srgb,var(--hil-i) 42%,transparent);transition:width .5s cubic-bezier(.3,.95,.2,1),background-color .2s}
.hil-dots button:hover i{background:color-mix(in srgb,var(--hil-i) 62%,transparent)}
.hil-dots button[aria-current] i{width:48px;background:color-mix(in srgb,var(--hil-i) 24%,transparent)}
.hil-dots b{position:absolute;inset:0;border-radius:4px;background:var(--hil-i);transform:translateX(-101%)}
.hil-dots button:focus-visible i{outline:3px solid var(--hil-i);outline-offset:4px}
.hil-play{all:unset;box-sizing:border-box;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;cursor:pointer;pointer-events:auto;background:color-mix(in srgb,var(--hil-p) 78%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);transition:scale .3s cubic-bezier(.3,1.3,.5,1);-webkit-tap-highlight-color:transparent}
.hil-play:active{scale:.92}
.hil-play:focus-visible{outline:3px solid var(--hil-i);outline-offset:3px}
@media(prefers-reduced-motion:reduce){.hil *{transition-duration:.01s!important}}
`;
const glide = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function Highlights({ items, autoPlay = true, seconds = 5, height = "min(680px, 78svh)", cardWidth = 1190, gap = 20, radius = 28, label = "Highlights", ink = "#0c0c0e", paper = "#ededf0", className, style }: HighlightsProps) {
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [done, setDone] = useState(false);
  const [shown, setShown] = useState(false);
  const seen = useRef(false);
  const time = useRef(0);
  const trip = useRef(0);
  const target = useRef<number | null>(null);
  const n = items.length;

  const stop = useCallback(() => {
    cancelAnimationFrame(trip.current);
    trip.current = 0;
    target.current = null;
    row.current?.removeAttribute("data-glide");
  }, []);

  const go = useCallback(
    (to: number) => {
      const el = row.current!;
      const card = el.children[to] as HTMLElement | undefined;
      if (!card) return;
      stop();
      time.current = 0;
      setDone(false);
      setAt(to);
      const from = el.scrollLeft;
      const end = Math.min(el.scrollWidth - el.clientWidth, card.offsetLeft - el.offsetLeft - (el.clientWidth - card.offsetWidth) / 2);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(end - from) < 1) {
        el.scrollTo({ left: end, behavior: "instant" });
        return;
      }
      target.current = to;
      el.dataset.glide = "";
      const long = Math.min(1400, 850 + Math.abs(end - from) * 0.12);
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const t = Math.min(1, (now - start) / long);
        el.scrollTo({ left: from + (end - from) * glide(t), behavior: "instant" });
        if (t < 1) trip.current = requestAnimationFrame(tick);
        else stop();
      };
      trip.current = requestAnimationFrame(tick);
    },
    [stop],
  );

  // In view: the controls unfold and it starts. Out of view: it waits.
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        const on = e!.intersectionRatio > 0.45;
        setVisible(on);
        if (!on || seen.current) return;
        seen.current = true;
        setShown(true);
        if (autoPlay && !quiet) setPlaying(true);
      },
      { threshold: [0, 0.45, 0.5] },
    );
    io.observe(row.current!);
    return () => io.disconnect();
  }, [autoPlay]);

  // The clock. It waits while a card is on its way, and while a finger holds the row.
  const held = useRef(false);
  useEffect(() => {
    let frame = 0;
    let last = 0;
    const fill = root.current!.querySelectorAll<HTMLElement>(".hil-dots b")[at]!;
    const long = (items[at]?.seconds ?? seconds) * 1000;
    const paint = () => (fill.style.transform = `translateX(${(Math.min(1, time.current / long) * 101 - 101).toFixed(2)}%)`);
    if (done) time.current = long;
    paint();
    if (!playing || !visible || done) return;
    const tick = (now: number) => {
      if (last && target.current === null && !held.current) time.current += Math.min(100, now - last);
      last = now;
      paint();
      if (time.current >= long) {
        if (at < n - 1) go(at + 1);
        else {
          setDone(true);
          setPlaying(false);
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      fill.style.transform = "";
    };
  }, [at, playing, visible, done, items, seconds, n, go]);

  // A swipe chooses the card nearest to the middle.
  const scrolled = () => {
    if (target.current !== null) return;
    const el = row.current!;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let far = Infinity;
    [...el.children].forEach((c, i) => {
      const card = c as HTMLElement;
      const d = Math.abs(card.offsetLeft - el.offsetLeft + card.offsetWidth / 2 - mid);
      if (d < far) [best, far] = [i, d];
    });
    if (best !== at) {
      time.current = 0;
      setDone(false);
      setAt(best);
    }
  };
  useEffect(() => stop, [stop]);

  const press = () => {
    if (done) {
      go(0);
      setPlaying(true);
    } else setPlaying((p) => !p);
  };
  const vars = { "--hil-i": ink, "--hil-p": paper, "--hil-g": `${gap}px`, "--hil-w": `${cardWidth}px`, "--hil-h": height, "--hil-r": `${radius}px`, "--hil-dots": `${64 + (n - 1) * 24 + 36}px` } as CSSProperties;
  return (
    <section ref={root} aria-label={label} aria-roledescription="carousel" className={`hil ${className ?? ""}`} style={{ ...vars, ...style }}>
      <style href="aceternal-highlights" precedence="default">
        {CSS}
      </style>
      <ul
        ref={row}
        className="hil-row"
        tabIndex={0}
        aria-label={`${label}, ${n} cards`}
        onScroll={scrolled}
        onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && stop()}
        onPointerDown={() => {
          held.current = true;
          if (trip.current) stop();
        }}
        onPointerUp={() => (held.current = false)}
        onPointerCancel={() => (held.current = false)}
        onTouchEnd={() => (held.current = false)}
        onPointerLeave={() => (held.current = false)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
          e.preventDefault();
          go(Math.min(n - 1, Math.max(0, at + (e.key === "ArrowRight" ? 1 : -1))));
        }}
      >
        {items.map((it, i) => (
          <li key={it.id} className="hil-card" data-on={i === at ? "" : undefined} aria-label={`${it.label}, ${i + 1} of ${n}`} onClick={i === at ? undefined : () => go(i)}>
            {typeof it.content === "function" ? it.content(i === at) : it.content}
          </li>
        ))}
      </ul>
      <div className="hil-bar" data-in={shown ? "" : undefined}>
        <div className="hil-dots">
          {items.map((it, i) => (
            <button key={it.id} type="button" aria-label={it.label} aria-current={i === at ? "true" : undefined} onClick={() => go(i)}>
              <i>
                <b />
              </i>
            </button>
          ))}
        </div>
        <button type="button" className="hil-play" aria-label={done ? "Play again" : playing ? "Pause" : "Play"} onClick={press}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            {done ? <path d="M15.500 10a5.500 5.500 0 1 1-1.900-4.150M14.200 2.200v4.100h-4.100" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /> : playing ? <path d="M5 3.500h3.500v13H5zM11.500 3.500H15v13h-3.500z" /> : <path d="M6 3.200v13.600L17 10z" />}
          </svg>
        </button>
      </div>
    </section>
  );
}

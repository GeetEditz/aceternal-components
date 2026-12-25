"use client";

/**
 * Stories: full pictures one after another, from one person to the next on the sides of a turning cube. Hold to stop time.
 *
 * The idea comes from the stories on Instagram. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type Story = { id: string; name: string; avatar: ReactNode; slides: { id: string; content: ReactNode; /** For screen readers. */ alt: string; seconds?: number }[] };

export type StoriesProps = {
  stories: Story[];
  /** Index of the person it begins with. */
  start?: number;
  onEnd?: () => void;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.sty{box-sizing:border-box;width:100%;color:var(--sty-i);background:var(--sty-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.sty *{box-sizing:border-box}
.sty p,.sty ul,.sty ol{margin:0;padding:0;list-style:none}
:where(.sty) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.sty :focus-visible{outline:3px solid var(--sty-i);outline-offset:2px}
.sty-stage{position:relative;width:100%;max-width:348px;margin:0 auto;aspect-ratio:9/15.5;perspective:1100px;overflow:hidden;border-radius:26px;background:#000;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:pointer;outline-offset:3px!important}
.sty-face{position:absolute;inset:0;overflow:hidden;color:#fff;backface-visibility:hidden}
.sty-pic{position:absolute;inset:0}.sty-pic>*{display:block;width:100%;height:100%}
.sty-shade{position:absolute;inset:0;background:#000;pointer-events:none}
.sty-top{position:absolute;left:0;right:0;top:0;padding:12px 12px 34px;background:linear-gradient(rgb(0 0 0/.5),transparent);transition:opacity .2s}.sty-stage[data-hold] .sty-top{opacity:0}
.sty-bars{display:flex;gap:4px}.sty-bars i{flex:1;height:3px;border-radius:2px;background:rgb(255 255 255/.38);overflow:hidden}.sty-bars b{display:block;height:100%;border-radius:2px;background:#fff;transform:scaleX(0);transform-origin:0 0}
.sty-bars b[data-full]{transform:none}.sty-bars b[data-run]{animation:sty-run var(--s) linear both}@keyframes sty-run{from{transform:scaleX(0)}to{transform:none}}
.sty-who{display:flex;align-items:center;gap:10px;margin-top:8px;font-weight:600;font-size:16px}.sty-who>span{width:36px;height:36px;border-radius:50%;overflow:hidden;display:grid;place-items:center}
.sty-who button{margin:-2px -6px -2px auto;width:44px;height:44px;border:0;background:none;display:grid;place-items:center;cursor:pointer;border-radius:50%;outline-color:#fff!important;outline-offset:-4px!important}
.sty-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.sty,.sty *{transition:none!important;animation:none!important}}
`;

/** How wide the thing is now, in pixels. */
function useWidth(ref: RefObject<HTMLElement | null>, first = 860) {
  const [w, setW] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return w;
}

/** A number that can be put somewhere, or glide there and slow down on its own. */
function useGlide(first: number) {
  const at = useRef(first);
  const raf = useRef(0);
  const [p, setP] = useState(first);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const put = (v: number) => {
    cancelAnimationFrame(raf.current);
    at.current = v;
    setP(v);
  };
  const glide = (to: number, tau = 0.11) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put(to);
    cancelAnimationFrame(raf.current);
    const from = at.current;
    let start = 0;
    const tick = (n: number) => {
      start ||= n;
      const left = (from - to) * Math.exp((start - n) / 1000 / tau);
      if (Math.abs(left) < 0.0015) return put(to);
      at.current = to + left;
      setP(at.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return { p, at, put, glide };
}

export function Stories({ stories, start = 0, onEnd, label = "Stories", ink = "#111113", paper = "#ffffff", className, style }: StoriesProps) {
  const stage = useRef<HTMLDivElement>(null);
  const cube = useGlide(start);
  const [who, setWho] = useState(start);
  const [at, setAt] = useState<number[]>(() => stories.map(() => 0));
  const [stop, setStop] = useState(false);
  const [hold, setHold] = useState(false);
  const [seen, setSeen] = useState(false);
  const w = useWidth(stage, 348);
  const hand = useRef<{ x: number; t: number; far: boolean; p: number } | null>(null);
  const slow = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.4 });
    eye.observe(stage.current!);
    return () => { eye.disconnect(); clearTimeout(slow.current); };
  }, []);
  const slide = at[who] ?? 0;
  const person = stories[who]!;
  const goTo = (p: number) => {
    const to = Math.max(0, Math.min(stories.length - 1, p));
    if (to !== who) setAt((a) => a.map((s, i) => (i === to && s >= stories[to]!.slides.length - 1 ? 0 : s)));
    setWho(to);
    cube.glide(to, 0.13);
  };
  const next = () => {
    if (slide < person.slides.length - 1) setAt((a) => a.map((s, i) => (i === who ? s + 1 : s)));
    else if (who < stories.length - 1) goTo(who + 1);
    else { setStop(true); onEnd?.(); }
  };
  const back = () => {
    if (slide > 0) setAt((a) => a.map((s, i) => (i === who ? s - 1 : s)));
    else if (who > 0) goTo(who - 1);
  };
  const turning = Math.abs(cube.p - who) > 0.01;
  const still = stop || hold || !seen || turning;
  const up = (e: PointerEvent<HTMLDivElement>, gone = false) => {
    const h = hand.current;
    hand.current = null;
    clearTimeout(slow.current);
    setHold(false);
    if (!h) return;
    if (h.far) {
      const d = cube.at.current - who;
      const quick = Math.abs(e.clientX - h.x) / Math.max(1, e.timeStamp - h.t) > 0.45;
      return goTo(!gone && (Math.abs(d) > 0.35 || (quick && Math.abs(d) > 0.05)) ? who + Math.sign(d) : who);
    }
    if (gone || e.timeStamp - h.t > 280) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.32) back();
    else next();
  };
  return (
    <div className={`sty${className ? ` ${className}` : ""}`} style={{ "--sty-i": ink, "--sty-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-stories" precedence="default">{CSS}</style>
      <div
        ref={stage} className="sty-stage" role="group" aria-roledescription="carousel" aria-label={`${label}. Arrow keys to move, space to stop.`} tabIndex={0} data-hold={hold ? "" : undefined}
        onPointerDown={(e) => {
          if (e.button || (e.target as HTMLElement).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          hand.current = { x: e.clientX, t: e.timeStamp, far: false, p: cube.at.current };
          slow.current = setTimeout(() => setHold(true), 180);
        }}
        onPointerMove={(e) => {
          const h = hand.current;
          if (!h) return;
          if (!h.far && Math.abs(e.clientX - h.x) < 8) return;
          h.far = true;
          const p = h.p - (e.clientX - h.x) / w;
          const last = stories.length - 1;
          cube.put(p < 0 ? p / 3 : p > last ? last + (p - last) / 3 : Math.max(who - 1, Math.min(who + 1, p)));
        }}
        onPointerUp={up} onPointerCancel={(e) => up(e, true)}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "ArrowRight") next();
          else if (e.key === "ArrowLeft") back();
          else if (e.key === " ") setStop((s) => !s);
          else return;
          e.preventDefault();
        }}
      >
        {stories.map((s, k) => {
          const d = k - cube.p;
          if (Math.abs(d) >= 1) return null;
          const now = at[k] ?? 0;
          const pic = s.slides[now]!;
          return (
            <div key={s.id} className="sty-face" aria-hidden={k !== who} style={{ transform: `translateZ(${-w / 2}px) rotateY(${(d * 90).toFixed(2)}deg) translateZ(${w / 2}px)` }}>
              <div className="sty-pic" role="img" aria-label={pic.alt}>{pic.content}</div>
              <div className="sty-top">
                <div className="sty-bars">{s.slides.map((p, i) => <i key={p.id}><b key={i === now ? "on" : "off"} data-full={i < now ? "" : undefined} data-run={i === now && k === who ? "" : undefined} style={{ "--s": `${p.seconds ?? 4}s`, animationPlayState: still ? "paused" : "running" } as CSSProperties} onAnimationEnd={next} /></i>)}</div>
                <div className="sty-who"><span>{s.avatar}</span>{s.name}<button type="button" tabIndex={k === who ? 0 : -1} aria-label={stop ? "Go on" : "Stop"} onClick={() => setStop(!stop)}><svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden>{stop ? <path d="M6 3.500v15l12-7.500z" /> : <path d="M5 4h4v14H5zM13 4h4v14h-4z" />}</svg></button></div>
              </div>
              <span className="sty-shade" style={{ opacity: Math.abs(d) * 0.6 }} />
            </div>
          );
        })}
      </div>
      <span className="sty-sr" aria-live="polite">{stop ? `${person.name}, ${slide + 1} of ${person.slides.length}: ${person.slides[slide]!.alt}` : ""}</span>
    </div>
  );
}

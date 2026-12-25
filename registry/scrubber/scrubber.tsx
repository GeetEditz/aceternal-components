"use client";

/*
  Scrubber: the timeline of a video. Chapters swell under the pointer, a small picture shows what is there, and a
  curve shows what people replay. While dragging, pull up: the picture unrolls into a film strip for exact work.
  The idea comes from the player on YouTube. This is an independent version of it. Self-contained: React only.
*/

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type Chapter = { /** Second at which it starts. */ at: number; title: string };

export type ScrubberProps = {
  /** Length in seconds. */
  duration: number;
  /** Where the video is, in seconds. */
  value: number;
  /** Called while dragging too; `final` is true on release. */
  onChange: (seconds: number, final: boolean) => void;
  chapters?: Chapter[];
  /** How much is loaded, in seconds. */
  loaded?: number;
  /** How often each part is replayed: any amount of numbers from 0 to 1. */
  replayed?: number[];
  /** The picture at a moment. Drawn small, several at a time in the film strip. */
  preview?: (seconds: number) => ReactNode;
  /** Width and height of a preview. */
  frame?: [number, number];
  /** Seconds from one picture to the next in the film strip. */
  step?: number;
  label?: string;
  accent?: string;
  ink?: string;
  /** Behind the words above the bar. */
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const E = "cubic-bezier(.2,.9,.25,1)";
const CSS = `
.scb{position:relative;color:var(--scb-i);height:44px;touch-action:none;cursor:pointer;outline:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-variant-numeric:tabular-nums}
.scb-bar{position:absolute;left:0;right:0;top:19px;height:6px;display:flex;gap:3px}
.scb-part{position:relative;height:6px;border-radius:2px;overflow:hidden;background:color-mix(in srgb,var(--scb-i) 26%,transparent);transition:transform .22s ${E}}
.scb-part:first-child{border-radius:3px 2px 2px 3px}.scb-part:last-child{border-radius:2px 3px 3px 2px}
.scb-part[data-on]{transform:scaleY(1.9)}
.scb-part i{position:absolute;inset:0;transform-origin:0 0}
.scb-load{background:color-mix(in srgb,var(--scb-i) 30%,transparent)}
.scb-look{background:color-mix(in srgb,var(--scb-i) 46%,transparent);opacity:0;transition:opacity .15s}
.scb[data-over] .scb-look{opacity:1}
.scb-done{background:var(--scb-a)}
.scb-knob{position:absolute;left:0;top:22px;width:18px;height:18px;margin:-9px;border-radius:50%;background:var(--scb-a);pointer-events:none}
.scb-knob::before{content:"";position:absolute;inset:0;border-radius:50%;background:inherit;transform:scale(.0);transition:transform .22s ${E}}
.scb-knob{background:none}.scb-knob::before{background:var(--scb-a)}
.scb[data-over] .scb-knob::before{transform:none}.scb[data-drag] .scb-knob::before{transform:scale(1.25)}
.scb:focus-visible .scb-knob::before{transform:none;box-shadow:0 0 0 3px var(--scb-p),0 0 0 6px var(--scb-i)}
.scb-heat{position:absolute;left:0;bottom:29px;width:100%;height:38px;fill:color-mix(in srgb,var(--scb-i) 34%,transparent);pointer-events:none;transform-origin:0 100%;transform:scaleY(0);transition:transform .32s ${E}}
.scb[data-over]:not([data-fine]) .scb-heat{transform:none}
.scb-pop{position:absolute;left:0;right:0;bottom:36px;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .14s,visibility 0s .14s,transform .32s ${E}}
.scb[data-over] .scb-pop{opacity:1;visibility:visible;transition:opacity .14s,transform .32s ${E}}
.scb[data-heat][data-over]:not([data-fine]) .scb-pop{transform:translateY(-32px)}
.scb-film{position:relative;overflow:hidden;clip-path:inset(0 calc(100% - var(--scb-x) - var(--scb-w)/2) 0 calc(var(--scb-x) - var(--scb-w)/2) round 10px);transition:clip-path .22s ${E}}
.scb[data-fine] .scb-film{clip-path:inset(0 0 0 0 round 10px);transition-duration:.42s}
.scb-cell{position:absolute;top:0;left:0;height:100%;overflow:hidden;will-change:transform}
.scb-cell>*{display:block;width:100%;height:100%}
.scb-edge{position:absolute;top:0;height:100%;box-sizing:border-box;border:3px solid var(--scb-i);border-radius:10px;transition:opacity .2s}
.scb[data-fine] .scb-edge{opacity:0}
.scb-mark{position:absolute;top:0;bottom:0;left:var(--scb-x);width:3px;margin-left:-1.500px;background:var(--scb-i);opacity:0;transition:opacity .2s;box-shadow:0 0 0 1px rgb(0 0 0/.4)}
.scb[data-fine] .scb-mark{opacity:1}
.scb-tag{display:block;width:max-content;max-width:100%;box-sizing:border-box;margin:8px 0 0;padding:4px 11px;border-radius:14px;background:var(--scb-p);font-size:14px;line-height:20px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scb-tag span{opacity:.72;font-weight:400;margin-left:7px}
.scb-hint{position:absolute;bottom:100%;margin-bottom:8px;padding:4px 11px;border-radius:14px;background:var(--scb-p);font-size:14px;line-height:20px;white-space:nowrap;opacity:0;transition:opacity .2s}
.scb[data-drag]:not([data-fine]) .scb-hint{opacity:1}
@media(prefers-reduced-motion:reduce){.scb *,.scb *::before{transition-duration:.01s!important}}
`;

const time = (s: number, fine = false) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}${fine ? `.${Math.floor((s % 1) * 10)}` : ""}`;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function Scrubber({ duration, value, onChange, chapters = [], loaded = 0, replayed, preview, frame = [208, 117], step, label = "Seek", accent = "#ff3b1f", ink = "#ffffff", paper = "#0c0c0e", className, style }: ScrubberProps) {
  const root = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [look, setLook] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  /** Exact work: where on the bar it began. */
  const [fine, setFine] = useState<number | null>(null);
  const hand = useRef({ x: 0, t: 0 });

  useLayoutEffect(() => {
    const el = root.current!;
    const size = () => setW(el.clientWidth);
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const list = chapters.length ? chapters : [{ at: 0, title: "" }];
  const parts = list.map((c, i) => ({ ...c, at: i ? c.at : 0, end: list[i + 1]?.at ?? duration }));
  const room = Math.max(0, w - 3 * (parts.length - 1));
  // The gaps take up room as well, so a moment and its place on the bar are worked out per chapter.
  const placeOf = (t: number) => {
    const i = Math.max(0, parts.findLastIndex((p) => p.at <= t));
    return (t / duration) * room + i * 3;
  };
  const timeAt = (x: number) => {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]!;
      const from = (p.at / duration) * room + i * 3;
      const wide = ((p.end - p.at) / duration) * room;
      if (x <= from + wide || i === parts.length - 1) return clamp(p.at + ((x - from) / Math.max(1, wide)) * (p.end - p.at), p.at, p.end);
    }
    return 0;
  };

  const seen = look ?? value;
  const here = parts.findLast((p) => p.at <= seen + 0.001) ?? parts[0]!;
  const fw = Math.min(frame[0], w * 0.46 || frame[0]);
  const fh = (fw * frame[1]) / frame[0];
  const gap = step ?? Math.max(1, duration / 90);
  const x = fine ?? clamp(placeOf(seen), fw / 2, Math.max(fw / 2, w - fw / 2));

  const local = (e: PointerEvent) => clamp(e.clientX - root.current!.getBoundingClientRect().left, 0, w);
  const move = (e: PointerEvent) => {
    const px = local(e);
    if (!drag) return e.pointerType === "mouse" ? setLook(timeAt(px)) : undefined;
    const r = root.current!.getBoundingClientRect();
    const up = r.top + 22 - e.clientY;
    if (fine === null) {
      let t = timeAt(px);
      // Chapters hold on to the hand a little.
      const near = parts.find((p) => p.at && Math.abs(placeOf(p.at) - px) < 5);
      if (near) t = near.at;
      if (preview && up > 48) {
        hand.current = { x: e.clientX, t };
        setFine(clamp(placeOf(t), fw / 2, w - fw / 2));
      }
      setLook(t);
      onChange(t, false);
    } else {
      if (up < 28) {
        setFine(null);
        return;
      }
      const t = clamp(hand.current.t + ((e.clientX - hand.current.x) / fw) * gap, 0, duration);
      hand.current = { x: e.clientX, t };
      setLook(t);
      onChange(t, false);
    }
  };
  const press = (e: PointerEvent) => {
    if (e.button) return;
    root.current!.setPointerCapture(e.pointerId);
    const t = timeAt(local(e));
    setDrag(true);
    setLook(t);
    onChange(t, false);
  };
  const lift = (e: PointerEvent) => {
    if (!drag) return;
    setDrag(false);
    setFine(null);
    onChange(seen, true);
    const r = root.current!.getBoundingClientRect();
    if (e.pointerType !== "mouse" || e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) setLook(null);
  };
  const key = (e: KeyboardEvent) => {
    const i = parts.findLastIndex((p) => p.at <= value + 0.001);
    const small = e.shiftKey ? 1 : 5;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? value + small
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? value - small
      : e.key === "PageUp" ? (parts[i + 1]?.at ?? duration)
      : e.key === "PageDown" ? (value - parts[i]!.at > 2 ? parts[i]!.at : (parts[i - 1]?.at ?? 0))
      : e.key === "Home" ? 0
      : e.key === "End" ? duration
      : null;
    if (to === null) return;
    e.preventDefault();
    onChange(clamp(to, 0, duration), true);
  };

  const over = look !== null;
  const share = (t: number, p: { at: number; end: number }) => `scaleX(${clamp((t - p.at) / (p.end - p.at || 1), 0, 1)})`;
  // The strip: pictures at fixed moments that slide past the mark. At rest, one picture of exactly this moment.
  const cells: { key: string; t: number; x: number }[] = [];
  if (preview && over && w) {
    if (fine === null) cells.push({ key: "one", t: seen, x: x - fw / 2 });
    else {
      const k0 = Math.floor(seen / gap - x / fw - 0.5);
      const k1 = Math.ceil(seen / gap + (w - x) / fw + 0.5);
      for (let k = k0; k <= k1; k++) if (k >= 0 && k * gap <= duration) cells.push({ key: `k${k}`, t: k * gap, x: x + (k - seen / gap - 0.5) * fw });
    }
  }
  const curve = replayed?.length ? smooth(replayed) : "";
  const at = placeOf(clamp(value, 0, duration));
  const tag = { transform: `translateX(clamp(0px, calc(${x}px - 50%), calc(${w}px - 100%)))` };

  return (
    <div
      ref={root}
      className={`scb ${className ?? ""}`}
      tabIndex={0}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(value)}
      aria-valuetext={`${time(value)} of ${time(duration)}${parts.length > 1 ? `, ${(parts.findLast((p) => p.at <= value + 0.001) ?? parts[0]!).title}` : ""}`}
      data-over={over ? "" : undefined}
      data-drag={drag ? "" : undefined}
      data-fine={fine !== null ? "" : undefined}
      data-heat={curve ? "" : undefined}
      style={{ "--scb-a": accent, "--scb-i": ink, "--scb-p": paper, "--scb-x": `${x}px`, "--scb-w": `${fw}px`, ...style } as CSSProperties}
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={lift}
      onPointerCancel={lift}
      onPointerLeave={() => !drag && setLook(null)}
      onKeyDown={key}
    >
      <style href="aceternal-scrubber" precedence="default">
        {CSS}
      </style>
      {curve && (
        <svg className="scb-heat" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={curve} />
        </svg>
      )}
      <div className="scb-pop" aria-hidden="true">
        {preview && (
          <>
            <span className="scb-hint" style={tag}>
              Pull up to be exact
            </span>
            <div className="scb-film" style={{ height: fh }}>
              {cells.map((c) => (
                <div key={c.key} className="scb-cell" style={{ width: fw, transform: `translateX(${c.x}px)` }}>
                  {preview(clamp(c.t, 0, duration))}
                </div>
              ))}
              <span className="scb-edge" style={{ width: fw, transform: `translateX(${x - fw / 2}px)` }} />
              <span className="scb-mark" />
            </div>
          </>
        )}
        <span className="scb-tag" style={tag}>
          {time(seen, fine !== null)}
          {here.title && <span>{here.title}</span>}
        </span>
      </div>
      <div className="scb-bar">
        {parts.map((p, i) => (
          <div key={i} className="scb-part" data-on={over && p === here && parts.length > 1 ? "" : undefined} style={{ flex: `${p.end - p.at} 1 0px` }}>
            <i className="scb-load" style={{ transform: share(loaded, p) }} />
            <i className="scb-look" style={{ transform: share(seen, p) }} />
            <i className="scb-done" style={{ transform: share(value, p) }} />
          </div>
        ))}
      </div>
      <span className="scb-knob" style={{ transform: `translateX(${at}px)` }} />
    </div>
  );
}

/** A soft curve through the numbers, closed at the bottom. */
function smooth(v: number[]) {
  const p = v.map((y, i) => [(i / Math.max(1, v.length - 1)) * 1000, 100 - clamp(y, 0, 1) * 96] as const);
  let d = `M0 100L0 ${p[0]![1]}`;
  for (let i = 1; i < p.length; i++) {
    const m = (p[i - 1]![0] + p[i]![0]) / 2;
    d += `C${m} ${p[i - 1]![1]} ${m} ${p[i]![1]} ${p[i]![0]} ${p[i]![1]}`;
  }
  return `${d}L1000 100Z`;
}

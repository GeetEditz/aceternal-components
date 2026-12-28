"use client";

/**
 * Trim: cut a video to its best part. Pull the ends or slide the whole window, and the picture is always the frame under your finger.
 *
 * The idea comes from trimming a video on the iPhone. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type TrimProps = {
  /** Draws the picture at a time in seconds. It fills the space it gets. */
  frame: (t: number) => ReactNode;
  /** Length of the whole video in seconds. */
  length: number;
  /** Start and end of the part that stays, in seconds. */
  value: [number, number];
  onChange: (v: [number, number]) => void;
  /** The shortest part, in seconds. */
  min?: number;
  /** Width of the picture for a height of 1. */
  ratio?: number;
  /** Called when the button is pressed. Without it there is no button. */
  onSave?: (v: [number, number]) => void;
  saveText?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.trm{box-sizing:border-box;width:100%;color:var(--trm-i);background:var(--trm-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.trm *{box-sizing:border-box}
.trm p,.trm ul,.trm ol{margin:0;padding:0;list-style:none}
:where(.trm) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.trm :focus-visible{outline:3px solid var(--trm-i);outline-offset:2px}
.trm-v{position:relative;overflow:hidden;border-radius:22px}.trm-v>*{display:block;position:absolute;inset:0;width:100%;height:100%}
.trm-b{display:flex;gap:12px;margin-top:14px;align-items:center}.trm-play{flex:none;width:60px;height:60px;border:0;border-radius:18px;background:color-mix(in srgb,var(--trm-i) 9%,var(--trm-p));display:grid;place-items:center;cursor:pointer}
.trm-s{position:relative;flex:1;min-width:0;height:60px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}.trm-f{position:absolute;inset:4px 22px;display:flex;overflow:hidden}.trm-f>div{position:relative;flex:1 1 0;min-width:0;overflow:hidden}.trm-f>div>*{position:absolute;left:50%;top:0;height:100%;transform:translateX(-50%);display:block}
.trm-d{position:absolute;top:4px;bottom:4px;background:var(--trm-p);opacity:.68;pointer-events:none}.trm-d:first-of-type{border-radius:0}
.trm-w{position:absolute;top:0;bottom:0;border:solid var(--trm-a);border-width:4px 0;cursor:grab;transition:border-color .2s}.trm-w:active{cursor:grabbing}
.trm-h{position:absolute;top:0;bottom:0;width:22px;background:var(--trm-a);cursor:ew-resize;display:grid;place-items:center;color:#1a1400;outline-offset:2px}.trm-h::before{content:"";position:absolute;inset:0 -11px}.trm-h svg{position:relative}
.trm-n{position:absolute;top:-4px;bottom:-4px;width:5px;margin-left:-2.500px;border-radius:3px;background:var(--trm-i);box-shadow:0 0 0 1.500px var(--trm-p);pointer-events:none}
.trm-t{position:absolute;bottom:calc(100% + 9px);translate:-50% 0;padding:3px 9px;border-radius:9px;background:var(--trm-i);color:var(--trm-p);font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;z-index:2}
.trm-o{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;min-height:48px;font-variant-numeric:tabular-nums}.trm-o b{font-size:23px;letter-spacing:-.035em;font-weight:650}.trm-o span{display:block}.trm-o button{height:48px;padding:0 24px;border:0;border-radius:24px;background:var(--trm-i);color:var(--trm-p)!important;font-weight:600!important;cursor:pointer}
@media (prefers-reduced-motion:reduce){.trm,.trm *{transition:none!important;animation:none!important}}
`;

/** How large the thing is now, in pixels. */
function useSize(ref: RefObject<HTMLElement | null>, first: [number, number]) {
  const [s, set] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set([Math.round(e!.contentRect.width), Math.round(e!.contentRect.height)]));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return s;
}

const E = 22;
const clock = (t: number) => `${Math.floor(t / 60)}:${(Math.floor(t * 10) / 10 % 60).toFixed(1).padStart(4, "0")}`;

export function Trim({ frame, length, value, onChange, min = 1, ratio = 16 / 9, onSave, saveText = "Save", ink = "#111113", paper = "#ffffff", accent = "#ffc800", className, style }: TrimProps) {
  const strip = useRef<HTMLDivElement>(null);
  const [w] = useSize(strip, [560, 60]);
  const [t, setT] = useState(value[0]);
  const [on, setOn] = useState(false);
  const [held, setHeld] = useState<"a" | "b" | "w" | "t" | null>(null);
  const hand = useRef<{ k: "a" | "b" | "w" | "t"; x: number; a: number; b: number } | null>(null);
  const [a, b] = value, room = Math.max(1, w - E * 2), x = (s: number) => E + (s / length) * room;
  const live = useRef({ a, b, t });
  useEffect(() => { live.current = { a, b, t }; });
  useEffect(() => {
    if (!on) return;
    let raf = 0, last = 0;
    const tick = (n: number) => { const l = live.current; let next = l.t + (last ? Math.min(0.1, (n - last) / 1000) : 0); last = n; if (next >= l.b || next < l.a) next = l.a; setT(next); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  const n10 = (v: number) => Math.round(v * 20) / 20;
  const down = (e: PointerEvent, k: "a" | "b" | "w" | "t") => { if (e.button) return; e.stopPropagation(); strip.current!.setPointerCapture(e.pointerId); hand.current = { k, x: e.clientX, a, b }; if (k !== "w") setOn(false); setHeld(k); if (k === "t") look(e); if (k === "a") setT(a); if (k === "b") setT(b); };
  const look = (e: PointerEvent) => { const r = strip.current!.getBoundingClientRect(); setT(Math.max(a, Math.min(b, ((e.clientX - r.left - E) / room) * length))); };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    if (h.k === "t") return look(e);
    const d = ((e.clientX - h.x) / room) * length;
    if (h.k === "a") { const v = n10(Math.max(0, Math.min(h.b - min, h.a + d))); setT(v); if (v !== a) onChange([v, b]); }
    else if (h.k === "b") { const v = n10(Math.min(length, Math.max(h.a + min, h.b + d))); setT(v); if (v !== b) onChange([a, v]); }
    else { const m = n10(Math.max(-h.a, Math.min(length - h.b, d))); if (Math.abs(h.a + m - a) > 0.001) { onChange([n10(h.a + m), n10(h.b + m)]); setT(n10(h.a + m)); } }
  };
  // A press on the window without moving looks at that moment.
  const up = (e: PointerEvent) => { const h = hand.current; if (h?.k === "w" && Math.abs(e.clientX - h.x) < 4) look(e); if (h?.k === "b") setT(Math.max(a, b - 0.6)); hand.current = null; setHeld(null); };
  const keys = (e: KeyboardEvent, k: "a" | "b") => { const s = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 1, PageDown: -1 }[e.key]; if (!s) return; e.preventDefault(); const v = k === "a" ? n10(Math.max(0, Math.min(b - min, a + s))) : n10(Math.min(length, Math.max(a + min, b + s))); setOn(false); setT(v); onChange(k === "a" ? [v, b] : [a, v]); };
  const count = Math.max(4, Math.round(room / (52 * Math.min(1.4, ratio)))), shown = Math.max(0, Math.min(length, t));
  const grip = (k: "a" | "b") => <div className="trm-h" role="slider" tabIndex={0} aria-label={k === "a" ? "Start" : "End"} aria-valuemin={0} aria-valuemax={length} aria-valuenow={k === "a" ? a : b} aria-valuetext={clock(k === "a" ? a : b)} style={k === "a" ? { left: x(a) - E, borderRadius: "11px 0 0 11px" } : { left: x(b), borderRadius: "0 11px 11px 0" }} onPointerDown={(e) => down(e, k)} onKeyDown={(e) => keys(e, k)}><svg width="9" height="18" viewBox="0 0 9 18" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={k === "a" ? "M6.500 3l-4 6 4 6" : "M2.500 3l4 6-4 6"} /></svg></div>;
  return (
    <div className={`trm${className ? ` ${className}` : ""}`} style={{ "--trm-i": ink, "--trm-p": paper, "--trm-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-trim" precedence="default">{CSS}</style>
      <div className="trm-v" style={{ aspectRatio: String(ratio) }}><div>{frame(shown)}</div></div>
      <div className="trm-b">
        <button type="button" className="trm-play" aria-label={on ? "Pause" : "Play"} onClick={() => { if (!on && (t >= b - 0.05 || t < a)) setT(a); setOn(!on); }}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>{on ? <path d="M6 4.500A1.500 1.500 0 0 1 7.500 3h1A1.500 1.500 0 0 1 10 4.500v15A1.500 1.500 0 0 1 8.500 21h-1A1.500 1.500 0 0 1 6 19.500zM14 4.500A1.500 1.500 0 0 1 15.500 3h1A1.500 1.500 0 0 1 18 4.500v15a1.500 1.500 0 0 1-1.500 1.500h-1a1.500 1.500 0 0 1-1.500-1.500z" /> : <path d="M7 4.200c0-1 1-1.600 1.900-1.100l12 7.800c.8.500.8 1.700 0 2.200l-12 7.800c-.9.500-1.900-.1-1.900-1.100z" />}</svg></button>
        <div ref={strip} className="trm-s" onPointerDown={(e) => down(e, "t")} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <div className="trm-f" aria-hidden>{Array.from({ length: count }, (_, i) => <div key={i}><div style={{ width: 52 * ratio, maxWidth: "none" }}>{frame(((i + 0.5) / count) * length)}</div></div>)}</div>
          <div className="trm-d" style={{ left: E, width: Math.max(0, x(a) - E) }} /><div className="trm-d" style={{ left: x(b), right: E }} />
          <div className="trm-w" style={{ left: x(a), width: x(b) - x(a) }} onPointerDown={(e) => down(e, "w")} />
          {grip("a")}{grip("b")}
          {held === "a" || held === "b" || held === "w" ? null : <div className="trm-n" style={{ left: x(Math.max(a, Math.min(b, t))) }} />}
          {held ? <div className="trm-t" style={{ left: Math.max(34, Math.min(w - 34, held === "w" ? (x(a) + x(b)) / 2 : x(t))) }}>{held === "w" ? `${clock(a)} to ${clock(b)}` : clock(t)}</div> : null}
        </div>
      </div>
      <div className="trm-o"><div><b>{(b - a).toFixed(1)} seconds</b><span>of {length}, from {clock(a)}</span></div>{onSave ? <button type="button" onClick={() => onSave(value)}>{saveText}</button> : null}</div>
    </div>
  );
}

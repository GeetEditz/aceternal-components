"use client";

/**
 * SlideConfirm: a button you cannot press by accident. Slide it over, it thinks, and it says it is done.
 *
 * The idea comes from slide to unlock on the first iPhones. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

export type SlideConfirmProps = {
  text?: string;
  doneText?: string;
  failText?: string;
  /** What happens at the end. Return a promise and it waits; if that fails, it slides back. */
  onConfirm: () => void | Promise<unknown>;
  /** Called when it may be used again after it was done. Leave it out and it stays done. */
  onReset?: () => void;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.sld{box-sizing:border-box;width:100%;color:var(--sld-i);background:var(--sld-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.sld *{box-sizing:border-box}
.sld p,.sld ul,.sld ol{margin:0;padding:0;list-style:none}
:where(.sld) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.sld :focus-visible{outline:3px solid var(--sld-i);outline-offset:2px}
.sld-wrap{display:flex;justify-content:center;height:68px}
.sld-track{position:relative;width:100%;height:68px;border-radius:34px;overflow:hidden;background:color-mix(in srgb,var(--sld-i) 9%,var(--sld-p));transition:width .5s cubic-bezier(.3,1.2,.35,1),background-color .3s;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.sld-track[data-s="busy"]{width:68px;background:var(--sld-a)}.sld-track[data-s="done"]{background:#0b7a50}
.sld-text{position:absolute;inset:0 26px 0 76px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:600;white-space:nowrap;transition:opacity .2s}
.sld-text[data-shine]{color:transparent;background:linear-gradient(100deg,color-mix(in srgb,var(--sld-i) 66%,var(--sld-p)) 40%,var(--sld-i) 50%,color-mix(in srgb,var(--sld-i) 66%,var(--sld-p)) 60%) 0 0/300% 100%;-webkit-background-clip:text;background-clip:text;animation:sld-shine 2.8s linear infinite}
@keyframes sld-shine{from{background-position:120% 0}to{background-position:-30% 0}}
.sld-fill{position:absolute;inset:0 auto 0 0;border-radius:34px;background:var(--sld-a);transition:width .5s cubic-bezier(.3,1.35,.4,1)}
.sld-knob{position:absolute;left:6px;top:6px;width:56px;height:56px;border-radius:50%;background:#fff;color:#111113;display:grid;place-items:center;cursor:grab;box-shadow:0 1px 4px rgb(0 0 0/.2);transition:transform .5s cubic-bezier(.3,1.35,.4,1)}
.sld-track[data-drag] .sld-knob,.sld-track[data-drag] .sld-fill{transition:none}.sld-track[data-drag] .sld-knob{cursor:grabbing}
.sld-track[data-s="busy"] .sld-knob,.sld-track[data-s="done"] .sld-knob{opacity:0;pointer-events:none}
.sld-spin{position:absolute;inset:18px;border-radius:50%;border:3.5px solid rgb(255 255 255/.35);border-top-color:#fff;animation:sld-spin .7s linear infinite}@keyframes sld-spin{to{transform:rotate(1turn)}}
.sld-done{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:10px;color:#fff;font-size:18px;font-weight:650;white-space:nowrap;animation:sld-in .35s .12s both}@keyframes sld-in{from{opacity:0;transform:scale(.8)}}
.sld-done path{stroke-dasharray:26;animation:sld-draw .4s .2s ease-out both}@keyframes sld-draw{from{stroke-dashoffset:26}}
.sld-done button{position:absolute;inset:0;width:100%;border:0;background:none;cursor:pointer;border-radius:34px;outline-offset:-4px!important}
.sld-track[data-no]{animation:sld-no .4s}@keyframes sld-no{25%{transform:translateX(-9px)}50%{transform:translateX(7px)}75%{transform:translateX(-4px)}}
.sld-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.sld,.sld *{transition:none!important;animation:none!important}}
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

export function SlideConfirm({ text = "Slide to pay", doneText = "Paid", failText = "That did not work", onConfirm, onReset, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: SlideConfirmProps) {
  const track = useRef<HTMLDivElement>(null);
  const hand = useRef<{ x: number; from: number } | null>(null);
  const [state, set] = useState<"idle" | "busy" | "done" | "fail">("idle");
  const [x, setX] = useState(0);
  const [drag, setDrag] = useState(false);
  const w = useWidth(track, 380);
  const max = Math.max(1, w - 68);
  const idle = state === "idle" || state === "fail";
  const run = async () => {
    setX(max);
    set("busy");
    const least = new Promise((r) => setTimeout(r, 700));
    try {
      await onConfirm();
      await least;
      set("done");
    } catch {
      await least;
      set("fail");
    }
    setX(0);
  };
  const up = () => {
    if (!hand.current) return;
    hand.current = null;
    setDrag(false);
    if (x >= max * 0.94) run();
    else setX(0);
  };
  return (
    <div className={`sld${className ? ` ${className}` : ""}`} style={{ "--sld-i": ink, "--sld-p": paper, "--sld-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-slideconfirm" precedence="default">{CSS}</style>
      <div className="sld-wrap">
        <div ref={track} className="sld-track" data-s={state} data-no={state === "fail" ? "" : undefined} data-drag={drag ? "" : undefined}>
          {idle ? (
            <>
              <span key={state} className="sld-text" data-shine={state === "idle" && x === 0 ? "" : undefined} style={{ opacity: Math.max(0, 1 - (x / max) * 1.8) }}>{state === "fail" ? failText : text}</span>
              <span className="sld-fill" style={{ width: x + 68, opacity: x > 0 ? 1 : 0 }} />
              <span
                className="sld-knob" role="slider" tabIndex={0} aria-label={text} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((x / max) * 100)} style={{ transform: `translateX(${x}px)` }}
                onPointerDown={(e: PointerEvent<HTMLElement>) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); hand.current = { x: e.clientX, from: x }; setDrag(true); if (state === "fail") set("idle"); }}
                onPointerMove={(e) => { const h = hand.current; if (h) setX(Math.max(0, Math.min(max, h.from + e.clientX - h.x))); }}
                onPointerUp={up} onPointerCancel={() => { hand.current = null; setDrag(false); setX(0); }}
                onBlur={() => !hand.current && idle && setX(0)}
                onKeyDown={(e: KeyboardEvent) => {
                  const to = { ArrowRight: x + max / 5, ArrowLeft: x - max / 5, End: max, Home: 0 }[e.key];
                  if (to === undefined) return;
                  e.preventDefault();
                  if (to >= max - 1) run();
                  else setX(Math.max(0, to));
                }}
              ><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h13M12.500 6l6 6-6 6" /></svg></span>
            </>
          ) : state === "busy" ? <span className="sld-spin" /> : (
            <span className="sld-done"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4.500 12.500l5 5 10-11" /></svg>{doneText}{onReset ? <button type="button" aria-label="Start again" onClick={() => { set("idle"); onReset(); }} /> : null}</span>
          )}
        </div>
      </div>
      <span className="sld-sr" role="status">{state === "busy" ? "One moment" : state === "done" ? doneText : state === "fail" ? failText : ""}</span>
    </div>
  );
}

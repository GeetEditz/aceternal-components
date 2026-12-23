"use client";

/*
  Undo: a delete button without an "are you sure?". It deletes at once, and for a few seconds the same button, in
  the same place, takes it back. The time that is left runs out behind the word. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type UndoState = "idle" | "waiting" | "done";

export type UndoProps = {
  label?: string;
  undoLabel?: string;
  doneLabel?: string;
  /** Seconds in which it can be taken back. */
  seconds?: number;
  /** Runs when the time is up. This is where you really delete. */
  onDelete?: () => void;
  onUndo?: () => void;
  onStateChange?: (state: UndoState) => void;
  /** What is deleted, for screen readers. */
  subject?: string;
  ink?: string;
  paper?: string;
  danger?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.undo{position:relative;height:44px;border:0;border-radius:22px;padding:0;overflow:hidden;font:inherit;font-size:15px;font-weight:500;cursor:pointer;transition:width .45s cubic-bezier(.22,1.2,.32,1),background-color .25s,color .25s,transform .2s;-webkit-tap-highlight-color:transparent}
.undo:active{transform:scale(.97)}
.undo:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.undo:disabled{cursor:default}
.undo-face{position:absolute;left:0;top:0;height:44px;padding:0 18px;display:flex;align-items:center;gap:9px;white-space:nowrap;transition:transform .45s cubic-bezier(.2,.9,.2,1),opacity .22s}
.undo-face[data-at="-1"]{transform:translateY(-30px);opacity:0}
.undo-face[data-at="1"]{transform:translateY(30px);opacity:0}
.undo-time{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0)}
@keyframes undo-run{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.undo-lid{transform-origin:14px 5px;transition:transform .3s cubic-bezier(.2,1.5,.4,1)}
.undo:hover .undo-lid{transform:rotate(16deg) translateY(-1.5px)}
.undo-tick{stroke-dasharray:14;stroke-dashoffset:14;transition:stroke-dashoffset .3s .16s}
.undo[data-state=done] .undo-tick{stroke-dashoffset:0}
@media(prefers-reduced-motion:reduce){.undo,.undo-face,.undo *:not(.undo-time){transition:none!important}}
`;

export function Undo({ label = "Delete", undoLabel = "Undo", doneLabel = "Deleted", seconds = 5, onDelete, onUndo, onStateChange, subject, ink = "#111113", paper = "#ffffff", danger = "#d4311f", className, style }: UndoProps) {
  const [state, setState] = useState<UndoState>("idle");
  const [wide, setWide] = useState<number[]>([]);
  const faces = useRef<(HTMLSpanElement | null)[]>([]);
  const calls = useRef({ onDelete, onUndo, onStateChange });
  const bar = useRef<Animation | null>(null);
  const time = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    calls.current = { onDelete, onUndo, onStateChange };
  });
  useEffect(() => {
    const measure = () => setWide(faces.current.map((f) => f?.offsetWidth ?? 0));
    const ro = new ResizeObserver(measure);
    faces.current.forEach((f) => f && ro.observe(f));
    return () => ro.disconnect();
  }, []);

  const change = (s: UndoState) => {
    setState(s);
    calls.current.onStateChange?.(s);
  };
  useEffect(() => {
    if (state !== "waiting" || !time.current) return;
    // The bar is the clock: what you see is exactly the time you have.
    const run = time.current.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: seconds * 1000, fill: "forwards" });
    bar.current = run;
    run.onfinish = () => {
      setState("done");
      calls.current.onStateChange?.("done");
      calls.current.onDelete?.();
    };
    return () => run.cancel();
  }, [state, seconds]);
  // Nobody should lose something because they were slow to reach the button.
  const pause = (on: boolean) => {
    if (state !== "waiting") return;
    if (on) bar.current?.pause();
    else bar.current?.play();
  };

  const at = { idle: 0, waiting: 1, done: 2 }[state];
  const face = (i: number, icon: React.ReactNode, text: string) => (
    <span ref={(n) => void (faces.current[i] = n)} className="undo-face" data-at={Math.sign(i - at)} aria-hidden>
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
      {text}
    </span>
  );
  return (
    <button
      type="button"
      className={`undo ${className ?? ""}`}
      data-state={state}
      disabled={state === "done"}
      aria-label={[{ idle: label, waiting: undoLabel, done: doneLabel }[state], subject].filter(Boolean).join(" ")}
      onPointerEnter={(e) => e.pointerType === "mouse" && pause(true)}
      onPointerLeave={() => pause(false)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && pause(true)}
      onBlur={() => pause(false)}
      onClick={() => {
        if (state === "idle") change("waiting");
        else if (state === "waiting") {
          change("idle");
          calls.current.onUndo?.();
        }
      }}
      style={{ width: wide[at] || 104, background: state === "waiting" ? `color-mix(in oklab, ${ink} 72%, ${paper})` : state === "done" ? "transparent" : `color-mix(in oklab, ${danger} 9%, ${paper})`, color: state === "waiting" ? paper : state === "done" ? `color-mix(in oklab, ${ink} 62%, ${paper})` : danger, ...style }}
    >
      <span ref={time} className="undo-time" style={{ background: ink }} />
      {face(0, <><path d="M4.5 6l.7 8.6a1.2 1.2 0 0 0 1.2 1.1h5.2a1.2 1.2 0 0 0 1.2-1.1L13.500 6M7.600 8.600v4M10.400 8.600v4" /><path className="undo-lid" d="M3 5h12M7 5V3.300a.8.8 0 0 1 .8-.8h2.400a.8.8 0 0 1 .8.8V5" /></>, label)}
      {face(1, <path d="M6.500 3.500L3 7l3.500 3.500M3.300 7H11a4 4 0 0 1 0 8H7" />, undoLabel)}
      {face(2, <path className="undo-tick" d="M4 9.500l3.300 3.300L14 6" />, doneLabel)}
      <style href="aceternal-undo" precedence="default">{CSS}</style>
    </button>
  );
}

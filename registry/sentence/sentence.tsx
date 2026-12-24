"use client";

/*
  Sentence: a form that is one large sentence. The coloured words are choices: pull one up or down and it rolls like a
  drum while the sentence closes around its new width, or press it and pick from the list. Self-contained: React only.
*/

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";

export type SentenceSlot = { id: string; name: string; options: { id: string; label: string }[]; color?: string; ink?: string };

export type SentenceProps = {
  /** Text and choices, in reading order. */
  parts: (string | SentenceSlot)[];
  value?: Record<string, string>;
  defaultValue?: Record<string, string>;
  onChange?: (value: Record<string, string>) => void;
  /** Name of the form for screen readers. */
  label: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.snt{font-size:clamp(36px,6.2vw,88px);line-height:1.34;letter-spacing:-.045em;font-weight:650;text-wrap:initial}
.snt-w{display:inline-block;white-space:pre;transition:opacity .25s}
.snt-slot{position:relative;display:inline-block;vertical-align:top;height:1.34em;cursor:ns-resize;touch-action:none;user-select:none;-webkit-user-select:none;outline:0;-webkit-tap-highlight-color:transparent;transition:opacity .25s}
.snt-list{position:absolute;left:0;top:0;overflow:hidden}
.snt-list>div{will-change:transform}
.snt-list span{display:block;box-sizing:border-box;height:1.16em;line-height:1.1em;padding:0 .19em;white-space:pre;cursor:pointer}
.snt-slot:focus-visible .snt-list{box-shadow:0 0 0 3px var(--snt-p),0 0 0 6px var(--snt-i)}
@media(prefers-reduced-motion:reduce){.snt *{transition:none!important}}
`;
const PALETTE = ["#ffd24a", "#ff5b2e", "#c9f24b", "#d9d4ff", "#9fd3ff"];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function Slot({ slot, value, color, onPick, open, setOpen, dim }: { slot: SentenceSlot; value: number; color: string; onPick: (i: number) => void; open: boolean; setOpen: (v: boolean) => void; dim: boolean }) {
  const root = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLSpanElement>(null);
  const hand = useRef<{ id: number; y: number; from: number; moved: boolean; trail: [number, number][] } | null>(null);
  const goal = useRef({ at: value, open: 0 });
  const wake = useRef<() => void>(() => {});
  const labels = slot.options.map((o) => o.label).join("\n");
  const last = slot.options.length - 1;
  const row = useRef(1);

  useEffect(() => {
    if (!hand.current) goal.current.at = value;
    goal.current.open = open ? 1 : 0;
    wake.current();
  }, [value, open]);

  useEffect(() => {
    const [el, li] = [root.current!, list.current!];
    const roll = li.firstElementChild as HTMLElement;
    const items = [...roll.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const s = { at: goal.current.at, va: 0, open: 0, vo: 0, w: 0, vw: 0 };
    let widths: number[] = [];
    let [raf, then, wide, line] = [0, 0, 0, 0];
    const paint = () => {
      const lo = clamp(Math.floor(s.at), 0, last);
      const hi = Math.min(last, lo + 1);
      const t = clamp(s.at - lo, 0, 1);
      const own = widths[lo]! + (widths[hi]! - widths[lo]!) * t;
      el.style.width = `${own}px`;
      const R = row.current;
      // Open, the block grows up and down as far as there are choices, and as far as the screen goes.
      const box = el.getBoundingClientRect();
      const o = clamp(s.open, 0, 1.1);
      const up = Math.min(Math.max(0, s.at), Math.max(0, (box.top - 8) / R), s.at <= 3.2 ? 3.2 : 2.6) * o;
      const dn = Math.min(Math.max(0, last - s.at), Math.max(0, (innerHeight - box.bottom - 8) / R), last - s.at <= 3.2 ? 3.2 : 2.6) * o;
      const w = own + (wide - own) * o;
      const shift = Math.min(0, innerWidth - 10 - (box.left + w));
      li.style.width = `${w}px`;
      li.style.height = `${R * (1 + up + dn)}px`;
      li.style.transform = `translate(${shift}px, ${(line - R) / 2 - up * R}px)`;
      roll.style.transform = `translateY(${(up - s.at) * R}px)`;
      items.forEach((n, i) => (n.style.opacity = o > 0.02 ? String(Math.max(0.64, 1 - Math.abs(i - s.at) * 0.36)) : "1"));
      li.style.zIndex = o > 0.02 ? "3" : "";
    };
    const run = (now: number) => {
      const dt = clamp((now - then) / 1000, 0.001, 0.04);
      then = now;
      const g = goal.current;
      const go = (x: number, v: number, to: number, f: number): [number, number] => {
        const e = Math.exp(-f * dt);
        const q = (v + f * (x - to)) * dt;
        return [to + (x - to + q) * e, (v - f * q) * e];
      };
      if (still.matches) [s.at, s.va, s.open, s.vo] = [g.at, 0, g.open, 0];
      else {
        [s.at, s.va] = go(s.at, s.va, g.at, hand.current ? 45 : 17);
        [s.open, s.vo] = go(s.open, s.vo, g.open, 22);
      }
      const calm = Math.abs(s.at - g.at) + Math.abs(s.va) * 0.05 + Math.abs(s.open - g.open) < 0.0015;
      if (calm) [s.at, s.va, s.open, s.vo] = [g.at, 0, g.open, 0];
      paint();
      raf = calm ? 0 : requestAnimationFrame(run);
    };
    wake.current = () => {
      if (raf) return;
      then = performance.now();
      raf = requestAnimationFrame(run);
    };
    const measure = () => {
      li.style.width = "max-content";
      items.forEach((n) => (n.style.width = "max-content"));
      widths = items.map((n) => n.getBoundingClientRect().width);
      items.forEach((n) => (n.style.width = ""));
      wide = Math.max(...widths);
      row.current = items[0]!.getBoundingClientRect().height;
      line = el.getBoundingClientRect().height;
      paint();
    };
    measure();
    document.fonts?.ready.then(measure);
    addEventListener("resize", measure);
    return () => {
      removeEventListener("resize", measure);
      cancelAnimationFrame(raf);
      raf = 0;
    };
  }, [labels, last]);

  const up = (e: React.PointerEvent) => {
    const h = hand.current;
    if (h?.id !== e.pointerId) return;
    hand.current = null;
    if (h.moved) {
      const a = h.trail[0]!;
      const speed = (e.clientY - a[1]) / Math.max(16, e.timeStamp - a[0]);
      const to = clamp(Math.round(goal.current.at - (speed * 90) / row.current), 0, last);
      goal.current.at = to;
      setOpen(false);
      onPick(to);
      wake.current();
    } else if (e.type === "pointerup") {
      const i = [...list.current!.querySelectorAll("span")].findIndex((n) => {
        const r = n.getBoundingClientRect();
        return e.clientY >= r.top && e.clientY < r.bottom;
      });
      if (open && i >= 0) onPick(i);
      setOpen(!open);
    }
  };
  return (
    <span
      ref={root}
      className="snt-slot"
      role="spinbutton"
      tabIndex={0}
      aria-label={slot.name}
      aria-valuemin={1}
      aria-valuemax={last + 1}
      aria-valuenow={value + 1}
      aria-valuetext={slot.options[value]!.label}
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        hand.current = { id: e.pointerId, y: e.clientY, from: goal.current.at, moved: false, trail: [[e.timeStamp, e.clientY]] };
      }}
      onPointerMove={(e) => {
        const h = hand.current;
        if (h?.id !== e.pointerId) return;
        const d = e.clientY - h.y;
        if (!h.moved && Math.abs(d) < 7) return;
        if (!h.moved) {
          h.moved = true;
          h.y = e.clientY;
          setOpen(true);
        }
        h.trail = [...h.trail.filter((q) => e.timeStamp - q[0] < 80), [e.timeStamp, e.clientY]];
        // Past the last choice it gives a little.
        const to = h.from - (e.clientY - h.y) / row.current;
        goal.current.at = to < 0 ? -0.35 * (1 - Math.exp(to)) : to > last ? last + 0.35 * (1 - Math.exp(last - to)) : to;
        wake.current();
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => {
        const step = { ArrowDown: 1, ArrowUp: -1, Home: -99, End: 99 }[e.key];
        if (step) onPick(clamp(value + step, 0, last));
        else if (e.key === "Enter" || e.key === " ") setOpen(!open);
        else if (e.key === "Escape" && open) setOpen(false);
        else return;
        e.preventDefault();
      }}
      style={{ opacity: dim ? 0.22 : 1 }}
    >
      <span ref={list} className="snt-list" aria-hidden style={{ background: color, color: slot.ink ?? "#111113", borderRadius: ".16em" }}>
        <div>{slot.options.map((o) => <span key={o.id}>{o.label}</span>)}</div>
      </span>
    </span>
  );
}

export function Sentence({ parts, value, defaultValue, onChange, label, ink = "#111113", paper = "#ffffff", className, style }: SentenceProps) {
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState<Record<string, string>>(defaultValue ?? {});
  const [open, setOpen] = useState<string | null>(null);
  const now = value ?? own;
  const slots = parts.filter((p): p is SentenceSlot => typeof p !== "string");
  const at = (s: SentenceSlot) => Math.max(0, s.options.findIndex((o) => o.id === now[s.id]));

  // When a word has to go to another line, it glides there.
  useEffect(() => {
    const el = root.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const was = new Map<HTMLElement, [number, number]>();
    const look = () => {
      for (const n of el.querySelectorAll<HTMLElement>(".snt-w, .snt-slot")) {
        const [x, y] = [n.offsetLeft, n.offsetTop];
        const o = was.get(n);
        was.set(n, [x, y]);
        if (!o || o[1] === y || still.matches) continue;
        n.animate([{ transform: `translate(${o[0] - x}px, ${o[1] - y}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.3,.9,.25,1)" });
      }
    };
    look();
    const ro = new ResizeObserver(look);
    el.querySelectorAll(".snt-slot").forEach((n) => ro.observe(n));
    return () => ro.disconnect();
  }, [parts]);

  return (
    <div ref={root} role="group" aria-label={label} className={`snt ${className ?? ""}`} style={{ color: ink, "--snt-i": ink, "--snt-p": paper, ...style } as CSSProperties}>
      {parts.map((p, i) => {
        if (typeof p === "string")
          return p.split(/(\s+)/).filter(Boolean).map((w, j) => (/^\s+$/.test(w) ? <Fragment key={`${i}-${j}`}> </Fragment> : <span key={`${i}-${j}`} className="snt-w" style={{ opacity: open ? 0.22 : 1 }}>{w}</span>));
        return (
          <Slot
            key={p.id}
            slot={p}
            value={at(p)}
            color={p.color ?? PALETTE[slots.indexOf(p) % PALETTE.length]!}
            open={open === p.id}
            dim={open !== null && open !== p.id}
            setOpen={(v) => setOpen((o) => (v ? p.id : o === p.id ? null : o))}
            onPick={(k) => {
              const next = { ...Object.fromEntries(slots.map((s) => [s.id, s.options[at(s)]!.id])), [p.id]: p.options[k]!.id };
              setOwn(next);
              if (p.options[k]!.id !== now[p.id]) onChange?.(next);
            }}
          />
        );
      })}
      <style href="aceternal-sentence" precedence="default">{CSS}</style>
    </div>
  );
}

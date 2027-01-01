"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer, type ReactNode } from "react";

/*
  Admit: a ticket that can be shown to friends without giving it away. Pinch it, pull it shut or press it, and the part
  with the code folds in on itself, as paper does. The button below then shares the evening and not the code.
  React only.
*/

export type AdmitProps = {
  title: string;
  /** Small words above the title. */
  label?: string;
  /** What the code says when it is scanned, up to 106 letters. */
  code: string;
  /** The same for people, under it. */
  number?: string;
  date: string;
  time?: string;
  place?: string;
  /** Drawn behind the title, from edge to edge. */
  art?: ReactNode;
  /** Folded or not. Leave it out and the ticket remembers for itself. */
  folded?: boolean;
  defaultFolded?: boolean;
  onFoldedChange?: (folded: boolean) => void;
  /** Shares it yourself. Left out, it uses the share sheet of the device, or copies the words. */
  onShare?: (withCode: boolean) => void;
  /** Words on the button and on the strip that is left. */
  share?: string;
  shareFolded?: string;
  hidden?: string;
  copied?: string;
  /** Width, in px. It gets smaller when there is less room. */
  size?: number;
  /** Colours of the top, its words, and the paper. */
  color?: string;
  colorInk?: string;
  paper?: string;
  ink?: string;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
/** Heights as shares of the width: the part that folds, and the strip that is left of it. */
const MID = 51.6, STRIP = 11;
const CSS = `
.adm{container-type:inline-size;width:100%;max-width:var(--size);color:var(--ink);letter-spacing:-.014em;-webkit-user-select:none;user-select:none}
.adm-o{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:calc(${46.4 + MID + 25.4}cqw + 72px)}
.adm-t{position:relative;width:100%;border-radius:5.400cqw;cursor:grab;touch-action:pan-y;outline:none;filter:drop-shadow(0 .5px .5px #0000001f) drop-shadow(0 1.600cqw 2.400cqw #00000014);-webkit-tap-highlight-color:transparent}
.adm-t:active{cursor:grabbing}
.adm-t:focus-visible{outline:2px solid #2f6bff;outline-offset:5px}
.adm-h{position:relative;height:46.400cqw;box-sizing:border-box;padding:5.400cqw;border-radius:5.400cqw 5.400cqw 0 0;overflow:hidden;background:var(--color);color:var(--color-ink);-webkit-mask:var(--low);mask:var(--low);margin-bottom:-.5px}
.adm-h>*{position:relative}
.adm-h>.adm-a{position:absolute;inset:0}
.adm-a>*{display:block;width:100%;height:100%}
.adm-h p{margin:0;font-size:max(11px,3.300cqw);font-weight:550;opacity:.85}
.adm-h h3{position:absolute;left:5.400cqw;bottom:4.600cqw;max-width:62%;margin:0;font-size:11.400cqw;line-height:.98;font-weight:620;letter-spacing:-.055em;text-wrap:balance}
.adm-m{position:relative;height:calc((${MID} - ${MID - STRIP}*var(--f,0))*1cqw);perspective:150cqw;perspective-origin:50% 50%;touch-action:none;background:linear-gradient(90deg,#c9cac6,#dfe0dc 7% 93%,#c9cac6);-webkit-mask:var(--both);mask:var(--both)}
.adm-p{position:absolute;left:0;width:100%;height:${MID / 2 + 0.06}cqw;overflow:hidden;background:var(--paper);backface-visibility:hidden}
.adm-p1{top:0;transform-origin:50% 0;transform:rotateX(calc(var(--r,0)*-1deg))}
.adm-p2{bottom:0;transform-origin:50% 100%;transform:rotateX(calc(var(--r,0)*1deg))}
.adm-p::after{content:"";position:absolute;inset:0}
.adm-p1::after{background:linear-gradient(#1b1b1738,#1b1b178f);opacity:var(--s,0)}
.adm-p2::after{background:linear-gradient(#1b1b1766,#1b1b170a 62%);opacity:var(--s2,0)}
.adm-c{position:absolute;left:0;width:100%;height:${MID}cqw;display:grid;justify-items:center;align-content:center;gap:2.400cqw;font-size:max(10.5px,3.300cqw);font-variant-numeric:tabular-nums;letter-spacing:.06em;line-height:1.2}
.adm-p1 .adm-c{top:0}.adm-p2 .adm-c{bottom:0}
.adm-c svg{display:block;width:36.500cqw;height:36.500cqw}
.adm-c span{opacity:.66}
.adm-s{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:.5em;background:color-mix(in srgb,var(--paper) 96%,#4a5cff);font-size:max(12px,3.500cqw);font-weight:500;opacity:var(--e,0);visibility:hidden}
.adm-t[data-end] .adm-s{visibility:visible}
.adm-s span,.adm-s svg{opacity:var(--w,0);transform:translateY(calc((1 - var(--w,0))*40%))}
.adm-s svg{width:1.25em;height:1.25em}
.adm-b{position:relative;height:25.400cqw;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:1.800cqw;padding:0 5.400cqw;border-radius:0 0 5.400cqw 5.400cqw;background:var(--paper);-webkit-mask:var(--high);mask:var(--high);margin-top:-.5px;font-size:max(13px,4.300cqw);line-height:1.25}
.adm-b::before{content:"";position:absolute;left:5cqw;right:5cqw;top:0;border-top:max(1px,.4cqw) dashed color-mix(in srgb,var(--ink) 20%,var(--paper))}
.adm-b div{display:flex;justify-content:space-between;gap:12px;font-weight:620;white-space:nowrap}
.adm-b p{margin:0;font-size:max(12px,3.500cqw);opacity:.66;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.adm-k{position:relative;flex:none;height:48px;margin-top:24px;padding:0;border:0;border-radius:24px;background:#111113;color:#fff;font:inherit;font-size:15px;font-weight:560;letter-spacing:-.012em;cursor:pointer;overflow:hidden;outline-offset:3px;outline-color:#2f6bff;transition:width .5s ${SPRING},scale .3s ${SPRING};-webkit-tap-highlight-color:transparent}
.adm-k:active{scale:.965}
.adm-k>svg{position:absolute;left:20px;top:14.500px;width:19px;height:19px}
.adm-k>span{position:absolute;left:46px;top:0;padding-right:22px;line-height:48px;white-space:nowrap;transition:transform .45s ${SPRING},opacity .2s}
.adm-k>span[data-off="1"]{transform:translateY(60%);opacity:0}
.adm-k>span[data-off="-1"]{transform:translateY(-60%);opacity:0}
.adm-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
`;
/** The bites out of its sides, where it is perforated. */
const bite = (y: string) => ["0", "100%"].map((x) => `radial-gradient(circle 2.300cqw at ${x} ${y},#0000 96%,#000)`);
const MASKS = { "--low": bite("100%").join(), "--high": bite("0").join(), "--both": [...bite("0"), ...bite("100%")].join() };

/* A code that can be scanned. Bytes, medium correction, up to 41 squares wide. */
const WORDS = [26, 44, 70, 100, 134, 172], FIX = [10, 16, 26, 18, 24, 16], BLOCKS = [1, 1, 1, 2, 2, 4];
function qr(text: string) {
  const bytes = [...new TextEncoder().encode(text)];
  let v = WORDS.findIndex((w, i) => w - FIX[i]! * BLOCKS[i]! >= bytes.length + 2);
  if (v < 0) { v = 5; bytes.length = 106; }
  const size = 21 + v * 4, room = WORDS[v]! - FIX[v]! * BLOCKS[v]!;
  const bits = [0, 1, 0, 0], put = (n: number, l: number) => { for (let i = l - 1; i >= 0; i--) bits.push((n >> i) & 1); };
  put(bytes.length, 8);
  bytes.forEach((b) => put(b, 8));
  put(0, 4);
  const data = Array.from({ length: Math.ceil(bits.length / 8) }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b, n) => a | (b << (7 - n)), 0)).slice(0, room);
  for (let i = 0; data.length < room; i++) data.push(i % 2 ? 17 : 236);
  // Reed and Solomon, over the field of 256.
  const mul = (a: number, b: number) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >> 7) * 285); z ^= ((b >> i) & 1) * a; } return z; };
  const n = FIX[v]!, gen = Array<number>(n).fill(0);
  gen[n - 1] = 1;
  for (let i = 0, r = 1; i < n; i++, r = mul(r, 2)) for (let j = 0; j < n; j++) gen[j] = mul(gen[j]!, r) ^ (gen[j + 1] ?? 0);
  const len = room / BLOCKS[v]!, parts = Array.from({ length: BLOCKS[v]! }, (_, i) => data.slice(i * len, i * len + len));
  const fixes = parts.map((p) => { const out = Array<number>(n).fill(0); for (const b of p) { const f = b ^ out.shift()!; out.push(0); gen.forEach((c, i) => { out[i]! ^= mul(c, f); }); } return out; });
  const all: number[] = [];
  for (let i = 0; i < len; i++) parts.forEach((p) => all.push(p[i]!));
  for (let i = 0; i < n; i++) fixes.forEach((p) => all.push(p[i]!));

  const on = Array.from({ length: size }, () => Array<boolean>(size).fill(false)), used = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (x: number, y: number, d: boolean) => { if (x >= 0 && y >= 0 && x < size && y < size) { on[y]![x] = d; used[y]![x] = true; } };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const eye = (cx: number, cy: number, r: number) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, r === 4 ? d !== 2 && d !== 4 : d !== 1); } };
  eye(3, 3, 4); eye(size - 4, 3, 4); eye(3, size - 4, 4);
  if (v) eye(size - 7, size - 7, 2);
  const format = (mask: number) => {
    let r = mask;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537);
    const f = ((mask << 10) | r) ^ 0x5412, bit = (i: number) => ((f >> i) & 1) === 1;
    for (let i = 0; i < 6; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  format(0);
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let k = 0; k < size; k++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - k : k; if (!used[y]![x]) { on[y]![x] = i < all.length * 8 && ((all[i >> 3]! >> (7 - (i & 7))) & 1) === 1; i++; } }
  }
  // Of the eight patterns, the one that leaves the fewest long runs and blocks.
  const rule = [(x: number, y: number) => (x + y) % 2, (_: number, y: number) => y % 2, (x: number) => x % 3, (x: number, y: number) => (x + y) % 3, (x: number, y: number) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x: number, y: number) => ((x * y) % 2) + ((x * y) % 3), (x: number, y: number) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x: number, y: number) => (((x + y) % 2) + ((x * y) % 3)) % 2];
  const flip = (m: number) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!used[y]![x] && rule[m]!(x, y) === 0) on[y]![x] = !on[y]![x]; };
  const cost = () => {
    let c = 0;
    for (const at of [(a: number, b: number) => on[a]![b]!, (a: number, b: number) => on[b]![a]!]) for (let a = 0; a < size; a++) for (let b = 1, run = 1; b <= size; b++) { if (b < size && at(a, b) === at(a, b - 1)) run++; else { if (run > 4) c += run - 2; run = 1; } }
    for (let y = 1; y < size; y++) for (let x = 1; x < size; x++) if (on[y]![x] === on[y - 1]![x] && on[y]![x] === on[y]![x - 1] && on[y]![x] === on[y - 1]![x - 1]) c += 3;
    return c;
  };
  let best = 0, low = Infinity;
  for (let m = 0; m < 8; m++) { flip(m); format(m); const c = cost(); if (c < low) { low = c; best = m; } flip(m); }
  flip(best); format(best);
  return { size, path: on.flatMap((row, y) => row.map((d, x) => (d ? `M${x} ${y}h1.030v1.030h-1.030z` : ""))).join("") };
}

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", "aria-hidden": true } as const;

export function Admit({ title, label, code, number, date, time, place, art, folded, defaultFolded = false, onFoldedChange, onShare, share = "Share ticket", shareFolded = "Share without code", hidden = "Code hidden", copied = "Copied", size = 340, color = "#2721b4", colorInk = "#ffffff", paper = "#ffffff", ink = "#17171a", className, style }: AdmitProps) {
  const card = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const [own, setOwn] = useState(defaultFolded);
  const [done, setDone] = useState(false);
  const [wide, setWide] = useState<number>();
  const on = folded ?? own;
  const s = useRef({ f: on ? 1 : 0, v: 0, to: on ? 1 : 0, held: false, raf: 0, last: 0 });
  const print = useMemo(() => qr(code), [code]);

  const draw = () => {
    const el = card.current!, { f } = s.current, F = Math.max(-0.04, Math.min(1.04, f)), h = MID - (MID - STRIP) * F;
    const r = (Math.acos(Math.min(1, h / MID)) * 180) / Math.PI, ease = (a: number, b: number) => { const t = Math.max(0, Math.min(1, (f - a) / (b - a))); return t * t * (3 - 2 * t); };
    el.style.setProperty("--f", F.toFixed(4));
    el.style.setProperty("--r", r.toFixed(2));
    el.style.setProperty("--s", Math.min(1, Math.sin((r * Math.PI) / 180) * 1.05).toFixed(3));
    el.style.setProperty("--s2", ease(0.25, 0.9).toFixed(3));
    el.style.setProperty("--e", ease(0.84, 0.97).toFixed(3));
    el.style.setProperty("--w", ease(0.93, 1).toFixed(3));
    el.toggleAttribute("data-end", f > 0.84);
  };
  const wake = () => {
    const q = s.current;
    if (q.raf) return;
    q.last = performance.now();
    const step = (t: number) => {
      const dt = Math.min(0.033, (t - q.last) / 1000 || 0.016);
      q.last = t;
      if (!q.held) {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) { q.f = q.to; q.v = 0; }
        for (let i = 0; i < 4; i++) { q.v += ((q.to - q.f) * 120 - q.v * 20) * (dt / 4); q.f += q.v * (dt / 4); }
      }
      const rest = !q.held && Math.abs(q.to - q.f) < 0.0006 && Math.abs(q.v) < 0.004;
      if (rest) { q.f = q.to; q.v = 0; }
      draw();
      q.raf = rest || q.held ? 0 : requestAnimationFrame(step);
    };
    q.raf = requestAnimationFrame(step);
  };
  useBefore(() => { s.current.to = on ? 1 : 0; if (s.current.f === s.current.to) draw(); else wake(); }, [on]);
  useEffect(() => { const q = s.current; return () => { cancelAnimationFrame(q.raf); q.raf = 0; }; }, []);
  useBefore(() => {
    const fit = () => setWide(46 + (button.current?.querySelector<HTMLElement>("span:not([data-off])")?.offsetWidth ?? 120));
    fit();
    void document.fonts?.ready.then(fit);
  }, [on, done, share, shareFolded, copied]);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1700); return () => clearTimeout(t); }, [done]);

  const set = (v: boolean) => {
    s.current.to = v ? 1 : 0;
    wake();
    if (v === on) return;
    navigator.vibrate?.(8);
    setDone(false);
    setOwn(v);
    onFoldedChange?.(v);
  };

  // Two fingers pinch it, and one pointer pulls it shut from below.
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const hand = useRef<{ from: number; at: number; f: number; pinch: boolean; moved: boolean; t: number; v: number } | null>(null);
  const apart = () => { const [a, b] = [...fingers.current.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
  const grip = () => {
    const all = fingers.current, pinch = all.size > 1, at = pinch ? apart() : [...all.values()][0]!.y;
    hand.current = { from: at, at, f: s.current.f, pinch, moved: hand.current?.moved ?? false, t: performance.now(), v: 0 };
  };
  const down = (e: RPointer<HTMLDivElement>) => {
    if (e.button || fingers.current.size > 1) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size === 1) hand.current = null;
    grip();
  };
  const move = (e: RPointer<HTMLDivElement>) => {
    const p = fingers.current.get(e.pointerId), h = hand.current, q = s.current;
    if (!p || !h) return;
    p.x = e.clientX; p.y = e.clientY;
    const at = h.pinch ? apart() : p.y, far = ((MID - STRIP) / 100) * e.currentTarget.offsetWidth;
    if (!h.moved) { if (Math.abs(at - h.from) < 5) return; h.moved = true; h.from = at; }
    if (!q.held) { q.held = true; if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId); }
    const was = q.f, raw = h.f + (h.from - at) / far, t = performance.now();
    q.f = raw < 0 ? -0.04 * (1 - Math.exp(raw * 4)) : raw > 1 ? 1 + 0.03 * (1 - Math.exp((1 - raw) * 4)) : raw;
    h.v = h.v * 0.6 + ((q.f - was) / Math.max(1, t - h.t)) * 400;
    h.t = t;
    draw();
  };
  const up = (e: RPointer<HTMLDivElement>) => {
    const h = hand.current, q = s.current;
    if (!fingers.current.delete(e.pointerId) || !h) return;
    if (fingers.current.size) { grip(); return; }
    hand.current = null;
    q.held = false;
    if (!h.moved) { if (e.type === "pointerup") set(!on); return; }
    q.v = performance.now() - h.t > 90 ? 0 : Math.max(-8, Math.min(8, h.v));
    set(q.f + q.v * 0.14 > 0.5);
  };
  // A pinch on a trackpad arrives as a wheel with the control key.
  const pinch = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => {
    let t = 0;
    pinch.current = (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const q = s.current;
      q.held = true; q.v = 0;
      q.f = Math.max(0, Math.min(1, q.f + e.deltaY * 0.012));
      draw();
      clearTimeout(t);
      t = window.setTimeout(() => { q.held = false; set(q.f > 0.5); }, 140);
    };
  });
  useEffect(() => { const el = card.current!, f = (e: WheelEvent) => pinch.current(e); el.addEventListener("wheel", f, { passive: false }); return () => el.removeEventListener("wheel", f); }, []);

  const key = (e: KeyboardEvent) => { const v = { Enter: !on, " ": !on, ArrowUp: true, ArrowDown: false }[e.key]; if (v !== undefined) { e.preventDefault(); set(v); } };
  const give = async () => {
    if (onShare) return onShare(!on);
    const text = [title, [date, time].filter(Boolean).join(", "), place, on ? "" : number ?? code].filter(Boolean).join("\n");
    try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title, text }); else { await navigator.clipboard.writeText(text); setDone(true); } } catch { /* put away again */ }
  };

  const face = <div className="adm-c"><svg viewBox={`0 0 ${print.size} ${print.size}`} aria-hidden><path d={print.path} fill={ink} /></svg>{number ? <span>{number}</span> : null}</div>;
  const at = done ? 2 : on ? 1 : 0;
  return (
    <div className={className ? `adm ${className}` : "adm"} style={{ "--size": `${size}px`, "--color": color, "--color-ink": colorInk, "--paper": paper, "--ink": ink, ...MASKS, ...style } as CSSProperties}>
      <style href="admit" precedence="default">{CSS + `.adm-h,.adm-b{-webkit-mask-composite:source-in;mask-composite:intersect}.adm-m{-webkit-mask-composite:source-in;mask-composite:intersect}`}</style>
      <div className="adm-o">
        <div ref={card} className="adm-t" role="button" tabIndex={0} aria-pressed={on} aria-label={`${title}, ${date}${time ? `, ${time}` : ""}${place ? `, ${place}` : ""}. Hide the code`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onDragStart={(e) => e.preventDefault()}>
          <div className="adm-h"><div className="adm-a" aria-hidden>{art}</div>{label ? <p>{label}</p> : null}<h3>{title}</h3></div>
          <div className="adm-m" aria-hidden>
            <div className="adm-p adm-p1">{face}</div>
            <div className="adm-p adm-p2">{face}</div>
            <div className="adm-s"><svg {...line}><path d="M10.600 6.200A9.600 9.600 0 0 1 12 6.100c5.200 0 8.700 4.400 9.500 5.900a14 14 0 0 1-2.600 3.300M6.300 7.700A14.500 14.500 0 0 0 2.500 12c.8 1.500 4.300 5.900 9.500 5.900 1.700 0 3.200-.5 4.500-1.200M9.900 9.900a3 3 0 0 0 4.200 4.200M4 4l16 16" /></svg><span>{hidden}</span></div>
          </div>
          <div className="adm-b"><div><span>{date}</span><span>{time}</span></div>{place ? <p>{place}</p> : null}</div>
        </div>
        <button ref={button} type="button" className="adm-k" style={{ width: wide }} onClick={give} aria-label={on ? shareFolded : share}>
          <svg {...line}><path d="M12 15V3.500M8 7l4-4 4 4M8 10.500H6.500a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.500a2 2 0 0 0-2-2H16" /></svg>
          {[share, shareFolded, copied].map((w, i) => <span key={i} aria-hidden data-off={i === at ? undefined : i < at ? -1 : 1}>{w}</span>)}
        </button>
      </div>
      <span className="adm-v" role="status">{done ? copied : on ? hidden : ""}</span>
    </div>
  );
}

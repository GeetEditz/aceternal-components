"use client";

/*
  Pocket: a card in a sewn pocket. Tap it, or pull it out by hand, and the pocket gives way and folds down into its seam.
  The eye rolls the secret part of the card into view.

  The idea comes from Card Folder on beUI. This is an independent version, with no code of theirs.
  Self-contained: React only. The card is yours; sizes inside it can use var(--u), a 400th of the pocket's width.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type PocketProps = {
  /** The card. A function is told whether the secret is showing. */
  children: ReactNode | ((shown: boolean) => ReactNode);
  /** Sewn on the label, and used for screen readers. */
  title: string;
  /** Second line on the label. A function is told whether the secret is showing. */
  note?: ReactNode | ((shown: boolean) => ReactNode);
  /** What the pocket is made of. */
  weave?: "denim" | "leather" | "cord";
  /** Colour of the cloth. */
  cloth?: string;
  /** Colour of the thread. */
  thread?: string;
  /** Colour of the sewn-on label, and of the text on it. */
  tag?: string;
  ink?: string;
  /** Whether the card is out. Leave it out and the pocket remembers. */
  open?: boolean;
  /** Start with the card out. */
  defaultOpen?: boolean;
  /** Called when the card goes out or back in. */
  onOpenChange?: (open: boolean) => void;
  /** Whether the secret shows. Leave it out and the pocket remembers. */
  shown?: boolean;
  /** Start with the secret showing. */
  defaultShown?: boolean;
  /** Called when the eye is pressed. */
  onShownChange?: (shown: boolean) => void;
  words?: { open: string; close: string; show: string; hide: string };
  className?: string;
  style?: CSSProperties;
};

const WORDS = { open: "Take out", close: "Put back", show: "Show the code", hide: "Hide the code" };

const CSS = `
.pkt{position:relative;width:100%;max-width:400px;aspect-ratio:400/350;container-type:inline-size;font-family:inherit;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.pkt-in{--u:.25cqw;position:absolute;inset:0;perspective:calc(var(--u)*1100)}
.pkt svg{display:block}
.pkt-l{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.pkt-c{all:unset;box-sizing:border-box;position:absolute;left:6%;top:0;width:88%;aspect-ratio:352/222;cursor:grab;touch-action:pan-y;border-radius:calc(var(--u)*16);will-change:transform;font-size:calc(var(--u)*16)}
.pkt-c:active{cursor:grabbing}
.pkt-c:focus-visible{outline:3px solid var(--pkt-t);outline-offset:3px}
.pkt-f{position:absolute;inset:0;overflow:hidden;border-radius:inherit;box-shadow:0 calc(var(--u)*1) calc(var(--u)*2) rgb(0 0 0/.2),0 calc(var(--u)*14) calc(var(--u)*28) calc(var(--u)*-10) rgb(0 0 0/.4)}
.pkt-s{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at var(--x,30%) var(--y,0%),rgb(255 255 255/.34),transparent 46%);opacity:var(--s,0)}
.pkt-g{position:absolute;left:50%;top:0;width:calc(var(--u)*300);height:calc(var(--u)*66);margin-left:calc(var(--u)*-150);box-sizing:border-box;padding:0 calc(var(--u)*66) 0 calc(var(--u)*18);display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u)*3);background:var(--pkt-g);color:var(--pkt-i);border-radius:calc(var(--u)*5);pointer-events:none;transform-origin:50% 100%;box-shadow:0 1px 2px rgb(0 0 0/.35)}
.pkt-g::after{content:"";position:absolute;inset:calc(var(--u)*4.5);border:max(1.2px,calc(var(--u)*1.5)) dashed color-mix(in srgb,var(--pkt-i) 34%,transparent);border-radius:calc(var(--u)*3)}
.pkt-g b{font-size:max(15px,calc(var(--u)*18));line-height:1.15;font-weight:750;letter-spacing:-.025em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pkt-g span{font-size:max(14px,calc(var(--u)*15));line-height:1.2}
.pkt-e{all:unset;box-sizing:border-box;position:absolute;left:calc(var(--u)*318);top:0;width:44px;height:44px;margin:-22px 0 0 -22px;display:grid;place-items:center;border-radius:50%;cursor:pointer;color:var(--pkt-i);z-index:2}
.pkt-e::before{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--pkt-g);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--pkt-i) 22%,transparent);transition:background .2s}
.pkt-e:hover::before{background:color-mix(in srgb,var(--pkt-i) 10%,var(--pkt-g))}
.pkt-e:focus-visible{outline:3px solid var(--pkt-t);outline-offset:0}
.pkt-e svg{position:relative;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pkt-e line{stroke-dasharray:26;transition:stroke-dashoffset .3s}
.pkt-r{display:inline-flex;font-variant-numeric:tabular-nums}
.pkt-r i{display:grid;overflow:hidden;font-style:normal;height:1.2em;line-height:1.2em;text-align:center}
.pkt-r i>i{grid-area:1/1;transition:transform .5s cubic-bezier(.3,1.35,.5,1),opacity .25s;transition-delay:calc(var(--n)*28ms)}
@media(prefers-reduced-motion:reduce){.pkt-r i>i,.pkt-e line{transition-duration:.01ms;transition-delay:0s}}
`;

/** Text that rolls between dots and what it says. The last `keep` characters always show. */
export function Secret({ children, shown, keep = 0 }: { children: string; shown: boolean; keep?: number }) {
  const all = [...children];
  return (
    <span className="pkt-r">
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{shown ? children : `Hidden${keep ? `, ends in ${all.slice(-keep).join("")}` : ""}`}</span>
      {all.map((c, i) => (c === " " ? <i key={i} aria-hidden style={{ width: ".4em" }} /> : i >= all.length - keep ? <i key={i} aria-hidden>{c}</i> : (
        <i key={i} aria-hidden style={{ "--n": i } as CSSProperties}>
          <i style={{ transform: shown ? "none" : "translateY(105%)", opacity: shown ? 1 : 0 }}>{c}</i>
          <i style={{ transform: shown ? "translateY(-105%)" : "none", opacity: shown ? 0 : 1 }}>•</i>
        </i>
      )))}
    </span>
  );
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const f = (n: number) => n.toFixed(1);

/** The front of the pocket. q: 0 full, 1 folded down. sag: how far the mouth hangs. d: how far inside the edge. */
function cut(q: number, sag: number, wide: number, d = 0) {
  const top = mix(172, 284, q) + d;
  const x = mix(10, 16, q) - wide + d;
  const low = mix(321, 333, q) - d;
  const tip = mix(346, 341, q) - d;
  const lean = mix(5, -3, q);
  const r = mix(12, 14, q);
  const X = 400 - x;
  const near = low + ((tip - low) * r * 1.3) / (200 - x); // the bottom edge runs straight to the point
  const soft = tip - ((tip - low) * 30) / (200 - x);
  const y1 = f(mix(top, low, 0.35)), y2 = f(mix(top, low, 0.65));
  return `M${f(x)} ${f(top)}Q200 ${f(top + sag * 2)} ${f(X)} ${f(top)}C${f(X + wide)} ${y1} ${f(X - lean + wide)} ${y2} ${f(X - lean)} ${f(low - r)}Q${f(X - lean)} ${f(low)} ${f(X - lean - r * 1.3)} ${f(near)}L230 ${f(soft)}Q200 ${f(tip)} 170 ${f(soft)}L${f(x + lean + r * 1.3)} ${f(near)}Q${f(x + lean)} ${f(low)} ${f(x + lean)} ${f(low - r)}C${f(x + lean - wide)} ${y2} ${f(x - wide)} ${y1} ${f(x)} ${f(top)}Z`;
}
const hem = (q: number, sag: number, wide: number, down: number) => { const t = mix(172, 284, q) + down * mix(1, 0.55, q), x = mix(10, 16, q) - wide + 9; return `M${f(x)} ${f(t)}Q200 ${f(t + sag * 2)} ${f(400 - x)} ${f(t)}`; };

export function Pocket({ children, title, note, weave = "denim", cloth = "#2f4f86", thread = "#f0a23c", tag = "#fbf3e2", ink = "#1c1a17", open, defaultOpen = false, onOpenChange, shown, defaultShown = false, onShownChange, words = WORDS, className, style }: PocketProps) {
  const id = `pkt${useId().replace(/[^\w-]/g, "")}`;
  const root = useRef<HTMLDivElement>(null);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [ownShown, setOwnShown] = useState(defaultShown);
  const out = open ?? ownOpen;
  const seen = shown ?? ownShown;
  const engine = useRef<{ to: (out: boolean) => void; pull: (p: number | null) => void; tilt: (x: number, y: number, on: boolean) => void } | null>(null);
  const hand = useRef<{ y: number; from: number; moved: boolean; v: number; at: number; last: number; k: number } | null>(null);
  const skip = useRef(false);
  const first = useRef(out);

  const setOpen = (v: boolean) => { if (open === undefined) setOwnOpen(v); onOpenChange?.(v); if (open !== undefined) engine.current?.to(open); };
  const setShown = () => { if (shown === undefined) setOwnShown(!seen); onShownChange?.(!seen); };

  useEffect(() => {
    const el = root.current!;
    const $ = <E extends Element>(s: string) => el.querySelector<E>(s)!;
    const all = (s: string) => [...el.querySelectorAll<SVGPathElement>(s)];
    const card = $<HTMLElement>(".pkt-c"), label = $<HTMLElement>(".pkt-g"), eye = $<HTMLElement>(".pkt-e"), face = $<HTMLElement>(".pkt-f");
    const front = all("[data-k=front]"), back = all("[data-k=back]"), seam = all("[data-k=seam]"), seam2 = all("[data-k=seam2]"), hemA = all("[data-k=hema]"), hemB = all("[data-k=hemb]"), folds = all("[data-k=fold]"), pins = all("[data-k=pin]"), lip = all("[data-k=lip]");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Springs: the card, the cloth (which follows, and wobbles more), and the tilt.
    const p = { x: first.current ? 1 : 0, v: 0, to: first.current ? 1 : 0 };
    const q = { x: p.x, v: 0 };
    const rx = { x: 0, v: 0, to: 0 }, ry = { x: 0, v: 0, to: 0 }, peek = { x: 0, v: 0, to: 0 };
    let held = false, raf = 0, last = 0;
    const step = (s: { x: number; v: number }, to: number, k: number, c: number, dt: number) => { s.v += (k * (to - s.x) - c * s.v) * dt; s.x += s.v * dt; };

    const draw = () => {
      const g = clamp(q.x, -0.06, 1.07), sag = mix(5, 2, g) + clamp(p.v * 1.6, -5, 9), wide = Math.sin(clamp(g) * Math.PI) * 7 + clamp(q.v * 0.9, -4, 6);
      const d = cut(g, sag, wide);
      front.forEach((e) => e.setAttribute("d", d));
      back.forEach((e) => e.setAttribute("d", cut(g, -sag * 0.6, wide, -1)));
      seam.forEach((e) => e.setAttribute("d", cut(g, sag, wide, 9)));
      seam2.forEach((e) => { e.setAttribute("d", cut(g, sag, wide, 15)); e.style.opacity = f(clamp(1 - g * 2.4)); });
      lip.forEach((e) => { e.setAttribute("d", hem(g, sag, wide, 0)); e.style.opacity = f(clamp(1.6 - g * 2)); });
      hemA.forEach((e) => e.setAttribute("d", hem(g, sag, wide, 24)));
      hemB.forEach((e) => { e.setAttribute("d", hem(g, sag, wide, 30)); e.style.opacity = f(clamp(1 - g * 2.4)); });
      const top = mix(172, 284, g), tall = 340 - top;
      folds.forEach((e, i) => { const y = top + tall * (0.42 + i * 0.2), b = (i % 2 ? -1 : 1) * 5; e.setAttribute("d", `M${28 + i * 16} ${f(y)}C120 ${f(y + b)} 280 ${f(y - b)} ${372 - i * 16} ${f(y + 1)}`); e.style.opacity = (clamp((g - 0.25) * 1.5) * 0.55).toFixed(2); });
      pins.forEach((e, i) => e.setAttribute("transform", `translate(${f(i ? 400 - 27 + wide * 0.7 : 27 - wide * 0.7)} ${f(top + mix(17, 13, g))})`));
      const lab = clamp(1 - g * 1.75);
      label.style.transform = `translateY(calc(var(--u)*${f(top + mix(42, 14, clamp(g)) + sag)})) scaleY(${Math.max(0.02, lab).toFixed(3)})`;
      label.style.opacity = clamp((lab - 0.3) * 2).toFixed(2);
      eye.style.transform = `translateY(calc(var(--u)*${f(mix(top + 75 + sag, top + 29, clamp(g)))}))`;
      const y = mix(92, 14, p.x) - peek.x * 9;
      card.style.transform = `translateY(calc(var(--u)*${f(y)})) rotateX(${f(rx.x)}deg) rotateY(${f(ry.x)}deg) rotate(${f(clamp(p.v * 0.35, -1.6, 1.6))}deg)`;
      face.style.setProperty("--s", clamp(p.x * (Math.abs(rx.x) + Math.abs(ry.x)) * 0.14).toFixed(2));
    };
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
      last = now;
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        if (held) { const o = p.x; p.x += (p.to - p.x) * Math.min(1, h * 60); p.v = p.v * 0.8 + ((p.x - o) / h) * 0.2; } else step(p, p.to, 210, 21, h);
        const e = clamp(p.x);
        step(q, held ? e * e * (3 - 2 * e) : p.to, held ? 420 : 170, held ? 30 : 16.5, h);
        step(rx, rx.to, 160, 18, h); step(ry, ry.to, 160, 18, h); step(peek, peek.to, 260, 18, h);
      }
      draw();
      const rest = !held && [[p.x - p.to, p.v], [q.x - p.to, q.v], [rx.x - rx.to, rx.v], [ry.x - ry.to, ry.v], [peek.x - peek.to, peek.v]].every(([a, v]) => Math.abs(a!) < 0.002 && Math.abs(v!) < 0.02);
      if (rest) { p.x = q.x = p.to; p.v = q.v = 0; draw(); raf = 0; } else raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    engine.current = {
      to(v) { held = false; p.to = v ? 1 : 0; if (v) peek.to = 0; else { rx.to = ry.to = 0; } if (still) { p.x = q.x = p.to; draw(); } else wake(); },
      pull(v) { held = v !== null; if (v !== null) p.to = v; if (still) { p.x = q.x = p.to; draw(); } else wake(); },
      tilt(x, y, on) {
        if (still) return;
        peek.to = on && p.to === 0 ? 1 : 0;
        const go = on && p.to === 1 && !held;
        rx.to = go ? (0.5 - y) * 9 : 0; ry.to = go ? (x - 0.5) * 12 : 0;
        face.style.setProperty("--x", `${f(x * 100)}%`); face.style.setProperty("--y", `${f(y * 100)}%`);
        wake();
      },
    };
    draw();
    return () => { cancelAnimationFrame(raf); engine.current = null; };
  }, []);

  useEffect(() => { engine.current?.to(out); }, [out]);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    skip.current = false;
    if (e.pointerType === "touch" || e.button) return; // a finger scrolls the page, and taps
    hand.current = { y: e.clientY, from: out ? 1 : 0, moved: false, v: 0, at: e.timeStamp, last: e.clientY, k: (78 * root.current!.clientWidth) / 400 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const h = hand.current;
    if (h) {
      const dy = h.y - e.clientY;
      if (Math.abs(dy) > 4) h.moved = true;
      if (!h.moved) return;
      h.v = h.v * 0.6 + ((h.last - e.clientY) / Math.max(1, e.timeStamp - h.at)) * 0.4;
      h.last = e.clientY; h.at = e.timeStamp;
      const raw = h.from + dy / h.k;
      engine.current?.pull(raw > 1 ? 1 + (raw - 1) * 0.16 : raw < 0 ? raw * 0.16 : raw);
      return;
    }
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    engine.current?.tilt(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height), true);
  };
  const up = (e: PointerEvent<HTMLButtonElement>) => {
    const h = hand.current;
    hand.current = null;
    if (!h?.moved) return;
    skip.current = true; // the click that follows is not a tap
    const at = h.from + (h.y - e.clientY) / h.k;
    const v = e.timeStamp - h.at < 80 ? h.v : 0;
    const next = v > 0.35 ? true : v < -0.35 ? false : at > 0.5;
    engine.current?.to(next);
    if (next !== out) setOpen(next);
  };

  const line = { fill: "none", stroke: thread, strokeWidth: 2.6, strokeLinecap: "round", strokeDasharray: weave === "leather" ? "10 7" : "8 5" } as const;
  const say = (v: ReactNode | ((s: boolean) => ReactNode)) => (typeof v === "function" ? v(seen) : v);
  return (
    <div ref={root} className={`pkt${className ? ` ${className}` : ""}`} style={{ "--pkt-t": thread, "--pkt-g": tag, "--pkt-i": ink, ...style } as CSSProperties}>
      <style href="aceternal-pocket" precedence="default">{CSS}</style>
      <div className="pkt-in">
        <svg className="pkt-l" viewBox="0 0 400 350" aria-hidden>
          <path data-k="back" style={{ fill: `color-mix(in srgb,${cloth} 52%,#000)` }} />
        </svg>
        <button type="button" className="pkt-c" aria-expanded={out} aria-label={`${out ? words.close : words.open}: ${title}`}
          onClick={() => { if (skip.current) skip.current = false; else setOpen(!out); }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { hand.current = null; engine.current?.to(out); }}
          onPointerLeave={() => engine.current?.tilt(0.5, 0.5, false)}>
          <span className="pkt-f" style={{ display: "block" }}>{say(children)}<span className="pkt-s" /></span>
        </button>
        <svg className="pkt-l" viewBox="0 0 400 350" aria-hidden>
          <defs>
            <clipPath id={`${id}s`}><rect x="24" y="0" width="352" height="350" /></clipPath>
            <clipPath id={`${id}c`}><path data-k="front" /></clipPath>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".26" /></linearGradient>
            <pattern id={`${id}w`} width={weave === "cord" ? 9 : 4} height={weave === "cord" ? 400 : 4} patternUnits="userSpaceOnUse" patternTransform={weave === "denim" ? "rotate(38)" : undefined}>
              {weave === "denim" ? <><path d="M0 1H4" stroke="#fff" strokeOpacity=".2" strokeWidth="1.1" /><path d="M1 3H3" stroke="#000" strokeOpacity=".22" strokeWidth="1" /></> : weave === "cord" ? <><path d="M1.5 0V400" stroke="#000" strokeOpacity=".3" strokeWidth="2.4" /><path d="M5.6 0V400" stroke="#fff" strokeOpacity=".15" strokeWidth="2.6" /></> : <path d="M0 0h1M2 2h1" stroke="#000" strokeOpacity=".1" strokeWidth="1" />}
            </pattern>
          </defs>
          <g clipPath={`url(#${id}s)`}><path data-k="lip" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="8" /></g>
          <path data-k="front" fill={cloth} />
          <path data-k="front" fill={`url(#${id}w)`} />
          <path data-k="front" fill={`url(#${id}g)`} />
          <g clipPath={`url(#${id}c)`}>
            <path data-k="front" fill="none" stroke="#fff" strokeOpacity={weave === "denim" ? 0.22 : 0.12} strokeWidth="6" />
            {[0, 1, 2].map((i) => <g key={i}><path data-k="fold" fill="none" stroke="#000" strokeWidth="7" strokeOpacity=".5" strokeLinecap="round" /></g>)}
          </g>
          <path data-k="seam" {...line} /><path data-k="seam2" {...line} />
          <path data-k="hema" {...line} /><path data-k="hemb" {...line} />
          {[0, 1].map((i) => <g key={i} data-k="pin"><circle r="7.5" cy="1.2" fill="#000" opacity=".35" /><circle r="7" fill="#b9683a" /><circle r="7" fill="none" stroke="#7a3f1f" strokeWidth="1.2" /><circle r="3.2" fill="#e9a878" /><circle r="1.4" cx="-1" cy="-1" fill="#ffe2c9" /></g>)}
        </svg>
        <div className="pkt-g" aria-hidden={out}><b>{title}</b>{note ? <span>{say(note)}</span> : null}</div>
        <button type="button" className="pkt-e" aria-pressed={seen} aria-label={seen ? words.hide : words.show} onClick={setShown}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /><line x1="4" y1="4" x2="20" y2="20" style={{ strokeDashoffset: seen ? 0 : 26 }} /></svg>
        </button>
      </div>
    </div>
  );
}

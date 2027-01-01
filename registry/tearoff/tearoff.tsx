"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer, type ReactNode, type RefObject } from "react";

/*
  Tearoff: the paper calendar on the kitchen wall. Pull at the page and it curls up towards you; pull on and it comes
  off along the top, hangs from your finger and falls when you let go. Under it is tomorrow. A press does it too.
  React only.
*/

export type TearoffProps = {
  /** The day on top. */
  value?: Date;
  defaultValue?: Date;
  onChange?: (day: Date) => void;
  /** Draws a page. Leave it out for weekday, number and month. */
  page?: (day: Date) => ReactNode;
  /** Small words at the foot of a page: a name day, an appointment. */
  note?: (day: Date) => ReactNode;
  /** Language of the words, such as "en-GB" or "de". */
  locale?: string;
  /** Width of the block, in px. It gets smaller when there is less room. */
  size?: number;
  paper?: string;
  ink?: string;
  /** Colour of Sundays. */
  red?: string;
  /** Colour of the bar that holds the pages. */
  bar?: string;
  className?: string;
  style?: CSSProperties;
};

type Sheet = { id: number; day: Date; torn: boolean; back?: boolean };

/** The page is bent out of this many strips. */
const N = 14;
/** How much each one is bent against the one above, in degrees. Most near the bottom, where it is held. */
const BEND = Array.from({ length: N + 1 }, (_, i) => (i ? 15.5 * (i / N) ** 1.15 : 3));
/** How dark the paper is there: the further it leans out of the light, the darker. */
const dim = (i: number) => (0.2 * Math.sin(Math.min(Math.PI / 2, (BEND.slice(0, i).reduce((a, b) => a + b, 0) / 180) * Math.PI))).toFixed(3);
/** How far to pull before it gives, as a share of the width. */
const GIVE = 0.62;
/** Where the paper came apart: the same edge on the page and on what is left of it. */
const EDGE = Array.from({ length: 41 }, (_, i) => [i * 2.5, 42 + 30 * Math.sin(i * 1.7) * Math.sin(i * 0.6 + 1) + (i % 3) * 9] as const);
const STUB = `polygon(0 0,100% 0,${[...EDGE].reverse().map(([x, y]) => `${x}% ${y.toFixed(1)}%`).join()})`;
const TORN = `polygon(${EDGE.map(([x, y]) => `${x}% calc(${(y / 100).toFixed(3)}*var(--u)*2.200)`).join()},100% 101%,0 101%)`;
const CSS = `
.tof{container-type:inline-size;position:relative;width:100%;max-width:var(--size);--t:calc(109.800cqw/${N});-webkit-user-select:none;user-select:none}
.tof-b{--u:1cqw;position:relative;height:118cqw;perspective:340cqw;perspective-origin:50% 30%;cursor:grab;touch-action:none;outline:none;-webkit-tap-highlight-color:transparent}
.tof-b:active{cursor:grabbing}
.tof-b:focus-visible .tof-h{outline:2px solid #2f6bff;outline-offset:3px}
.tof-s{position:absolute;inset:7cqw 0 0;border-radius:0 0 1cqw 1cqw;background:var(--paper)}
.tof-e{box-shadow:0 .5px 0 #0000001f,0 1.200cqw 0 -.35cqw color-mix(in srgb,var(--paper) 94%,#000),0 1.250cqw 0 -.35cqw #00000024,0 2.300cqw 0 -.7cqw color-mix(in srgb,var(--paper) 88%,#000),0 2.350cqw 0 -.7cqw #00000024,0 5cqw 8cqw -3cqw #0000004d,0 1cqw 2cqw #0000001a}
.tof-u{position:absolute;inset:1.200cqw 0 0;clip-path:inset(var(--c,100%) 0 0)}
.tof-h{position:absolute;z-index:6;left:-1.200cqw;right:-1.200cqw;top:0;height:8.600cqw;border-radius:1.400cqw;background:linear-gradient(#ffffff26,#fff0 30% 82%,#00000033),var(--bar);box-shadow:0 .6cqw 1.200cqw #00000040,inset 0 .5px 0 #ffffff40}
.tof-h::before,.tof-h::after{content:"";position:absolute;top:50%;width:2.600cqw;height:2.600cqw;margin-top:-1.300cqw;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#b9b9be 45%,#77777d);box-shadow:0 .2cqw .4cqw #00000080}
.tof-h::before{left:9%}.tof-h::after{right:9%}
.tof-r{position:absolute;z-index:3;left:0;right:0;top:8.200cqw;height:2.200cqw;background:color-mix(in srgb,var(--paper) 96%,#000);clip-path:${STUB};pointer-events:none}
.tof-l{position:absolute;z-index:4;inset:8.200cqw 0 0;transform-style:preserve-3d;transform-origin:50% 10%;will-change:transform}
.tof-l[data-torn]{z-index:8;pointer-events:none}
.tof-p{position:absolute;left:0;top:var(--t);width:100%;height:var(--t);transform-style:preserve-3d;transform-origin:50% 0}
.tof-l>.tof-p{top:0}
.tof-w{position:absolute;inset:3cqw 1cqw 1cqw;box-shadow:0 3cqw 9cqw #0000004d,0 .5cqw 1.500cqw #0000002b;opacity:0;transition:opacity .15s;transform:translateZ(-2px)}
.tof-l[data-torn]>.tof-w{opacity:1}
.tof-e::after{content:"";position:absolute;inset:0;background:linear-gradient(#0000 30%,#00000029 92%);opacity:var(--b,0)}
.tof-f{position:absolute;inset:0 0 -2.5px;overflow:hidden;background:var(--paper);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.tof-f::after{content:"";position:absolute;inset:0;background:linear-gradient(rgb(0 0 0/var(--d)),rgb(0 0 0/var(--d2)));opacity:min(1,var(--a,0))}
.tof-k{transform:rotateX(180deg);background:color-mix(in srgb,var(--paper) 93%,#000)}
.tof-i{position:absolute;left:0;width:100%;height:109.800cqw}
.tof-l[data-torn] .tof-i{clip-path:${TORN}}
.tof-l[data-torn]>.tof-p>.tof-f{background:none}
.tof-d{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:9cqw 6cqw 8cqw;box-sizing:border-box;color:var(--ink);text-align:center;letter-spacing:-.02em;line-height:1;font-size:6.400cqw;font-weight:550;background:var(--paper)}
.tof-d b{font-size:61cqw;font-weight:600;letter-spacing:-.075em;line-height:.74;margin-left:-.06em;font-variant-numeric:lining-nums}
.tof-d small{font-size:4.300cqw;font-weight:450;letter-spacing:-.01em;line-height:1.3;opacity:.6;min-height:1.3em}
.tof-d div{display:grid;gap:2.400cqw}
.tof-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
`;

const next = (d: Date, n = 1) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** What a hand can do to a page. */
type Hand = { pull: (x: number, y: number) => void; drop: () => void; press: () => void };

function Leaf({ sheet, hands, children, onTorn, onGone }: { sheet: Sheet; hands: RefObject<Map<number, Hand>>; children: ReactNode; onTorn: (id: number) => void; onGone: (id: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const s = useRef({ a: sheet.back ? 1.15 : 0, v: 0, to: 0, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, px: 0, py: 0, held: false, torn: false, raf: 0, last: 0, t: 0, wait: 0 });
  const say = useRef({ onTorn, onGone });
  useBefore(() => { say.current = { onTorn, onGone }; });

  // Before it is painted, so that there is never a page on the screen that cannot be taken hold of.
  useBefore(() => {
    const all = hands.current, q = s.current, me = el.current!, box = me.parentElement!, under = box.querySelector<HTMLElement>(".tof-u")!, strips = [...me.querySelectorAll(".tof-p")], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = () => {
      me.style.setProperty("--a", q.a.toFixed(4));
      if (!q.torn) {
        box.style.setProperty("--b", Math.max(0, Math.min(1, q.a * 1.1)).toFixed(3));
        // What is printed on the page below is only there where this one has let go of it, or it would show through the folds.
        const low = q.a > 0.01 ? Math.max(...strips.map((p) => p.getBoundingClientRect().bottom)) - under.getBoundingClientRect().top - 3 : 1e4;
        box.style.setProperty("--c", `${low.toFixed(1)}px`);
      }
      me.style.transform = q.torn ? `translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,40px) rotate(${q.r.toFixed(2)}deg)` : "";
      if (q.torn && !q.held) me.style.opacity = String(Math.max(0, Math.min(1, 1.35 - q.t * 1.5)));
    };
    const step = (t: number) => {
      const dt = Math.min(0.033, (t - q.last) / 1000 || 0.016), W = box.offsetWidth;
      q.last = t;
      for (let i = 0; i < 4; i++) { const h = dt / 4; q.v += ((q.to - q.a) * (q.torn ? 90 : 190) - q.v * (q.torn ? 9 : 24)) * h; q.a += q.v * h; }
      if (q.torn) {
        if (q.held) {
          // Hangs from the finger, a little behind it.
          const k = 1 - Math.exp(-dt * 22), x = q.x;
          q.x += (q.px - q.x) * k; q.y += (q.py - q.y) * k;
          q.vx = (q.x - x) / dt;
          q.vr += ((-q.vx / W) * 9 - q.r) * 60 * dt - q.vr * 9 * dt;
        } else {
          q.t += dt;
          q.vy += W * 4.6 * dt; q.vx *= Math.exp(-dt * 1.2);
          q.x += q.vx * dt; q.y += q.vy * dt;
        }
        q.r += q.vr * dt;
        if (q.t > 0.95) { q.raf = 0; say.current.onGone(sheet.id); return; }
      }
      draw();
      if (!q.torn && !q.held && Math.abs(q.a) < 0.0006 && Math.abs(q.v) < 0.004) { q.a = q.v = 0; draw(); q.raf = 0; } else q.raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!q.raf) { q.last = performance.now(); q.raf = requestAnimationFrame(step); } };
    const off = () => { q.torn = true; box.style.setProperty("--b", "0"); box.style.setProperty("--c", "0px"); q.to = 0.2; q.v += 3; say.current.onTorn(sheet.id); };
    const pull = (x: number, y: number) => {
      const W = box.offsetWidth, d = Math.hypot(x, y) / W;
      q.held = true; q.px = x; q.py = y;
      if (!q.torn) { q.to = 1.5 * (1 - Math.exp(-d * 2)); if (d > GIVE) { q.x = x * 0.35; q.y = y * 0.35; off(); } }
      wake();
    };
    const drop = () => { q.held = false; if (!q.torn) q.to = 0; else { q.vy = Math.min(0, q.vy); q.vr = Math.max(-90, Math.min(90, q.vr + q.vx * 0.05)); } wake(); };
    const press = () => {
      if (q.torn) return;
      if (still) { say.current.onTorn(sheet.id); say.current.onGone(sheet.id); return; }
      q.to = 1.25; wake();
      clearTimeout(q.wait);
      q.wait = window.setTimeout(() => { if (q.torn) return; const W = box.offsetWidth; q.vx = W * 0.5; q.vy = -W * 0.9; q.vr = 34; off(); wake(); }, 210);
    };
    all.set(sheet.id, { pull, drop, press });
    draw();
    if (sheet.back) { if (still) q.a = 0; wake(); }
    return () => { cancelAnimationFrame(q.raf); q.raf = 0; clearTimeout(q.wait); all.delete(sheet.id); };
  }, [hands, sheet.id, sheet.back]);

  let strip: ReactNode = null;
  for (let i = N - 1; i >= 0; i--) {
    const bend = BEND[i]!;
    strip = (
      <div className="tof-p" style={{ transform: `rotateX(calc(var(--a,0) * ${bend.toFixed(2)}deg))` }}>
        <div className="tof-f" style={{ "--d": dim(i), "--d2": dim(i + 1) } as CSSProperties}><div className="tof-i" style={{ top: `calc(${-i} * var(--t))` }}>{children}</div></div>
        <div className="tof-f tof-k" style={{ "--d": 0.1, "--d2": 0.1 } as CSSProperties} />
        {strip}
      </div>
    );
  }
  return <div ref={el} className="tof-l" data-torn={sheet.torn ? "" : undefined} aria-hidden><div className="tof-w" />{strip}</div>;
}

export function Tearoff({ value, defaultValue, onChange, page, note, locale = "en-GB", size = 300, paper = "#fbfaf6", ink = "#17171a", red = "#d3262f", bar = "#1d1d20", className, style }: TearoffProps) {
  const hands = useRef(new Map<number, Hand>());
  const count = useRef(1);
  const [sheets, setSheets] = useState<Sheet[]>(() => [{ id: 0, day: value ?? defaultValue ?? new Date(), torn: false }]);
  const [torn, setTorn] = useState(false);
  // Without a day it is today, which only the browser knows: a page made on a server may be read much later.
  const [known, setKnown] = useState(!!(value ?? defaultValue));
  useEffect(() => { if (!known) { setSheets([{ id: 0, day: new Date(), torn: false }]); setKnown(true); } }, [known]);
  const top = sheets[sheets.length - 1]!;

  // Another day from outside: that page comes down over the one on top.
  const want = value?.toDateString();
  useEffect(() => {
    if (!value) return;
    setSheets((l) => { const t = l[l.length - 1]!; return same(t.day, value) ? l : [...l.filter((x) => x.torn), { id: count.current++, day: value, torn: false, back: true }]; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [want]);

  const draw = (d: Date) => !known ? null : page ? page(d) : (
    <div className="tof-d" style={d.getDay() ? undefined : { color: red }}>
      <span>{d.toLocaleDateString(locale, { weekday: "long" })}</span>
      <b>{d.getDate()}</b>
      <div><span>{d.toLocaleDateString(locale, { month: "long" })}</span><small>{note?.(d)}</small></div>
    </div>
  );
  const off = (id: number) => {
    const s = sheets.find((x) => x.id === id);
    if (!s || s.torn) return;
    const day = next(s.day);
    setTorn(true);
    setSheets((l) => [...l.map((x) => (x.id === id ? { ...x, torn: true } : x)), { id: count.current++, day, torn: false }]);
    onChange?.(day);
  };
  const gone = (id: number) => setSheets((l) => l.filter((x) => x.id !== id));
  const hand = () => hands.current.get(top.id);

  const down = (e: RPointer<HTMLDivElement>) => {
    const h = hand();
    if (e.button || !h) return;
    const x0 = e.clientX, y0 = e.clientY, id = e.pointerId;
    let moved = false;
    e.currentTarget.setPointerCapture(id);
    const move = (m: PointerEvent) => { if (m.pointerId !== id) return; moved ||= Math.hypot(m.clientX - x0, m.clientY - y0) > 5; if (moved) h.pull(m.clientX - x0, m.clientY - y0); };
    const up = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]] as const) removeEventListener(n, f);
      if (moved) h.drop(); else if (m.type === "pointerup") h.press();
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const key = (e: KeyboardEvent) => {
    if (["ArrowRight", "ArrowDown", "Enter", " "].includes(e.key)) { e.preventDefault(); hand()?.press(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const day = next(top.day, -1);
      setSheets((l) => [...l.filter((x) => x.torn), { id: count.current++, day, torn: false, back: true }]);
      onChange?.(day);
    }
  };

  return (
    <div className={className ? `tof ${className}` : "tof"} style={{ "--size": `${size}px`, "--paper": paper, "--ink": ink, "--bar": bar, ...style } as CSSProperties}>
      <style href="tearoff" precedence="default">{CSS}</style>
      <div className="tof-b" role="button" tabIndex={0} aria-label="Tear off the page" onPointerDown={down} onKeyDown={key}>
        <div className="tof-s tof-e"><div className="tof-u">{draw(next(top.day))}</div></div>
        {torn ? <div className="tof-r" /> : null}
        {/* Newest at the back, so that a falling page is in front of it. */}
        {[...sheets].reverse().map((s) => <Leaf key={s.id} sheet={s} hands={hands} onTorn={off} onGone={gone}>{draw(s.day)}</Leaf>)}
        <div className="tof-h" />
      </div>
      <span className="tof-v" aria-live="polite">{known && top.day.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}</span>
    </div>
  );
}

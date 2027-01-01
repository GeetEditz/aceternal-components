"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as RPointer, type ReactNode } from "react";

/*
  Platform: a train that tells you which door to take. Pull at the edge of the platform and it folds out with its exits.
  Choose where you want to go, the way is drawn, and the marked door walks along the train to the nearest one. React only.
*/

export type PlatformExit = {
  id: string;
  label: string;
  /** The door it is next to, counted from the front of the train, beginning with 1. */
  door: number;
  icon?: ReactNode;
};

export type PlatformProps = {
  from: string;
  to: string;
  exits: PlatformExit[];
  /** How many cars. Every one has three doors. */
  cars?: number;
  defaultExit?: string;
  defaultOpen?: boolean;
  /** An exit was chosen, and this is the door for it. */
  onChange?: (exit: PlatformExit, door: number) => void;
  /** Metres from one door to the next, and from a door to its exit. */
  metres?: number;
  near?: number;
  /** Words, if you need others. */
  words?: { car: string; door: string; pull: string; walk: (metres: number) => string };
  /** Colour of the door, the way and the line on the train. */
  color?: string;
  ink?: string;
  ground?: string;
  className?: string;
  style?: CSSProperties;
};

const H = 74, CAR = 712, NEXT = 735;
const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.3) * Math.exp(-i * 0.3)).toFixed(4))).join()})`;
const CSS = `
.plf{container-type:inline-size;position:relative;width:100%;color:var(--ink);letter-spacing:-.02em;-webkit-user-select:none;user-select:none}
.plf-h{display:flex;align-items:center;gap:clamp(8px,2.400%,14px);margin:0 1%;padding-bottom:20px;border-bottom:1.500px solid color-mix(in srgb,var(--ink) 11%,#0000);font-size:clamp(16px,4.800cqw,27px);line-height:1.2;font-weight:580;letter-spacing:-.035em;white-space:nowrap}
.plf-h svg{flex:none;width:1em;height:1em}
.plf-h>svg:first-child{width:.92em;margin-right:.1em}
.plf-h .a{opacity:.45}
.plf-h span:last-child{display:flex;align-items:center;gap:.3em;margin-left:auto;font-size:.72em;font-weight:520;letter-spacing:-.02em;opacity:calc(var(--k)*2 - 1);transition:color .3s;font-variant-numeric:tabular-nums}
.plf-h span:last-child[data-far]{color:var(--c)}
.plf-t{position:relative;height:62px;margin-top:10px}
.plf-l{position:absolute;left:0;top:14px;font-size:20px;line-height:26px;font-weight:560;white-space:nowrap;transform:translateX(calc(var(--lx)*1px))}
.plf-m{position:absolute;left:-7px;top:46px;width:14px;height:10px;fill:var(--c);transform:translateX(calc(var(--mx)*1px))}
.plf-c{position:relative;display:block;width:100%;height:auto;overflow:visible}
.plf-c .d{cursor:pointer;outline:none}
.plf-c .d:focus-visible .f{stroke:#2f6bff;stroke-width:12}
.plf-p{position:relative;height:calc(var(--y)*1px + 74px);perspective:1100px;perspective-origin:50% 0}
.plf-p::before{content:"";position:absolute;z-index:3;left:0;right:0;top:-1px;height:4.500px;background:linear-gradient(#3b4044,#5f6568 55%,#777d7f);border-radius:1px}
.plf-a,.plf-b{position:absolute;left:0;right:0;top:0;height:${H}px;transform-origin:50% 0;transform-style:preserve-3d;background-color:var(--g)}
.plf-a{transform:rotateX(calc(var(--r)*-1deg))}
.plf-b{top:${H - 0.3}px;transform:rotateX(calc(var(--r)*2deg))}
.plf-s{position:absolute;inset:0;overflow:hidden;background:linear-gradient(#1f27260a 1px,#0000 1px) 0 0/8px 8px,linear-gradient(90deg,#1f27260a 1px,#0000 1px) 0 0/8px 8px,var(--g);box-shadow:inset 1px 0 #1f272610,inset -1px 0 #1f272610}
.plf-a>.plf-s::before{content:"";position:absolute;left:0;right:0;top:4px;height:9px;background:radial-gradient(circle,#1f27262b 1px,#0000 1.300px) 0 0/4px 4px}
.plf-s::after{content:"";position:absolute;inset:0;pointer-events:none}
.plf-a>.plf-s::after{background:linear-gradient(#0f1a1799,#0f1a1773);opacity:calc((1 - var(--k))*.62)}
.plf-b .plf-s::after{background:linear-gradient(#0f1a1740,#fff0);opacity:calc((1 - var(--k))*.7)}
.plf-s>svg{position:absolute;left:0;top:0;width:100%;height:${2 * H}px;overflow:visible}
.plf-b .plf-s>svg{top:${-H}px}
.plf-w{fill:none;stroke:var(--c);stroke-width:2.600;stroke-linejoin:round}
.plf-e{position:absolute;top:19px;height:50px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:9px;padding:0;border:1.500px solid color-mix(in srgb,var(--ink) 11%,#fff);border-radius:12px;background:#fff;color:var(--ink);font:inherit;font-size:16.500px;font-weight:560;letter-spacing:-.02em;white-space:nowrap;cursor:pointer;outline-offset:2px;outline-color:#2f6bff;transition:background-color .3s,border-color .3s,color .3s,scale .35s ${SPRING};-webkit-tap-highlight-color:transparent}
.plf-e:hover{border-color:color-mix(in srgb,var(--ink) 38%,#fff)}
.plf-e:active{scale:.965}
.plf-e[aria-checked=true]{border-color:var(--c);background:color-mix(in srgb,var(--c) 9%,#fff);color:color-mix(in srgb,var(--c) 84%,#000)}
.plf-e svg{flex:none;width:20px;height:20px}
@container (max-width:460px){.plf-e{gap:5px;font-size:13px}.plf-e svg{width:15px;height:15px}}
.plf-g{position:absolute;left:0;right:0;top:0;height:36px;padding:0;border:0;border-radius:0 0 11px 11px;background:linear-gradient(color-mix(in srgb,var(--g) 97%,#000),var(--g) 30%,color-mix(in srgb,var(--g) 50%,#fff));box-shadow:0 0 0 .5px #1f27261f,0 9px 14px -5px #1f27262e,0 20px 26px -14px #1f272624;transform:translateY(calc(var(--y)*1px + 3px));cursor:grab;touch-action:none;outline-offset:3px;outline-color:#2f6bff;-webkit-tap-highlight-color:transparent}
.plf-g:active{cursor:grabbing}
.plf-g::before{content:"";position:absolute;left:50%;top:50%;width:52px;height:4.500px;margin:-2px -26px;border-radius:3px;background:#9fa3a2;transition:background-color .2s,scale .4s ${SPRING}}
.plf-g:hover::before{background:#7d8281}
.plf-g:active::before{scale:.9 1.1}
.plf-u{position:absolute;left:0;right:0;top:calc(var(--y)*1px + 50px);display:grid;justify-items:center;gap:3px;font-size:16.500px;line-height:22px;font-weight:460;opacity:calc((.62 - var(--k)*2.500));pointer-events:none}
.plf-u svg{width:15px;height:9px;fill:none;stroke:currentColor;stroke-width:1.800;stroke-linecap:round;stroke-linejoin:round}
.plf-o{display:inline-grid}
.plf-o>*{grid-area:1/1}
.plf-o>.in{animation:plf-in .32s ${SPRING} backwards}
.plf-o>.out{animation:plf-out .18s ease-in forwards}
@keyframes plf-in{from{transform:translateY(55%);opacity:0;filter:blur(2px)}}
@keyframes plf-out{to{transform:translateY(-55%);opacity:0;filter:blur(2px)}}
@media (prefers-reduced-motion:reduce){.plf *{animation:none!important;transition:none!important}.plf-o>.out{display:none}}
`;
/** A figure that turns over when it changes. */
function Num({ n }: { n: number }) {
  const [[now, old, k], set] = useState<[number, number, number]>([n, n, 0]);
  if (n !== now) set([n, now, k + 1]);
  return <span className="plf-o">{k ? <span key={`o${k}`} className="out" aria-hidden>{old}</span> : null}<span key={`i${k}`} className={k ? "in" : undefined}>{now}</span></span>;
}
const STAIRS = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.500 20h4.800v-4.800h4.800v-4.800h4.800V5.600h4.600M5 9.500 10.500 4M6.500 4h4v4" /></svg>;
const LIFT = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M3.500 21.500V9.500h17v12M12 9.500v12M1.500 21.500h21M7.700 13v8.500M16.300 13v8.500" /><path d="M6 5.500 8 2.500l2 3zM14 2.500h4l-2 3z" fill="currentColor" strokeWidth="1" /></svg>;
/** Middle of a door, in units of the drawing, and where the train stands in it. */
const doorX = (i: number) => Math.floor(i / 3) * NEXT + [121, 356, 589][i % 3]!;
const PAD = 27;

function Car({ id, end }: { id: string; end?: boolean }) {
  const u = (s: string) => `url(#${id}${s})`, glass = [...(end ? [] : [14]), 166, 240, 400, 474, 635], body = end ? "M712 238V23A23 23 0 0 0 689 0H122C60 0 38 46 20 104 6 150 0 178 0 200q4 26 16 34 4 4 12 4z" : "M0 238V23A23 23 0 0 1 23 0h666a23 23 0 0 1 23 23v215z";
  return (
    <>
      {[176, 410].map((x) => <g key={x}><rect x={x} y="-19" width="125" height="22" rx="5" fill="#cfd1d1" /><path d={Array.from({ length: 9 }, (_, i) => `M${x + 22 + i * 9} -14v9`).join("")} stroke="#8d9191" strokeWidth="4" /></g>)}
      {(end ? [622] : [48, 622]).map((x) => <rect key={x} x={x} y="-9" width="42" height="12" rx="4" fill="#b4b8b8" />)}
      {end ? <path d="M105 1l4-17h9l3 17z" fill="#5c6164" /> : null}
      <g fill="#50565a"><rect x="40" y="236" width="634" height="18" />{[[228, 74], [310, 44], [363, 122]].map(([x, w]) => <rect key={x} x={x} y="240" width={w} height="30" rx="4" />)}</g>
      <path d={[240, 375].flatMap((x, j) => Array.from({ length: j ? 11 : 6 }, (_, i) => `M${x + i * 9} 253v9`)).join("")} stroke="#33383b" strokeWidth="4" />
      {[86, 537].map((x) => <g key={x}><path d={`M${x - 30} 246h148l-10 18H${x - 20}z`} fill="#6a7073" /><path d={`M${x + 32} 250l10 7-10 7 10 7M${x + 56} 250l10 7-10 7 10 7`} stroke="#3f4447" strokeWidth="4" fill="none" />{[x, x + 88].map((c) => <g key={c}><circle cx={c} cy="270" r="23" fill="#3c4144" /><circle cx={c} cy="270" r="14" fill="#7d8386" /><circle cx={c} cy="270" r="6" fill="#34393c" /></g>)}</g>)}
      <path d={body} fill={u("b")} stroke="#8f9495" strokeWidth="3" />
      <g clipPath={u(end ? "ce" : "c")}>
        <rect y="0" width="712" height="30" fill={u("r")} /><rect y="50" x={end ? 44 : 8} width={end ? 660 : 696} height="80" rx="6" fill="#3a4045" />
        <path d="M0 142h712M0 152h712M0 162h712M0 172h712" stroke="#9fa4a5" strokeWidth="2.500" opacity=".6" /><rect y="182" width="712" height="9" fill="var(--c)" /><rect y="203" width="712" height="37" fill={u("k")} /><path d="M0 203h712" stroke="#7b8184" strokeWidth="3" /><path d="M190 206v28M284 206v28M427 206v28M522 206v28M652 206v28" stroke="#80868a" strokeWidth="2.500" />
      </g>
      {glass.map((x) => { const w = x === 14 || x === 635 ? 62 : 71; return <g key={x}><rect x={x} y="58" width={w} height="64" rx="9" fill={u("g")} stroke="#8c9498" strokeWidth="2.500" /><path d={`M${x + w * 0.62} 60h${w * 0.2}l-${w * 0.34} 60h-${w * 0.2}z`} fill="#fff" opacity=".17" /></g>; })}
      {end ? <><path d="M38 60h32l-6 62H14c6-24 14-44 24-62z" fill={u("g")} stroke="#8c9498" strokeWidth="2.500" /><path d="M10 152h20v11q0 4-4 4H6z" fill="#f4f6f6" stroke="#4a5053" strokeWidth="5" /></> : null}
    </>
  );
}
function Door({ id, x, on, name, press }: { id: string; x: number; on: number; name: string; press: () => void }) {
  const leaf = (k: number, fill: string, pane: string) => <g key={k} transform={`translate(${x - 38 + k * 39} 0)`}><rect y="46" width="37" height="150" rx="3" fill={fill} /><rect x="7" y="58" width="23" height="70" rx="8" fill={`url(#${id}g)`} stroke="#00000059" strokeWidth="2" /><rect x="6" y="144" width="25" height="44" rx="4" fill="none" stroke={pane} strokeWidth="2.500" /></g>;
  return (
    <g className="d" role="button" tabIndex={0} aria-label={name} aria-pressed={on > 0.5} onClick={press} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(); } }}>
      <rect className="f" x={x - 41} y="42" width="82" height="158" rx="7" fill="#3f4549" />
      {[0, 1].map((k) => leaf(k, `url(#${id}d)`, "#aeb3b4"))}
      <g opacity={on}>{[0, 1].map((k) => leaf(k, `url(#${id}o)`, "#0000002e"))}</g>
      <rect x={x - 60} y="-20" width="120" height="290" fill="transparent" />
    </g>
  );
}

export function Platform({ from, to, exits, cars = 4, defaultExit, defaultOpen = false, onChange, metres = 20 / 3, near = 4, words = { car: "Car", door: "Door", pull: "Pull for exits", walk: (m) => `${m} m walk` }, color = "#e56b22", ink = "#1f2123", ground = "#f0f1ee", className, style }: PlatformProps) {
  const id = `plf${useId().replace(/\W/g, "")}`, doors = cars * 3, first = exits.find((e) => e.id === defaultExit) ?? exits[0]!;
  const [exit, setExit] = useState(first), [door, setDoor] = useState(first.door - 1), [at, setAt] = useState(first.door - 1), [open, setOpen] = useState(defaultOpen), [W, setW] = useState(591), [draw, setDraw] = useState(0);
  const box = useRef<HTMLDivElement>(null), label = useRef<HTMLDivElement>(null), timer = useRef(0), held = useRef(false);
  const m = useRef({ y: defaultOpen ? 2 * H : 0, yt: defaultOpen ? 2 * H : 0, yv: 0, d: first.door - 1, dt: first.door - 1, dv: 0, raf: 0, t: 0, w: 591 });
  const wide = (cars - 1) * NEXT + CAR + 2 * PAD, px = (i: number, w = W) => ((doorX(0) + PAD + at2(i)) / wide) * w;
  // Between two doors it goes straight from one to the other.
  function at2(i: number) { const a = Math.max(0, Math.min(doors - 1, Math.floor(i))), b = Math.min(doors - 1, a + 1); return doorX(a) + (doorX(b) - doorX(a)) * Math.max(0, Math.min(1, i - a)) - doorX(0); }

  const paint = () => {
    const c = m.current, el = box.current;
    if (!el) return;
    const y = Math.max(0, Math.min(2 * H, c.y)), x = px(c.d, c.w), lw = label.current?.offsetWidth ?? 0;
    el.style.setProperty("--y", c.y.toFixed(2));
    el.style.setProperty("--k", (y / (2 * H)).toFixed(3));
    // Folded in the middle, so what is seen of it is the cosine of how far it leans.
    el.style.setProperty("--r", ((Math.acos(y / (2 * H)) * 180) / Math.PI).toFixed(2));
    el.style.setProperty("--mx", x.toFixed(2));
    el.style.setProperty("--lx", Math.max(c.w * 0.02, Math.min(c.w * 0.98 - lw, x - lw / 2)).toFixed(2));
  };
  const run = (t: number) => {
    const c = m.current, dt = Math.min(0.032, (t - c.t) / 1000 || 0.016);
    c.t = t;
    for (let i = 0; i < 3; i++) {
      if (!held.current) { c.yv += ((c.yt - c.y) * 190 - c.yv * 24) * (dt / 3); c.y += c.yv * (dt / 3); }
      c.dv += ((c.dt - c.d) * 34 - c.dv * 11.2) * (dt / 3); c.d += c.dv * (dt / 3);
    }
    if (Math.abs(c.dt - c.d) < 0.004 && Math.abs(c.dv) < 0.02) { c.d = c.dt; c.dv = 0; }
    if (!held.current && Math.abs(c.yt - c.y) < 0.05 && Math.abs(c.yv) < 0.5) { c.y = c.yt; c.yv = 0; }
    setAt(c.d);
    paint();
    c.raf = held.current || c.d !== c.dt || c.y !== c.yt ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    const c = m.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches && !held.current) { c.d = c.dt; c.y = c.yt; setAt(c.d); paint(); return; }
    if (!c.raf) { c.t = performance.now(); c.raf = requestAnimationFrame(run); }
  };
  const fold = (o: boolean) => { setOpen(o); m.current.yt = o ? 2 * H : 0; wake(); };
  const walk = (i: number) => { setDoor(i); m.current.dt = i; wake(); };
  const choose = (e: PlatformExit) => {
    if (e.id === exit.id && door === e.door - 1) return;
    clearTimeout(timer.current);
    setExit(e); setDraw((n) => n + 1);
    onChange?.(e, e.door);
    // First the way from here, then the door that saves it.
    timer.current = window.setTimeout(() => walk(e.door - 1), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1000);
  };
  useEffect(() => {
    const el = box.current!, c = m.current;
    const o = new ResizeObserver(() => { c.w = el.clientWidth; setW(c.w); paint(); });
    o.observe(el); paint();
    void document.fonts?.ready.then(paint);
    return () => { o.disconnect(); cancelAnimationFrame(c.raf); c.raf = 0; clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cars]);

  const down = (e: RPointer<HTMLButtonElement>) => {
    if (e.button) return;
    const c = m.current, el = e.currentTarget, y0 = e.clientY, p0 = c.y, pid = e.pointerId;
    let moved = false, y = y0, t = e.timeStamp, v = 0;
    el.setPointerCapture(pid);
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      if (!moved && Math.abs(ev.clientY - y0) < 4) return;
      if (!moved) { moved = true; held.current = true; el.dataset.held = "1"; wake(); }
      v = v * 0.5 + ((ev.clientY - y) / Math.max(1, ev.timeStamp - t)) * 500; y = ev.clientY; t = ev.timeStamp;
      const n = p0 + ev.clientY - y0;
      c.y = n < 0 ? 0 : n > 2 * H ? 2 * H + 10 * (1 - Math.exp(-(n - 2 * H) / 40)) : n;
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return;
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      if (!moved) return;
      held.current = false; c.yv = v;
      setTimeout(() => delete el.dataset.held);
      fold(c.y + v * 0.12 > H);
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };

  const shown = Math.max(0, Math.min(doors - 1, Math.round(at))), x = px(at), ex = px(exit.door - 1), same = Math.abs(ex - x) < 2, far = Math.round(near + Math.abs(exit.door - 1 - shown) * metres);
  const ew = Math.max(92, W * 0.222), place = (e: PlatformExit) => Math.max(W * 0.019, Math.min(W * 0.981 - ew, px(e.door - 1) - ew / 2));
  const dir = Math.sign(ex - x), r = Math.min(7, Math.abs(ex - x) / 2);
  const way = same ? `M${x} 18V93` : `M${x} 18V${50 - r}Q${x} 50 ${x + dir * r} 50H${ex - dir * r}Q${ex} 50 ${ex} ${50 + r}V93`;
  const ledge = () => {
    // The edge of the platform runs around the exits.
    const s = exits.map((e) => [place(e) - W * 0.019, place(e) + ew + W * 0.008] as const).sort((a, b) => a[0] - b[0]);
    let d = `M0 ${s[0] && s[0][0] < 2 ? 2 * H - 2 : 2 * H - 17}`;
    for (const [a, b] of s) d += `${a < 2 ? "" : `H${a}V${2 * H - 2}`}H${Math.min(W, b)}${b > W - 2 ? "" : `V${2 * H - 17}`}`;
    return `${d}H${W}`;
  };
  const clear = (p: number) => exits.every((e) => p < place(e) - 8 || p > place(e) + ew + 8);
  const floor = (
    <svg aria-hidden>
      <path d={`${ledge()}V${2 * H + 4}H0z`} fill="var(--g)" stroke="#1f272633" strokeWidth="1.500" />
      <g fill="none" stroke="#1f27262e" strokeWidth="1.300">{[0.28, 0.5, 0.72].filter((f) => clear(W * f - 4) && clear(W * f + 4)).map((f) => <rect key={f} x={W * f - 4} y="100" width="8" height="8" rx="1" fill="#1f272626" />)}{[0.39, 0.61].filter((f) => clear(W * f - 27) && clear(W * f + 27)).map((f) => { const b = Math.min(52, W * 0.1); return <g key={f}><rect x={W * f - b / 2} y="113" width={b} height="10" rx="2.500" /><path d={`M${W * f - b / 4} 113v10M${W * f} 113v10M${W * f + b / 4} 113v10`} /></g>; })}</g>
      <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-20" y="0" width={W + 40} height={2 * H}><path key={draw} d={way} fill="none" stroke="#fff" strokeWidth="9" pathLength="1" strokeDasharray="1 1.020" style={draw ? { animation: `${id}w .8s cubic-bezier(.45,0,.2,1)` } : undefined} /></mask>
      <g mask={`url(#${id}m)`}><path className="plf-w" d={way} strokeDasharray={same ? undefined : "0.1 6"} strokeLinecap="round" /></g>
      <circle cx={x} cy="13.500" r="5" fill="#fff" stroke="var(--c)" strokeWidth="2.600" /><circle key={`e${draw}`} cx={ex} cy="93" r="4" fill="var(--c)" style={draw ? { animation: `${id}e .8s` } : undefined} />
    </svg>
  );
  const name = (i: number) => `${words.car} ${Math.floor(i / 3) + 1}, ${words.door.toLowerCase()} ${(i % 3) + 1}`;
  return (
    <div ref={box} className={className ? `plf ${className}` : "plf"} style={{ "--c": color, "--ink": ink, "--g": ground, "--y": defaultOpen ? 2 * H : 0, "--k": defaultOpen ? 1 : 0, "--r": defaultOpen ? 0 : 90, "--mx": px(first.door - 1, 591), "--lx": 10, ...style } as CSSProperties}>
      <style href="platform" precedence="default">{CSS}</style>
      <style>{`@keyframes ${id}w{from{stroke-dashoffset:1}}@keyframes ${id}e{0%,90%{opacity:0}}`}</style>
      <div className="plf-h">
        <svg viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7.500 2h9A4.500 4.500 0 0 1 21 6.500v9a4.500 4.500 0 0 1-4.500 4.500h-9A4.500 4.500 0 0 1 3 15.500v-9A4.500 4.500 0 0 1 7.500 2zM3 7.500h18M3 13h18M12 7.500V13M7 20l-2.500 4.500M17 20l2.500 4.500M7.500 16.500h.5M16 16.500h.5" /></svg>
        <span>{from}</span><svg className="a" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="to"><path d="M1.500 12h21M15.500 5l7 7-7 7" /></svg><span>{to}</span>
        <span data-far={far > near + metres * 1.5 ? "" : undefined} aria-hidden={!open}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="13" cy="3.500" r="1.700" fill="currentColor" /><path d="M12.500 8.500 11 14.500l4 3.500 1.500 5M11 14.500 9.500 18 6.500 22.500M12.500 8.500 8.500 10 7 13.500M12.500 8.500 15 12l3.500 1" /></svg>{words.walk(far)}</span>
      </div>
      <div className="plf-t" aria-live="polite"><div ref={label} className="plf-l">{words.car} <Num n={Math.floor(shown / 3) + 1} /> · {words.door} <Num n={(shown % 3) + 1} /></div><svg className="plf-m" viewBox="0 0 14 10" aria-hidden><path d="M1.800 0h10.400a1.600 1.600 0 0 1 1.200 2.600L8.100 9.300a1.500 1.500 0 0 1-2.200 0L.6 2.600A1.600 1.600 0 0 1 1.800 0z" /></svg></div>
      <svg className="plf-c" viewBox={`0 -22 ${wide} 316`} role="group" aria-label={`${from} – ${to}`}>
        <defs>
          <linearGradient id={`${id}b`} x2="0" y2="1"><stop stopColor="#d9dbdb" /><stop offset=".13" stopColor="#f7f8f8" /><stop offset=".55" stopColor="#eceeee" /><stop offset="1" stopColor="#d4d7d7" /></linearGradient>
          <linearGradient id={`${id}r`} x2="0" y2="1"><stop stopColor="#e6e8e8" /><stop offset="1" stopColor="#bcc0c0" /></linearGradient>
          <linearGradient id={`${id}k`} x2="0" y2="1"><stop stopColor="#c3c8ca" /><stop offset=".55" stopColor="#a2a8ab" /><stop offset="1" stopColor="#70777b" /></linearGradient>
          <linearGradient id={`${id}g`} x2=".4" y2="1"><stop stopColor="#4b545b" /><stop offset=".5" stopColor="#2b3137" /><stop offset="1" stopColor="#1e2327" /></linearGradient>
          <linearGradient id={`${id}d`} x2="0" y2="1"><stop stopColor="#eff1f1" /><stop offset="1" stopColor="#cfd3d3" /></linearGradient>
          <linearGradient id={`${id}o`} x2="0" y2="1"><stop stopColor={`color-mix(in srgb,${color} 84%,#fff)`} /><stop offset="1" stopColor={`color-mix(in srgb,${color} 90%,#000)`} /></linearGradient>
          <clipPath id={`${id}c`}><path d="M0 238V23A23 23 0 0 1 23 0h666a23 23 0 0 1 23 23v215z" /></clipPath><clipPath id={`${id}ce`}><path d="M712 238V23A23 23 0 0 0 689 0H122C60 0 38 46 20 104 6 150 0 178 0 200q4 26 16 34 4 4 12 4z" /></clipPath>
        </defs>
        {Array.from({ length: cars - 1 }, (_, i) => <g key={i} transform={`translate(${PAD + i * NEXT + CAR - 4} 0)`}><rect y="28" width="31" height="216" fill="#4b5155" /><path d="M8 30v212M15.500 30v212M23 30v212" stroke="#343a3d" strokeWidth="2.500" /><path d="M-24 244h80" stroke="#565c60" strokeWidth="7" /><circle cx="15.500" cy="247" r="7" fill="#8b9194" /></g>)}
        {Array.from({ length: cars }, (_, i) => <g key={i} transform={i && i === cars - 1 ? `translate(${PAD + i * NEXT + CAR} 0) scale(-1 1)` : `translate(${PAD + i * NEXT} 0)`}><Car id={id} end={i === 0 || i === cars - 1} /></g>)}
        {Array.from({ length: doors }, (_, i) => <Door key={i} id={id} x={PAD + doorX(i)} on={Math.max(0, 1 - Math.abs(i - at) * 1.15)} name={name(i)} press={() => { clearTimeout(timer.current); walk(i); }} />)}
      </svg>
      <div className="plf-p">
        <div className="plf-a"><div className="plf-s">{floor}</div>
          <div className="plf-b"><div className="plf-s">{floor}</div>
            <div role="radiogroup" aria-label="Exits" inert={!open}>{exits.map((e) => <button key={e.id} type="button" role="radio" aria-checked={e.id === exit.id} className="plf-e" style={{ left: place(e), width: ew }} onClick={() => choose(e)}>{e.icon ?? (/lift|elevator/i.test(e.label) ? LIFT : STAIRS)}{e.label}</button>)}</div>
          </div>
        </div>
        <button type="button" className="plf-g" aria-expanded={open} aria-label={words.pull} onPointerDown={down} onClick={(e) => { if (!e.currentTarget.dataset.held) fold(!open); }} />
        <div className="plf-u" aria-hidden>{words.pull}<svg viewBox="0 0 15 9"><path d="M1.500 1.500l6 6 6-6" /></svg></div>
      </div>
    </div>
  );
}

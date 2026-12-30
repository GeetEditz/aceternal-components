"use client";

/*
  StampCard: the card from the café around the corner. Press a place and the stamp comes down on it, a little crooked and
  never twice the same, and the card gives under it. The last one turns the card over.

  The idea comes from paper loyalty cards. This is an independent version, with no code of anybody else.
  Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type StampCardProps = {
  /** How many stamps fill the card. */
  total?: number;
  /** How many there are. Leave it out and the card remembers. */
  count?: number;
  defaultCount?: number;
  onCountChange?: (count: number) => void;
  /** Called when the card is full. */
  onFull?: () => void;
  /** At the top of the card. */
  title: ReactNode;
  /** Beside the title. */
  note?: ReactNode;
  /** In the last place, such as "Free". */
  prize?: string;
  /** The picture in the stamp, drawn in a box of 100 by 100. */
  mark?: ReactNode;
  /** The words on the back. */
  back: ReactNode;
  /** On the button on the back. */
  again?: string;
  paper?: string;
  ink?: string;
  /** Colour of the stamps. */
  stamp?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.stc{position:relative;width:100%;max-width:560px;aspect-ratio:560/340;perspective:1500px;container-type:inline-size;font-family:inherit;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.stc button{all:unset;box-sizing:border-box;cursor:pointer}
.stc-c{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
.stc-s{position:absolute;inset:0;border-radius:3.900cqw;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-sizing:border-box;box-shadow:0 1px 2px rgb(0 0 0/.18),0 24px 44px -22px rgb(0 0 0/.5)}
.stc-1{background:var(--stc-p);color:var(--stc-i);padding:4.600cqw 5cqw;display:flex;flex-direction:column}
.stc-2{background:var(--stc-s);color:var(--stc-p);transform:rotateY(180deg);display:grid;place-items:center;text-align:center;padding:6cqw}
.stc-h{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:auto}
.stc-h b{font-size:clamp(24px,7.200cqw,40px);line-height:1;font-weight:800;letter-spacing:-.055em}
.stc-h span{font-size:clamp(14px,3cqw,17px);font-weight:600;font-variant-numeric:tabular-nums}
.stc-g{display:grid;grid-template-columns:repeat(var(--n),minmax(0,19cqw));justify-content:space-between;gap:2.400cqw}
.stc .stc-o{position:relative;aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 max(1.500px,.36cqw) color-mix(in srgb,var(--stc-i) 24%,transparent);display:grid;place-items:center;font-size:clamp(15px,4cqw,22px);font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;transition:box-shadow .2s}
.stc-o:not(:disabled):hover{box-shadow:inset 0 0 0 max(2px,.5cqw) var(--stc-s)}
.stc-o:disabled{cursor:default}
.stc-o[data-last]{background:color-mix(in srgb,var(--stc-s) 13%,transparent);box-shadow:none;color:var(--stc-s)}
.stc :focus-visible{outline:3px solid var(--stc-s);outline-offset:3px}
.stc-2 :focus-visible{outline-color:currentColor}
.stc-k{position:absolute;inset:-3%;width:106%;height:106%;color:var(--stc-s);pointer-events:none;overflow:visible}
.stc-2 p{margin:0;font-size:clamp(30px,10.500cqw,60px);line-height:.98;font-weight:800;letter-spacing:-.06em}
.stc .stc-b{margin-top:4cqw;height:48px;padding:0 24px;border-radius:24px;display:inline-grid;place-items:center;background:var(--stc-p);color:var(--stc-s);font-size:16px;font-weight:700}
`;

const CUP = <path d="M27 40h40v17c0 11-8 18-20 18s-20-7-20-18zM67 45h5c5 0 8 3 8 7.500S77 61 71 61h-4.500M37 32c-3-4 3-6 0-11M47 32c-3-4 3-6 0-11M57 32c-3-4 3-6 0-11" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
/** The same for the same place, different for every place. */
const luck = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export function StampCard({ total = 10, count, defaultCount = 0, onCountChange, onFull, title, note, prize = "Free", mark = CUP, back, again = "New card", paper = "#fff6e6", ink = "#2a1712", stamp = "#e0321c", className, style }: StampCardProps) {
  const id = `stc${useId().replace(/[^\w-]/g, "")}`;
  const [own, setOwn] = useState(defaultCount);
  const n = Math.min(total, count ?? own);
  const card = useRef<HTMLDivElement>(null);
  const [hit, setHit] = useState<number | null>(null);
  const [over, setOver] = useState(n >= total);
  const s = useRef({ rx: 0, ry: 0, vx: 0, vy: 0, tx: 0, ty: 0, z: 0, vz: 0, f: over ? 180 : 0, vf: 0, tf: over ? 180 : 0, raf: 0 });
  const timers = useRef<number[]>([]);

  const run = () => {
    const q = s.current;
    if (q.raf) return;
    let last = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000) / 5;
      last = now;
      for (let i = 0; i < 5; i++) {
        q.vx += (240 * (q.tx - q.rx) - 15 * q.vx) * dt; q.rx += q.vx * dt;
        q.vy += (240 * (q.ty - q.ry) - 15 * q.vy) * dt; q.ry += q.vy * dt;
        q.vz += (300 * -q.z - 17 * q.vz) * dt; q.z += q.vz * dt;
        q.vf += (62 * (q.tf - q.f) - 11.5 * q.vf) * dt; q.f += q.vf * dt;
      }
      if (still) { q.rx = q.ry = q.z = 0; q.f = q.tf; q.vx = q.vy = q.vz = q.vf = 0; }
      if (card.current) card.current.style.transform = `translateZ(${(q.z + Math.sin((q.f / 180) * Math.PI) * 90).toFixed(2)}px) rotateX(${q.rx.toFixed(3)}deg) rotateY(${(q.ry + q.f).toFixed(3)}deg)`;
      const move = Math.abs(q.tx - q.rx) + Math.abs(q.ty - q.ry) + Math.abs(q.z) + Math.abs(q.tf - q.f) + (Math.abs(q.vx) + Math.abs(q.vy) + Math.abs(q.vz) + Math.abs(q.vf)) * 0.1;
      q.raf = move > 0.02 && !still ? requestAnimationFrame(tick) : 0;
    };
    q.raf = requestAnimationFrame(tick);
  };
  const turn = (to: number) => { s.current.tf = to; run(); };
  useEffect(() => { const q = s.current, t = timers.current; if (card.current) card.current.style.transform = `rotateY(${q.f}deg)`; return () => { cancelAnimationFrame(q.raf); q.raf = 0; t.forEach(clearTimeout); }; }, []);

  const set = (v: number) => { if (count === undefined) setOwn(v); onCountChange?.(v); };
  const press = (el: HTMLElement) => {
    if (n >= total) return;
    const i = n; // the next free place, wherever you press
    const spot = el.parentElement!.children[i]!.getBoundingClientRect(), c = card.current!.getBoundingClientRect();
    set(n + 1);
    setHit(i);
    // The blow: the card dips where it was struck.
    timers.current.push(window.setTimeout(() => {
      const q = s.current;
      q.vx -= ((spot.top + spot.height / 2 - c.top) / c.height - 0.5) * 190; q.vy += ((spot.left + spot.width / 2 - c.left) / c.width - 0.5) * 190; q.vz -= 330;
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(14);
      run();
    }, 130));
    if (n + 1 >= total) timers.current.push(window.setTimeout(() => { setOver(true); turn(180); onFull?.(); }, 900));
  };
  const tilt = (e: PointerEvent) => { if (e.pointerType !== "mouse" || over) return; const b = e.currentTarget.getBoundingClientRect(); s.current.ty = ((e.clientX - b.left) / b.width - 0.5) * 7; s.current.tx = -((e.clientY - b.top) / b.height - 0.5) * 7; run(); };

  return (
    <div className={`stc${className ? ` ${className}` : ""}`} style={{ "--stc-p": paper, "--stc-i": ink, "--stc-s": stamp, "--n": Math.ceil(total / 2), ...style } as CSSProperties} onPointerMove={tilt} onPointerLeave={() => { s.current.tx = s.current.ty = 0; run(); }}>
      <style href="aceternal-stampcard" precedence="medium">{CSS}</style>
      <svg aria-hidden width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          {/* Ink that did not reach everywhere, and an edge that is not quite clean. */}
          {[0, 1, 2].map((k) => (
            <filter key={k} id={`${id}-${k}`} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves={3} seed={k * 7 + 3} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={2.2} result="d" />
              <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves={2} seed={k * 5 + 1} />
              <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.700" result="h" />
              <feComposite in="d" in2="h" operator="in" />
            </filter>
          ))}
        </defs>
      </svg>
      <div ref={card} className="stc-c">
        <div className="stc-s stc-1" inert={over}>
          <div className="stc-h"><b>{title}</b><span aria-live="polite">{note ?? `${n} of ${total}`}</span></div>
          <div className="stc-g">
            {Array.from({ length: total }, (_, i) => (
              <button key={i} type="button" className="stc-o" data-last={i === total - 1 || undefined} disabled={i < n} tabIndex={i === n ? 0 : -1} aria-label={i < n ? `Stamp ${i + 1}` : `Add stamp ${n + 1} of ${total}`} onClick={(e) => press(e.currentTarget)}>
                {i >= n && (i === total - 1 ? prize : i + 1)}
                {i < n && <Mark i={i} fresh={hit === i} filter={`url(#${id}-${i % 3})`}>{mark}</Mark>}
              </button>
            ))}
          </div>
        </div>
        <div className="stc-s stc-2" inert={!over}>
          <div><p>{back}</p><button type="button" className="stc-b" onClick={() => { turn(0); setOver(false); setHit(null); timers.current.push(window.setTimeout(() => set(0), 260)); }}>{again}</button></div>
        </div>
      </div>
    </div>
  );
}

function Mark({ i, fresh, filter, children }: { i: number; fresh: boolean; filter: string; children: ReactNode }) {
  const el = useRef<SVGSVGElement>(null);
  const at = `translate(${((luck(i, 1) - 0.5) * 9).toFixed(1)}%,${((luck(i, 2) - 0.5) * 9).toFixed(1)}%) rotate(${((luck(i, 3) - 0.5) * 44).toFixed(1)}deg)`;
  useEffect(() => {
    if (!fresh || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.current?.animate([{ transform: `${at} scale(2.3)`, opacity: 0, easing: "cubic-bezier(.6,0,.9,.5)" }, { opacity: 0.9, offset: 0.24 }, { transform: `${at} scale(.93)`, opacity: 1, offset: 0.36, easing: "ease-out" }, { transform: `${at} scale(1)`, opacity: 0.94 }], { duration: 370 });
  }, [fresh, at]);
  return (
    <svg ref={el} className="stc-k" aria-hidden viewBox="0 0 100 100" style={{ transform: at, opacity: 0.94 }}>
      <g filter={filter}><circle cx={50} cy={50} r={44} fill="none" stroke="currentColor" strokeWidth={5} /><g transform="translate(9 10) scale(.8)">{children}</g></g>
    </svg>
  );
}

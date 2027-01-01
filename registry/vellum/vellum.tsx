"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as RPointer, type ReactNode } from "react";

/*
  Vellum: a letter you can almost read. The envelope is thin, so what is in it shows through, blurred. Press it: the
  string falls, the flap with the seal lifts, the card comes up, and all that was sent with it lands beside it. Then the
  pieces are yours to move. React only.
*/

export type VellumPiece = {
  /** A stamp has teeth, a tag has a hole and a string. */
  kind: "stamp" | "tag";
  /** What is on it. */
  children: ReactNode;
  /** Middle of it when all is out, and its width and height, in hundredths of the width. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** How it lies, in degrees. */
  turn?: number;
  paper?: string;
};

export type VellumProps = {
  /** The card, 86 wide and 59 high in hundredths of the width. */
  card: ReactNode;
  pieces?: VellumPiece[];
  /** Pressed into the wax. */
  seal?: ReactNode;
  /** Colour of wax and string. */
  color?: string;
  paper?: string;
  /** For screen readers. */
  label?: string;
  defaultOpen?: boolean;
  onChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 41 }, (_, i) => (i === 40 ? 1 : +(1 - Math.exp(-i * 0.165) * (Math.cos(i * 0.14) + 1.18 * Math.sin(i * 0.14))).toFixed(4))).join()})`;
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='640'%3E%3Cfilter id='a' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .009' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .5 .5 0 0 -.32'/%3E%3C/filter%3E%3Crect width='900' height='640' filter='url(%23a)' opacity='.34'/%3E%3C/svg%3E") 50%/cover`;
/* The envelope is 84 wide and 60 high, its flap comes down to 30. Steps: 0 shut, 1 string off, 2 flap up, 3 card up, 4 all out. */
const CSS = `
.vlm{--u:1cqw;position:relative;width:100%;container-type:inline-size;-webkit-user-select:none;user-select:none}
.vlm-s{position:relative;height:calc(150*var(--u));overflow:hidden}
.vlm-v{position:absolute;left:calc(8*var(--u));top:calc(45*var(--u));width:calc(84*var(--u));height:calc(60*var(--u));transition:transform .9s cubic-bezier(.5,0,.2,1)}
.vlm-v[data-front]{z-index:30;pointer-events:none}
.vlm[data-at="2"] .vlm-v{transform:translateY(calc(8*var(--u)))}
.vlm[data-at="3"] .vlm-v{transform:translateY(calc(26*var(--u)))}
.vlm[data-at="4"] .vlm-v{transform:translateY(calc(140*var(--u)));transition-duration:.62s;transition-timing-function:cubic-bezier(.5,0,.8,.7)}
.vlm-b{position:absolute;inset:0;background:${GRAIN},linear-gradient(#ffffff1f,#ffffff2b);box-shadow:inset 0 0 0 1px #ffffff2e;border-radius:calc(.4*var(--u))}
.vlm-b::after{content:"";position:absolute;inset:0;background:linear-gradient(#0009,#0000 34%);opacity:0;transition:opacity .5s}
.vlm:not([data-at="0"],[data-at="1"]) .vlm-b::after{opacity:1}
.vlm-k{position:absolute;inset:0;clip-path:polygon(0 0,50% 51%,100% 0,100% 100%,0 100%);background:${GRAIN},linear-gradient(#ffffff17,#ffffff24);backdrop-filter:blur(calc(.85*var(--u)));-webkit-backdrop-filter:blur(calc(.85*var(--u)))}
.vlm-v>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none;stroke:#fff;vector-effect:non-scaling-stroke}
.vlm-f{position:absolute;left:0;top:0;width:100%;height:50%;transform-origin:50% 0;transform:perspective(calc(190*var(--u))) rotateX(0deg);transition:transform .85s cubic-bezier(.45,0,.2,1)}
.vlm-v[data-front]>.vlm-f{transition:transform .425s cubic-bezier(.55,0,.9,.55) .425s,visibility 0s}
.vlm-v[data-back]>.vlm-f{transform:perspective(calc(190*var(--u))) rotateX(90deg);visibility:hidden;transition:transform .425s cubic-bezier(.55,0,.9,.55),visibility 0s .425s}
.vlm:not([data-at="0"],[data-at="1"]) .vlm-v[data-front]>.vlm-f{transform:perspective(calc(190*var(--u))) rotateX(90deg);visibility:hidden;transition:transform .425s cubic-bezier(.55,0,.9,.55),visibility 0s .425s}
.vlm:not([data-at="0"],[data-at="1"]) .vlm-v[data-back]>.vlm-f{transform:perspective(calc(190*var(--u))) rotateX(180deg);visibility:visible;transition:transform .6s ${SPRING} .425s,visibility 0s .425s}
.vlm-f i{position:absolute;inset:0;clip-path:polygon(0 0,100% 0,50% 100%);background:${GRAIN},linear-gradient(#ffffff1c,#ffffff33)}
.vlm-v[data-front] .vlm-f i{backdrop-filter:blur(calc(.3*var(--u)));-webkit-backdrop-filter:blur(calc(.3*var(--u)))}
.vlm-f>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none;stroke:#ffffff80}
.vlm-w{position:absolute;left:50%;top:100%;width:calc(9.400*var(--u));height:calc(9*var(--u));margin:calc(-5*var(--u)) calc(-4.700*var(--u));border-radius:47% 53% 51% 49%/52% 48% 52% 48%;background:radial-gradient(circle at 38% 30%,color-mix(in srgb,var(--c) 78%,#fff),var(--c) 34%,color-mix(in srgb,var(--c) 70%,#000));box-shadow:0 calc(.5*var(--u)) calc(1.100*var(--u)) #00000073,inset 0 0 0 calc(.5*var(--u)) color-mix(in srgb,var(--c) 84%,#000),inset 0 calc(.2*var(--u)) calc(.5*var(--u)) #ffffff5c;display:grid;place-items:center;color:color-mix(in srgb,var(--c) 56%,#000);font-size:calc(3.300*var(--u));font-weight:640;letter-spacing:-.04em;text-shadow:0 1px 0 #ffffff4d}
.vlm-v[data-back] .vlm-w{opacity:.62;color:#0000;text-shadow:none;box-shadow:none;background:color-mix(in srgb,var(--c) 74%,#a9a9a6)}
.vlm-y{position:absolute;z-index:31;left:0;top:0;width:100%;height:100%;overflow:visible;fill:none;stroke:var(--c);stroke-width:.62;stroke-linecap:round;pointer-events:none;filter:drop-shadow(0 calc(.4*var(--u)) calc(.4*var(--u)) #0006)}
.vlm-c,.vlm-p{position:absolute;left:50%;top:0;padding:0;border:0;background:none;font:inherit;color:#1b1a18;text-align:left;will-change:transform;touch-action:none}
.vlm-c{z-index:12;width:calc(86*var(--u));height:calc(59*var(--u));margin-left:calc(-43*var(--u));transform:translate(var(--dx,0px),calc(46.500*var(--u) + var(--dy,0px))) scale(.855);transition:transform .9s ${SPRING}}
.vlm-c>div,.vlm-p>div{position:absolute;inset:0;overflow:hidden}
.vlm-c::before{content:"";position:absolute;inset:calc(-.3*var(--u));background:var(--p);filter:url(#vlm-rough) drop-shadow(0 calc(.9*var(--u)) calc(1.300*var(--u)) #00000059)}
.vlm[data-at="2"] .vlm-c{transform:translateY(calc(52*var(--u))) scale(.855)}
.vlm[data-at="3"] .vlm-c{transform:translateY(calc(7*var(--u))) scale(.855)}
.vlm[data-at="4"] .vlm-c{z-index:40;transform:translate(var(--dx,0px),calc(6*var(--u) + var(--dy,0px))) rotate(-3deg)}
.vlm-p{z-index:11;width:calc(var(--w)*var(--u));height:calc(var(--h)*var(--u));margin:calc(var(--h)*-.5*var(--u)) calc(var(--w)*-.5*var(--u));transform:translate(calc((var(--x) - 50)*.22*var(--u)),calc(76*var(--u))) rotate(calc(90deg + var(--t))) scale(.72);transition:transform .95s ${SPRING},opacity .2s;transition-delay:calc(var(--i)*45ms)}
.vlm[data-at="0"] .vlm-p,.vlm[data-at="1"] .vlm-p{opacity:.0}
.vlm[data-at="2"] .vlm-p{transform:translate(calc((var(--x) - 50)*.22*var(--u)),calc(84*var(--u))) rotate(calc(90deg + var(--t))) scale(.72)}
.vlm[data-at="3"] .vlm-p{transform:translate(calc((var(--x) - 50)*.22*var(--u)),calc(103*var(--u))) rotate(calc(90deg + var(--t))) scale(.72)}
.vlm[data-at="4"] .vlm-p{z-index:41;transition:transform .95s ${SPRING},z-index 0s .2s;transform:translate(calc((var(--x) - 50)*var(--u) + var(--dx,0px)),calc(var(--y)*var(--u) + var(--dy,0px))) rotate(var(--t))}
.vlm[data-at="4"] :is(.vlm-c,.vlm-p){cursor:grab}
.vlm :is(.vlm-c,.vlm-p)[data-up]{cursor:grabbing;transition:transform 0s!important;z-index:60!important}
.vlm-p[data-kind=stamp]{filter:drop-shadow(0 calc(.5*var(--u)) calc(.7*var(--u)) #00000066)}
.vlm-p[data-kind=stamp]::before{content:"";position:absolute;inset:0;background:var(--p);--z:calc(2*var(--u));-webkit-mask:linear-gradient(#000 0 0) 50%/calc(100% - var(--z)) calc(100% - var(--z)) no-repeat,radial-gradient(circle calc(.56*var(--u)),#0000 94%,#000) calc(var(--z)/-2) calc(var(--z)/-2)/var(--z) var(--z);mask:linear-gradient(#000 0 0) 50%/calc(100% - var(--z)) calc(100% - var(--z)) no-repeat,radial-gradient(circle calc(.56*var(--u)),#0000 94%,#000) calc(var(--z)/-2) calc(var(--z)/-2)/var(--z) var(--z)}
.vlm-p[data-kind=stamp]>div{inset:calc(1.700*var(--u))}
.vlm-p[data-kind=tag]::before{content:"";position:absolute;inset:0;background:radial-gradient(circle calc(1*var(--u)) at 50% calc(4.400*var(--u)),#0000 96%,var(--p));filter:url(#vlm-rough) drop-shadow(0 calc(.9*var(--u)) calc(1.300*var(--u)) #00000059)}
.vlm-p[data-kind=tag]>svg{position:absolute;left:50%;top:calc(-8*var(--u));width:calc(16*var(--u));height:calc(16*var(--u));margin-left:calc(-14*var(--u));overflow:visible;fill:none;stroke:var(--c);stroke-width:.6;stroke-linecap:round}
.vlm-o{position:absolute;z-index:50;left:calc(8*var(--u));top:calc(45*var(--u));width:calc(84*var(--u));height:calc(60*var(--u));padding:0;border:0;background:none;cursor:pointer;outline-offset:calc(1.500*var(--u));outline-color:#8fb0ff;-webkit-tap-highlight-color:transparent}
.vlm:not([data-at="0"]) .vlm-o{display:none}
.vlm-x{position:absolute;z-index:70;right:calc(4*var(--u));bottom:calc(3*var(--u));height:32px;padding:0 14px;border:0;border-radius:16px;background:#ffffff1f;color:#fff;font:inherit;font-size:13px;font-weight:540;cursor:pointer;opacity:0;visibility:hidden;transition:opacity .3s,background-color .2s;outline-color:#8fb0ff}
.vlm[data-at="4"] .vlm-x{opacity:1;visibility:visible;transition-delay:.7s}
.vlm-x:hover{background:#ffffff38}
@media (hover:hover){.vlm-s:has(.vlm-o:hover) .vlm-w{filter:brightness(1.12)}}
@media (prefers-reduced-motion:reduce){.vlm *{transition-duration:.01s!important;transition-delay:0s!important}}
`;
/** The string around it: t is 0 when it is tight, and 1 when it has fallen out of sight. */
const rope = (t: number) => {
  const d = t * t * 118, a = Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5) * 7, s = t * 9, y = 74 + d;
  const line = (o: number, k: number) => `M${8 - a * 0.4} ${y + o - a * k}C${30 - a} ${y + o + a * 0.9} ${38 + a} ${y + o - a * 0.3 * k} 50 ${y + o * 0.4 + a * 0.55}S${74 - a} ${y + o + a * 1.5 * k} ${92 + a * 0.4} ${y + o * 0.2 + a * 0.5}`;
  return `${line(-0.9, 1)}${line(0.9, 0.35)}M50 ${y + a * 0.55}C${47 - s * 0.2} ${y + 6 + a * 0.3} ${51 - a * 0.3} ${y + 11} ${45.5 - s * 0.3} ${y + 16 + a * 0.3}M50 ${y + a * 0.55}C${54 + s * 0.2} ${y + 7} ${50 + a * 0.4} ${y + 13} ${54.5 + s * 0.4} ${y + 19 + a * 0.2}`;
};
const WAIT = [0, 720, 1150, 1250];

export function Vellum({ card, pieces = [], seal, color = "#a8182a", paper = "#f6f2e2", label = "A letter. Open it", defaultOpen = false, onChange, className, style }: VellumProps) {
  const [at, setAt] = useState(defaultOpen ? 4 : 0), id = useId().replace(/\W/g, "");
  const line = useRef<SVGPathElement>(null), tm = useRef(0), raf = useRef(0), root = useRef<HTMLDivElement>(null), top = useRef(60);
  useEffect(() => () => { clearTimeout(tm.current); cancelAnimationFrame(raf.current); }, []);
  const string = (off: boolean) => {
    const t0 = performance.now(), ms = off ? 820 : 620;
    cancelAnimationFrame(raf.current);
    const f = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), q = off ? k : 1 - (1 - (1 - k) ** 3);
      line.current?.setAttribute("d", rope(off ? q : 1 - (1 - q)));
      if (k < 1) raf.current = requestAnimationFrame(f);
    };
    raf.current = requestAnimationFrame(f);
  };
  const go = (open: boolean) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    clearTimeout(tm.current);
    onChange?.(open);
    root.current?.querySelectorAll<HTMLElement>(".vlm-c,.vlm-p").forEach((e) => { e.style.removeProperty("--dx"); e.style.removeProperty("--dy"); e.style.zIndex = ""; });
    if (still) { setAt(open ? 4 : 0); line.current?.setAttribute("d", rope(open ? 1 : 0)); return; }
    const step = (n: number) => {
      setAt(n);
      if (n === (open ? 1 : 0)) string(open);
      if (n !== (open ? 4 : 0)) tm.current = window.setTimeout(() => step(n + (open ? 1 : -1)), open ? WAIT[n] : 760);
    };
    step(open ? 1 : 3);
  };
  const take = (e: RPointer<HTMLElement>) => {
    if (at !== 4 || e.button) return;
    const el = e.currentTarget, pid = e.pointerId, s = getComputedStyle(el), x0 = e.clientX - (parseFloat(s.getPropertyValue("--dx")) || 0), y0 = e.clientY - (parseFloat(s.getPropertyValue("--dy")) || 0), b = root.current!.getBoundingClientRect(), r = el.getBoundingClientRect(), gx = e.clientX - (r.left + r.width / 2), gy = e.clientY - (r.top + r.height / 2);
    el.setPointerCapture(pid); el.dataset.up = "";
    const move = (m: PointerEvent) => {
      if (m.pointerId !== pid) return;
      // The middle of it stays on the table.
      const cx = Math.max(b.left, Math.min(b.right, m.clientX - gx)) + gx, cy = Math.max(b.top, Math.min(b.bottom, m.clientY - gy)) + gy;
      el.style.setProperty("--dx", `${cx - x0}px`); el.style.setProperty("--dy", `${cy - y0}px`);
    };
    const up = (m: PointerEvent) => {
      if (m.pointerId !== pid) return;
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      el.style.zIndex = String(41 + (top.current++ % 18)); delete el.dataset.up;
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };
  const flap = (front: boolean) => <div className="vlm-f"><i /><svg viewBox="0 0 84 30" preserveAspectRatio="none"><path d="M0 0 42 30 84 0" strokeWidth=".3" /></svg><div className="vlm-w">{front ? seal : null}</div></div>;
  return (
    <div ref={root} className={className ? `vlm ${className}` : "vlm"} data-at={at} style={{ "--c": color, "--p": paper, ...style } as CSSProperties}>
      <style href="vellum" precedence="default">{CSS}</style>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden><filter id="vlm-rough"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="3.500" /></filter></svg>
      <div className="vlm-s">
        <div className="vlm-v" data-back="" aria-hidden><div className="vlm-b" />{flap(false)}</div>
        {pieces.map((p, i) => (
          <div key={i} className="vlm-p" data-kind={p.kind} aria-hidden={at < 4} onPointerDown={take} style={{ "--x": p.x, "--y": p.y, "--w": p.kind === "stamp" ? Math.round(p.w / 2) * 2 : p.w, "--h": p.kind === "stamp" ? Math.round(p.h / 2) * 2 : p.h, "--t": `${p.turn ?? 0}deg`, "--i": i, ...(p.paper ? { "--p": p.paper } : {}) } as CSSProperties}>
            <div>{p.children}</div>{p.kind === "tag" ? <svg viewBox="0 0 16 16" aria-hidden><path d="M14 12.400C13.500 4 9-1 4.500 1.500S-.5 10 .8 16" /></svg> : null}
          </div>
        ))}
        <div className="vlm-c" aria-hidden={at < 3} onPointerDown={take}><div>{card}</div></div>
        <div className="vlm-v" data-front="" aria-hidden>
          <div className="vlm-k" />
          <svg viewBox="0 0 84 60" preserveAspectRatio="none"><path d="M0 0 42 30.600 84 0M0 60 33 24M84 60 51 24" strokeWidth=".22" opacity=".42" /><path d="M.1 0V59.900H83.900V0" strokeWidth=".3" opacity=".6" /></svg>
          {flap(true)}
        </div>
        <svg className="vlm-y" viewBox="0 0 100 150" aria-hidden style={{ visibility: at > 1 ? "hidden" : undefined }}><path ref={line} id={`${id}r`} d={rope(defaultOpen ? 1 : 0)} /></svg>
        <button type="button" className="vlm-o" aria-label={label} onClick={() => go(true)} />
        <button type="button" className="vlm-x" onClick={() => go(false)}>Put it back</button>
      </div>
    </div>
  );
}

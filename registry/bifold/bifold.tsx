"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
  Bifold: a printed card, folded once. Pull the cover over, flick it or press it, and it opens on a picture two pages
  wide. While it turns, the print goes out of focus and dark, more so the further it is from the fold. React only.
*/

export type BifoldProps = {
  /** What is on the front. Sizes in em grow with the card: 1em is a twentieth of its width. */
  cover: ReactNode;
  /** What is inside, as one sheet two pages wide. */
  inside: ReactNode;
  /** Width of one page in px. It gets smaller where there is no room for two. */
  width?: number;
  /** Height of a page for each 1 of width. */
  ratio?: number;
  radius?: number;
  /** Colour of the paper behind both. */
  paper?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What the card is, for screen readers. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.bif{container-type:inline-size;width:100%}
.bif-s{--w:min(var(--page),calc(50cqw - 10px));position:relative;width:var(--w);height:calc(var(--w)*var(--ratio));margin:calc(var(--w)*.14) auto;font-size:calc(var(--w)/20);line-height:1.3;perspective:calc(var(--w)*5);cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.bif-s:active{cursor:grabbing}
.bif-m,.bif-l{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
.bif-l{transform-origin:0 50%}
.bif-f{position:absolute;inset:0;overflow:hidden;background:var(--paper);-webkit-backface-visibility:hidden;backface-visibility:hidden}
.bif-r{border-radius:0 var(--r) var(--r) 0}
.bif-b{border-radius:var(--r) 0 0 var(--r);transform:rotateY(180deg)}
.bif-c{position:absolute;inset:0}
.bif-2>.bif-c>*,.bif-c>.bif-2{position:absolute;top:0;width:200%;height:100%}
.bif-n{pointer-events:none}
.bif-n1{filter:blur(.22em);opacity:0}
.bif-n2{filter:blur(.8em);opacity:0}
.bif-d{position:absolute;inset:-1px;opacity:0;pointer-events:none}
.bif-g{position:absolute;inset:0;border-radius:var(--r);box-shadow:0 .1em .3em #0000001f,0 1.2em 2.4em -.9em #00000047;transform-origin:100% 50%;pointer-events:none}
.bif button.bif-k{position:absolute;width:1px;height:1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%)}
.bif-k:focus-visible+.bif-m::after{content:"";position:absolute;inset:-8px;border:2px solid currentColor;border-radius:calc(var(--r) + 8px)}
`;

const MASK = { cover: ["linear-gradient(90deg,transparent 4%,#000 42%)", "linear-gradient(90deg,transparent 30%,#000 88%)"], back: ["linear-gradient(270deg,transparent 0%,#000 34%)", "linear-gradient(270deg,transparent 22%,#000 80%)"] };
const DARK = (way: number) => `linear-gradient(${way}deg,transparent,#0000001f 25%,#00000080 60%,#000000f0)`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Bifold({ cover, inside, width = 320, ratio = 1.4, radius = 14, paper = "#fff", open, defaultOpen = false, onOpenChange, label = "Folded card", className, style }: BifoldProps) {
  const [own, setOwn] = useState(defaultOpen);
  const on = open ?? own;
  const stage = useRef<HTMLDivElement>(null);
  const run = useRef<{ to: (v: number, speed?: number) => void } | null>(null);
  const say = useRef<(v: boolean) => void>(() => {});
  const first = useRef(on);
  useEffect(() => { say.current = (v) => { if (v !== on) { setOwn(v); onOpenChange?.(v); } if (open !== undefined && v !== open) run.current?.to(open ? 1 : 0); }; });
  useEffect(() => { run.current?.to(on ? 1 : 0); }, [on]);

  useEffect(() => {
    const el = stage.current!, get = (s: string) => [...el.querySelectorAll<HTMLElement>(s)];
    const [move] = get(".bif-m"), [leaf] = get(".bif-l"), [front, back] = get(".bif-l>.bif-f"), [cast] = get(".bif-cast"), [ground] = get(".bif-g");
    const parts = [front!, back!].map((f) => ({ near: f.querySelector<HTMLElement>(".bif-n1")!, far: f.querySelector<HTMLElement>(".bif-n2")!, dark: f.querySelector<HTMLElement>(".bif-d")! }));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = first.current ? 1 : 0, v = 0, goal = p, aim = p, raf = 0, last = 0, held = false;

    const draw = () => {
      const q = clamp(p);
      move!.style.transform = `translateX(${q * 50}%)`;
      leaf!.style.transform = `rotateY(${-180 * q}deg)`;
      // The front is worst standing up; the back is out of focus until it is well on its way down.
      [Math.min(q * 2.2, 1), clamp((1 - q) * 2.6)].forEach((s, i) => {
        const { near, far, dark } = parts[i]!;
        near.style.opacity = String(clamp(s * 2.4));
        far.style.opacity = String(clamp(s * 1.7 - 0.25));
        dark.style.opacity = String(clamp(s * 1.05));
      });
      cast!.style.opacity = String(clamp((1 - q) * 1.25) * 0.8);
      ground!.style.transform = `scaleX(${1 + clamp(-Math.cos(Math.PI * q))})`;
      // Only the side that can be seen can be used.
      front!.style.visibility = q < 0.55 ? "visible" : "hidden";
      back!.style.visibility = q > 0.45 ? "visible" : "hidden";
    };
    const loop = (t: number) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000);
      last = t;
      for (let i = 0; i < 4; i++) { v += ((aim - p) * 74 - v * 16.6) * (dt / 4); p += v * (dt / 4); }
      // It lands, it does not bounce.
      if ((p > 1 && v > 0) || (p < 0 && v < 0)) { p = clamp(p); v = 0; }
      const done = Math.abs(aim - p) < 0.0006 && Math.abs(v) < 0.004;
      if (done) { p = aim; v = 0; }
      draw();
      if (done) { raf = 0; last = 0; } else raf = requestAnimationFrame(loop);
    };
    const go = (to: number) => { aim = to; if (calm) { p = to; v = 0; draw(); } else if (!raf) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
    run.current = { to: (to, speed) => { goal = to; if (speed !== undefined) v = speed; if (!held) go(to); } };
    draw();

    let id = -1, x0 = 0, p0 = 0, far = 0, px = 0, pt = 0, speed = 0, tap: EventTarget | null = null;
    const down = (e: PointerEvent) => {
      if (e.button || id !== -1) return;
      id = e.pointerId; x0 = px = e.clientX; pt = e.timeStamp; far = speed = 0; tap = e.target; held = true; p0 = p; stop();
    };
    const drag = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        // An invitation: the cover lifts a little under the pointer.
        if (id === -1 && !held && e.pointerType === "mouse" && goal === 0 && aim === 0 && p < 0.01) go(0.07);
        return;
      }
      far = Math.max(far, Math.abs(e.clientX - x0));
      if (far < 4) return;
      if (!el.hasPointerCapture(id)) el.setPointerCapture(id);
      const dt = Math.max(1, e.timeStamp - pt), way = -1 / (el.offsetWidth * 1.6);
      speed += ((((e.clientX - px) * way) / dt) * 1000 - speed) * Math.min(1, dt / 40);
      px = e.clientX; pt = e.timeStamp;
      p = clamp(p0 + (e.clientX - x0) * way);
      draw();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1; held = false;
      if (e.type === "pointercancel") { go(goal); return; }
      if (far < 4 && (tap as Element | null)?.closest("a,button,input")) { go(goal); return; }
      if (e.timeStamp - pt > 80) speed = 0;
      const next = far < 4 ? 1 - goal : p + speed * 0.16 > 0.5 ? 1 : 0;
      v = far < 4 ? 0 : speed; goal = next;
      go(next);
      say.current(next === 1);
    };
    const leave = () => { if (id === -1 && aim !== goal) go(goal); };
    const click = (e: Event) => { if (far >= 4) { e.preventDefault(); e.stopPropagation(); } };
    const grab = (e: Event) => e.preventDefault();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", click, true);
    el.addEventListener("dragstart", grab);
    return () => {
      stop(); run.current = null;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", grab);
    };
  }, []);

  const wide = (side: "left" | "right") => <div className="bif-2" style={{ [side]: 0 }}>{inside}</div>;
  const face = (what: ReactNode, side: "cover" | "back", shown: boolean) => (
    <>
      <div className="bif-c" inert={!shown}>{what}</div>
      {[1, 2].map((n) => <div key={n} className={`bif-c bif-n bif-n${n}`} aria-hidden inert style={{ maskImage: MASK[side][n - 1], WebkitMaskImage: MASK[side][n - 1] }}>{what}</div>)}
      <div className="bif-d" style={{ background: DARK(side === "cover" ? 90 : 270) }} />
    </>
  );
  return (
    <div className={`bif${className ? ` ${className}` : ""}`} role="group" aria-label={label} style={{ "--page": `${width}px`, "--ratio": ratio, "--r": `${radius}px`, "--paper": paper, ...style } as CSSProperties}>
      <style href="bif" precedence="default">{CSS}</style>
      <div ref={stage} className="bif-s">
        <button type="button" className="bif-k" aria-expanded={on} onClick={(e) => { if (e.detail === 0) say.current(!on); }}>{on ? "Close" : "Open"} {label}</button>
        <div className="bif-m">
          <div className="bif-g" />
          <div className="bif-f bif-r">
            <div className="bif-c" inert={!on}>{wide("right")}</div>
            <div className="bif-d bif-cast" style={{ background: "linear-gradient(90deg,#000000d9,#000000a6)" }} />
          </div>
          <div className="bif-l">
            <div className="bif-f bif-r">{face(cover, "cover", !on)}</div>
            <div className="bif-f bif-b">{face(wide("left"), "back", on)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

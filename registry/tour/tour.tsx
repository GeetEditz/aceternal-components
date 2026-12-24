"use client";

/*
  Tour: shows people around a page. One window in the dark moves from thing to thing: its front edge runs ahead, the
  back follows, and it closes around what it is about. Self-contained: React only.
*/

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export type TourStep = { /** CSS selector of the thing to show. */ target: string; title: string; text: ReactNode };

export type TourProps = {
  steps: TourStep[];
  open: boolean;
  /** Runs when it ends. `done` is true after the last step. */
  onClose: (done: boolean) => void;
  /** Space around the target and roundness of the window, in pixels. */
  space?: number;
  radius?: number;
  nextLabel?: string;
  doneLabel?: string;
  skipLabel?: string;
  shade?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  accentInk?: string;
};

const CSS = `
.tour{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;overflow:hidden}
.tour::backdrop{background:none}
.tour-hole{position:absolute;left:0;top:0;pointer-events:none}
.tour-card{position:absolute;left:0;top:0;width:min(340px,calc(100vw - 24px));box-sizing:border-box;padding:20px;border-radius:20px;box-shadow:0 30px 60px -20px rgb(0 0 0/.5);font-size:16px;line-height:1.45}
.tour-card:focus{outline:0}
.tour button{height:44px;border:0;border-radius:12px;padding:0 16px;font:inherit;font-weight:550;cursor:pointer}
.tour button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@keyframes tour-in{from{opacity:0;transform:translateY(7px)}}
.tour-text{animation:tour-in .34s .08s cubic-bezier(.2,.8,.2,1) backwards}
.tour-dots{display:flex;gap:5px}
.tour-dots i{width:7px;height:7px;border-radius:4px;transition:width .4s cubic-bezier(.25,1.3,.35,1),background-color .3s}
@media(prefers-reduced-motion:reduce){.tour *{animation:none!important;transition:none!important}}
`;

export function Tour({ steps, open, onClose, space = 8, radius = 16, nextLabel = "Next", doneLabel = "Got it", skipLabel = "Skip", shade = "rgb(10 10 14 / .66)", ink = "#111113", paper = "#ffffff", accent = "#111113", accentInk = "#ffffff" }: TourProps) {
  const box = useRef<HTMLDialogElement>(null);
  const hole = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const back = useRef<Element | null>(null);
  const now = useRef(0);
  const id = useId();
  const [at, setAt] = useState(0);
  const [was, setWas] = useState(open);
  if (was !== open) {
    setWas(open);
    if (open) setAt(0);
  }
  const step = steps[at];
  const find = (i: number) => (steps[i] ? document.querySelector(steps[i]!.target) : null);

  useLayoutEffect(() => {
    now.current = at;
    if (!open) return;
    const t = find(at)?.getBoundingClientRect();
    // Bring it into view first when it is out of sight.
    if (t && (t.top < 70 || t.bottom > innerHeight - 70)) find(at)!.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the steps are read when the step changes
  }, [at, open]);

  useEffect(() => {
    const d = box.current;
    if (!open || !d) return;
    back.current = document.activeElement;
    d.showModal();
    card.current?.focus({ preventScroll: true });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 0 : 260 });
    // The four edges of the window: left, top, right, bottom. Each has its own place and speed.
    let edge: number[] | null = null;
    const speed = [0, 0, 0, 0];
    let [cx, cy] = [NaN, NaN];
    let raf = 0;
    let last = performance.now();
    const run = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000);
      last = t;
      const r = document.querySelector(steps[now.current]?.target ?? "body")?.getBoundingClientRect();
      const [vw, vh] = [innerWidth, innerHeight];
      const goal = r && r.width ? [Math.max(4, r.left - space), Math.max(4, r.top - space), Math.min(vw - 4, r.right + space), Math.min(vh - 4, r.bottom + space)] : [vw / 2, vh / 2, vw / 2, vh / 2];
      if (!edge) edge = calm ? [...goal] : [goal[0]! - 60, goal[1]! - 60, goal[2]! + 60, goal[3]! + 60];
      for (let i = 0; i < 4; i++) {
        const far = goal[i]! - edge[i]!;
        // An edge that moves outwards goes ahead, one that moves inwards follows.
        const ahead = i < 2 ? far < 0 : far > 0;
        const k = ahead ? 330 : 120;
        speed[i] = calm ? 0 : speed[i]! + (far * k - speed[i]! * 2 * Math.sqrt(k) * 0.86) * dt;
        edge[i] = calm ? goal[i]! : edge[i]! + speed[i]! * dt;
      }
      const [l, tp, rt, b] = edge as [number, number, number, number];
      const h = hole.current;
      if (h) {
        h.style.transform = `translate(${l}px, ${tp}px)`;
        h.style.width = `${Math.max(0, rt - l)}px`;
        h.style.height = `${Math.max(0, b - tp)}px`;
      }
      const c = card.current;
      if (c) {
        const [w, hh] = [c.offsetWidth, c.offsetHeight];
        const below = goal[3]! + 14 + hh < vh - 8;
        const above = goal[1]! - 14 - hh > 8;
        const beside = goal[2]! + 14 + w < vw - 8;
        const x = !below && !above && beside ? goal[2]! + 14 : Math.max(12, Math.min(vw - w - 12, (goal[0]! + goal[2]!) / 2 - w / 2));
        const y = below ? goal[3]! + 14 : above ? goal[1]! - 14 - hh : beside ? Math.max(12, Math.min(vh - hh - 12, goal[1]!)) : vh - hh - 12;
        const k = calm || Number.isNaN(cx) ? 1 : 1 - Math.exp(-dt * 11);
        cx = Number.isNaN(cx) ? x : cx + (x - cx) * k;
        cy = Number.isNaN(cy) ? y : cy + (y - cy) * k;
        c.style.transform = `translate(${cx}px, ${cy}px)`;
      }
      raf = requestAnimationFrame(run);
    };
    run(last);
    return () => {
      cancelAnimationFrame(raf);
      d.close();
      (back.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [open, steps, space]);

  const go = (by: number) => {
    if (at + by >= steps.length) return onClose(true);
    setAt(Math.max(0, at + by));
  };
  if (!open || !step) return null;
  return (
    <dialog
      ref={box}
      className="tour"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      style={{ color: ink }}
    >
      <div ref={hole} className="tour-hole" style={{ borderRadius: radius, boxShadow: `0 0 0 200vmax ${shade}` }} />
      <div ref={card} className="tour-card" tabIndex={-1} style={{ background: paper }}>
        <div key={at} className="tour-text" aria-live="polite">
          <strong id={id} style={{ display: "block", fontSize: 19, fontWeight: 600, letterSpacing: "-0.02em" }}>{step.title}</strong>
          <div style={{ marginTop: 5, color: `color-mix(in oklab, ${ink} 74%, ${paper})` }}>{step.text}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18 }}>
          <span className="tour-dots" role="img" aria-label={`Step ${at + 1} of ${steps.length}`}>
            {steps.map((_, i) => <i key={i} style={{ width: i === at ? 22 : undefined, background: i === at ? accent : `color-mix(in oklab, ${ink} 20%, ${paper})` }} />)}
          </span>
          <span style={{ display: "flex", gap: 4 }}>
            {at < steps.length - 1 ? <button type="button" onClick={() => onClose(false)} style={{ background: "none", color: "inherit" }}>{skipLabel}</button> : null}
            <button type="button" onClick={() => go(1)} style={{ background: accent, color: accentInk }}>{at < steps.length - 1 ? nextLabel : doneLabel}</button>
          </span>
        </div>
      </div>
      <style href="aceternal-tour" precedence="default">{CSS}</style>
    </dialog>
  );
}

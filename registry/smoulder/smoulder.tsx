"use client";

/**
 * Smoulder: a paragraph that catches fire as you scroll. A glow runs through the letters, lifts them for a moment, and leaves them dark behind it.
 *
 * The idea comes from the text "A bit about us" on two26.studio. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, type CSSProperties } from "react";

export type SmoulderProps = {
  /** The text. */
  children: string;
  /** A short line above it. */
  label?: string;
  /** Small tags that pop up once the glow has passed. x and y are percent of the text. */
  tags?: { text: string; x: number; y: number }[];
  /** How many letters glow at once. */
  spread?: number;
  /** How far you scroll until it is done, in screen heights. */
  length?: number;
  /** How much larger a letter gets while it glows. */
  lift?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.smd{box-sizing:border-box;width:100%;color:var(--smd-i);background:var(--smd-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.smd *{box-sizing:border-box}
.smd p,.smd ul,.smd ol{margin:0;padding:0;list-style:none}
:where(.smd) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.smd :focus-visible{outline:3px solid var(--smd-i);outline-offset:2px}
.smd{position:relative}.smd-pin{position:sticky;top:0;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px clamp(18px,6vw,110px);text-align:center;container-type:inline-size}
.smd-lb{font-weight:600;font-size:17px;margin:0 0 clamp(24px,5vh,56px)!important}
.smd-b{position:relative;max-width:min(1180px,100%)}.smd-t{font-size:clamp(33px,6.600cqw,92px);line-height:1.12;letter-spacing:-.045em;font-weight:650;text-wrap:balance}
.smd-w{display:inline-block;white-space:nowrap}.smd-w>span{display:inline-block;color:color-mix(in srgb,var(--smd-a) 47%,var(--smd-p))}
.smd-g{position:absolute;padding:8px 16px;border-radius:22px;background:var(--smd-a);color:#fff;font-weight:600;white-space:nowrap;transform:translate(calc(var(--x)*-1%),-50%) rotate(var(--r)) scale(0);transition:transform .5s cubic-bezier(.3,1.7,.4,1);pointer-events:none}.smd-g[data-on]{transform:translate(calc(var(--x)*-1%),-50%) rotate(var(--r)) scale(1)}
.smd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.smd,.smd *{transition:none!important;animation:none!important}}
@media (prefers-reduced-motion:reduce){.smd{height:auto!important}.smd-w>span{color:var(--smd-i)!important}.smd-g{transform:translate(calc(var(--x)*-1%),-50%) rotate(var(--r))!important}}
`;

export function Smoulder({ children, label, tags = [], spread = 13, length = 1.3, lift = 0.12, ink = "#0b0a09", paper = "#f7eee7", accent = "#ff5400", className, style }: SmoulderProps) {
  const root = useRef<HTMLDivElement>(null), text = useRef<HTMLParagraphElement>(null);
  const words = useMemo(() => { let n = 0; return children.split(/\s+/).filter(Boolean).map((w) => ({ w, at: (n += [...w].length) - [...w].length })); }, [children]);
  useEffect(() => {
    const el = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = [...text.current!.querySelectorAll<HTMLElement>(".smd-w>span")], notes = [...el.querySelectorAll<HTMLElement>(".smd-g")], was: number[] = [];
    let raf = 0, now: number | null = null, last = 0;
    const draw = (t: number) => {
      const r = el.getBoundingClientRect(), room = r.height - innerHeight, goal = Math.max(0, Math.min(1, (-r.top + innerHeight * 0.12) / Math.max(1, room))), dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      now = now === null ? goal : now + (goal - now) * (1 - Math.exp(-dt * 9));
      const still = Math.abs(goal - now) < 0.0004;
      if (still) now = goal;
      const head = now * (all.length + spread);
      all.forEach((s, i) => {
        // 0 is untouched, 1 is burnt out.
        const k = Math.max(0, Math.min(1, (head - i) / spread));
        if (was[i] === k) return;
        was[i] = k;
        if (k === 0 || k === 1) { s.style.color = k ? "var(--smd-i)" : ""; s.style.transform = ""; return; }
        const bell = Math.sin(Math.PI * k) ** 1.3, tilt = (((i * 7919) % 101) / 50 - 1) * 4.2;
        s.style.color = k < 0.5 ? `color-mix(in srgb,var(--smd-a) ${(47 + Math.min(1, k / 0.42) * 53).toFixed(1)}%,var(--smd-p))` : `color-mix(in srgb,var(--smd-i) ${(((k - 0.5) / 0.5) ** 1.2 * 100).toFixed(1)}%,var(--smd-a))`;
        s.style.transform = `scale(${(1 + bell * lift).toFixed(4)}) rotate(${(bell * tilt).toFixed(2)}deg)`;
      });
      notes.forEach((g) => g.toggleAttribute("data-on", now! > Math.max(0.1, Math.min(0.97, Number(g.dataset.y) / 100))));
      raf = still ? 0 : requestAnimationFrame(draw);
      if (still) last = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    go();
    addEventListener("scroll", go, { passive: true, capture: true });
    addEventListener("resize", go);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", go, { capture: true }); removeEventListener("resize", go); };
  }, [words, spread, lift, tags.length]);
  return (
    <div ref={root} className={`smd${className ? ` ${className}` : ""}`} style={{ height: `${(1 + length) * 100}vh`, "--smd-i": ink, "--smd-p": paper, "--smd-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-smoulder" precedence="default">{CSS}</style>
      <div className="smd-pin">
        {label ? <p className="smd-lb">{label}</p> : null}
        <div className="smd-b">
          <p ref={text} className="smd-t"><span className="smd-sr">{children}</span><span aria-hidden>{words.map(({ w, at }, i) => <span key={i}><span className="smd-w">{[...w].map((c, k) => <span key={at + k}>{c}</span>)}</span>{" "}</span>)}</span></p>
          {tags.map((g, i) => <span key={g.text} className="smd-g" data-y={g.y} style={{ left: `${g.x}%`, top: `${g.y}%`, "--x": g.x, "--r": `${i % 2 ? -5 : 4}deg` } as CSSProperties}>{g.text}</span>)}
        </div>
      </div>
    </div>
  );
}

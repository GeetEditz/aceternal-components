"use client";

/**
 * Updraft: pictures that rise in a spiral around your words. Each one hangs on an invisible pole in the middle and turns once around it on its way up.
 *
 * The idea comes from the "Behind the scenes" part of studiomarcar.com. This is an independent version of it.
 */

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type UpdraftProps = {
  /** The pictures: images, videos or anything that fills a square. Twelve to thirty work well. */
  items: ReactNode[];
  /** The words in the middle. Every line break starts a new line. */
  title: string;
  /** What stands below the words, such as a link. */
  children?: ReactNode;
  /** How many times each picture goes around. */
  turns?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.upd{box-sizing:border-box;width:100%;color:var(--upd-i);background:var(--upd-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.upd *{box-sizing:border-box}
.upd p,.upd ul,.upd ol{margin:0;padding:0;list-style:none}
:where(.upd) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.upd :focus-visible{outline:3px solid var(--upd-i);outline-offset:2px}
.upd{position:relative;container-type:inline-size;overflow:clip}
.upd-w{--s:20cqw;--r:15cqw;--g:4cqw;position:relative}.upd-w::after{content:"";display:block;height:100vh;height:100svh}@container(max-width:640px){.upd-w{--s:33cqw;--r:9cqw;--g:9cqw}}
.upd-pin{position:sticky;top:0;height:100vh;height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:2;pointer-events:none}.upd-pin>*{pointer-events:auto}
.upd h2{margin:0;font-size:clamp(44px,8.200cqw,170px);line-height:.92;letter-spacing:-.055em;font-weight:700;pointer-events:none}.upd-l{display:block;overflow:clip;overflow-clip-margin:.04em;padding:.06em .05em .1em;margin:-.08em 0}.upd-l>span{display:inline-block;white-space:pre;transform:translateY(125%);transition:transform .9s cubic-bezier(.2,.9,.2,1);transition-delay:calc(var(--n)*28ms)}
.upd-c{margin-top:22px;opacity:0;transform:translateY(20px);transition:opacity .6s .5s,transform .7s .5s cubic-bezier(.2,.9,.2,1)}.upd[data-in] .upd-l>span,.upd[data-in] .upd-c{transform:none;opacity:1}
.upd-in{position:relative;height:calc(var(--g)*(var(--c) - 1) + var(--s))}.upd-3{position:absolute;inset:0;perspective:200cqw;perspective-origin:50% 50%}
.upd-i{position:absolute;left:calc(50cqw - var(--r) - var(--s));width:var(--s);height:var(--s);top:calc(var(--g)*var(--n));transform-origin:calc(var(--s) + var(--r)) 50%;overflow:hidden;visibility:hidden;will-change:transform}.upd-i>*{display:block;width:100%;height:100%;object-fit:cover}
@media (prefers-reduced-motion:reduce){.upd,.upd *{transition:none!important;animation:none!important}}
@media (prefers-reduced-motion:reduce){.upd-i{visibility:visible!important}.upd-i:nth-child(even){transform:translateX(calc(var(--s) + var(--r)*2))!important}}
`;

export function Updraft({ items, title, children, turns = 1, ink = "#f7f7f5", paper = "#111111", className, style }: UpdraftProps) {
  const root = useRef<HTMLElement>(null), field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, box = field.current!;
    const seen = new IntersectionObserver(([e]) => el.toggleAttribute("data-in", e!.isIntersecting), { rootMargin: "0px 0px -45% 0px" });
    seen.observe(el);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => seen.disconnect();
    let raf = 0, now: number | null = null, last = 0;
    const draw = (t: number) => {
      const vh = innerHeight, goal = box.getBoundingClientRect().top, dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      // The turning runs a moment behind the page, so a mouse wheel does not make it jerk.
      now = now === null || Math.abs(goal - now) > vh * 2 ? goal : now + (goal - now) * (1 - Math.exp(-dt * 11));
      const still = Math.abs(goal - now) < 0.3;
      if (still) now = goal;
      for (const c of box.firstElementChild!.children as HTMLCollectionOf<HTMLElement>) {
        const size = c.offsetHeight, p = (vh - now - c.offsetTop) / (vh + size), out = p <= 0 || p >= 1;
        c.style.visibility = out ? "hidden" : "visible";
        if (!out) c.style.transform = `rotateY(${(p * 360 * turns).toFixed(2)}deg)`;
      }
      raf = still ? 0 : requestAnimationFrame(draw);
      if (still) last = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    go();
    addEventListener("scroll", go, { passive: true, capture: true });
    addEventListener("resize", go);
    return () => { cancelAnimationFrame(raf); seen.disconnect(); removeEventListener("scroll", go, { capture: true }); removeEventListener("resize", go); };
  }, [items.length, turns]);
  const lines = title.split("\n");
  return (
    <section ref={root} className={`upd${className ? ` ${className}` : ""}`} style={{ "--upd-i": ink, "--upd-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-updraft" precedence="default">{CSS}</style>
      <div className="upd-w">
        <div className="upd-pin">
          <h2 aria-label={lines.join(" ")}>{lines.map((l, i) => { const before = lines.slice(0, i).join("").length; return <span key={i} className="upd-l" aria-hidden>{[...l].map((c, k) => <span key={k} style={{ "--n": before + k } as CSSProperties}>{c}</span>)}</span>; })}</h2>
          {children ? <div className="upd-c">{children}</div> : null}
        </div>
        <div ref={field} className="upd-in" style={{ "--c": items.length } as CSSProperties}><div className="upd-3">{items.map((it, i) => <div key={i} className="upd-i" style={{ "--n": i } as CSSProperties}>{it}</div>)}</div></div>
      </div>
    </section>
  );
}

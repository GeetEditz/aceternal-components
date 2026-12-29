"use client";

/**
 * Genie: windows that pour into the dock. Press the yellow button and the window is drawn down into its icon like water into a drain. Press the icon and it pours back out.
 *
 * The idea comes from macOS. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export type GenieWindow = {
  id: string;
  title: string;
  /** Picture in the dock. It fills its square. */
  icon: ReactNode;
  content: ReactNode;
  /** Place and size, as parts of the area from 0 to 1: left, top, width, height. */
  at: [number, number, number, number];
};
export type GenieProps = {
  windows: GenieWindow[];
  /** The open windows. The last one lies on top. */
  value: string[];
  onChange: (open: string[]) => void;
  /** Height of the whole area. */
  height?: number | string;
  /** How long the way takes, in milliseconds. Holding Shift makes it five times slower. */
  duration?: number;
  /** What lies behind the windows: any CSS background. */
  background?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.gne{box-sizing:border-box;width:100%;color:var(--gne-i);background:var(--gne-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.gne *{box-sizing:border-box}
.gne p,.gne ul,.gne ol{margin:0;padding:0;list-style:none}
:where(.gne) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.gne :focus-visible{outline:3px solid var(--gne-i);outline-offset:2px}
.gne{position:relative;overflow:hidden;border-radius:26px;isolation:isolate}
.gne-w{position:absolute;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:var(--gne-p);box-shadow:0 22px 50px -18px #0000008c,0 0 0 1px #0000001f}
.gne-t{flex:none;height:48px;display:flex;align-items:center;gap:2px;padding:0 16px 0 5px;font-weight:650;border-bottom:1px solid color-mix(in srgb,var(--gne-i) 11%,var(--gne-p))}.gne-t button{width:44px;height:44px;padding:0;border:0;background:none;display:grid;place-items:center;cursor:pointer}.gne-t i{width:19px;height:19px;border-radius:50%;background:#ffb62e;display:grid;place-items:center;color:#7a4a00}.gne-t svg{opacity:0;transition:opacity .12s}.gne-t button:hover svg,.gne-t button:focus-visible svg{opacity:1}
.gne-c{flex:1;min-height:0;overflow:hidden}
.gne-l{position:absolute;inset:0;pointer-events:none}.gne-l>div{position:absolute;left:0;top:0;overflow:hidden;transform-origin:0 0;will-change:transform}.gne-l>div>*{position:absolute!important;left:0!important;box-shadow:none!important}
.gne-d{position:absolute;left:50%;bottom:14px;translate:-50% 0;display:flex;gap:8px;padding:8px;border-radius:24px;background:color-mix(in srgb,var(--gne-p) 72%,transparent);backdrop-filter:blur(18px)}
.gne-d button{position:relative;width:58px;height:58px;padding:0;border:0;border-radius:16px;overflow:visible;background:none;cursor:pointer;transition:transform .35s cubic-bezier(.2,1.5,.4,1)}.gne-d button>span:first-child{display:block;width:100%;height:100%;border-radius:16px;overflow:hidden}.gne-d button>span:first-child>*{display:block;width:100%;height:100%;object-fit:cover}.gne-d button:active{transform:scale(.9)}@media (hover:hover){.gne-d button:hover{transform:translateY(-7px)}}
.gne-o{position:absolute;left:50%;bottom:-6px;width:5px;height:5px;margin-left:-2.500px;border-radius:50%;background:var(--gne-i)}
@media (prefers-reduced-motion:reduce){.gne,.gne *{transition:none!important;animation:none!important}}
`;

const soft = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

function Win({ w, open, z, area, duration, small, n, onMin, onTop }: { w: GenieWindow; open: boolean; z: number; area: RefObject<HTMLDivElement | null>; duration: number; small: boolean; n: number; onMin: () => void; onTop: () => void }) {
  const box = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), slow = useRef(false);
  const [first] = useState(open);
  const run = useRef({ p: open ? 0 : 1, raf: 0, was: open });

  useEffect(() => {
    const r = run.current, el = box.current!, lay = layer.current!;
    if (r.was === open) return;
    r.was = open;
    cancelAnimationFrame(r.raf);
    const goal = open ? 0 : 1;
    const end = () => { lay.replaceChildren(); r.p = goal; el.style.visibility = open ? "visible" : "hidden"; };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
    const W = el.offsetWidth, H = el.offsetHeight, X = el.offsetLeft, Y = el.offsetTop, base = area.current!.getBoundingClientRect();
    const icon = area.current!.querySelector(`[data-dock="${CSS_(w.id)}"]`)!.getBoundingClientRect();
    const tx = icon.left - base.left + icon.width / 2, ty = icon.top - base.top + icon.height * 0.55, tw = icon.width * 0.5;
    // The window, cut into thin strips that can each go their own way.
    const count = Math.ceil(H / 5), sh = H / count;
    if (!lay.childElementCount) {
      const one = el.cloneNode(true) as HTMLElement;
      one.style.cssText = `width:${W}px;height:${H}px;visibility:visible;margin:0`;
      one.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
      for (let i = 0; i < count; i++) {
        const s = document.createElement("div"), c = one.cloneNode(true) as HTMLElement;
        s.style.width = `${W}px`; s.style.height = `${sh + 0.8}px`; c.style.top = `${-i * sh}px`;
        s.append(c); lay.append(s);
      }
    }
    const strips = [...lay.children] as HTMLElement[];
    const draw = (p: number) => {
      const bend = soft(p / 0.42), foot = Y + H + (ty - Y - H) * soft(p / 0.42), head = Y + (ty - Y) * soft((p - 0.26) / 0.74);
      const side = (y: number) => { const u = soft((y - Y) / Math.max(1, ty - Y)) * bend; return [X + (tx - tw / 2 - X) * u, X + W + (tx + tw / 2 - X - W) * u] as const; };
      strips.forEach((s, i) => {
        const a = head + (foot - head) * (i / count), b = head + (foot - head) * ((i + 1) / count), [l, q] = side(a), [m, o] = side(b);
        const h = Math.max(0.01, (b - a) / sh);
        s.style.transform = `matrix(${((q - l) / W).toFixed(5)},0,${(((m + o - l - q) / 2) / sh).toFixed(5)},${h.toFixed(5)},${l.toFixed(2)},${a.toFixed(2)})`;
      });
      lay.style.opacity = p > 0.94 ? String(Math.max(0, (1 - p) / 0.06)) : "1";
    };
    draw(r.p); el.style.visibility = "hidden";
    let last = 0;
    const tick = (t: number) => {
      const d = last ? Math.min(40, t - last) : 0; last = t;
      r.p = goal ? Math.min(1, r.p + d / (duration * (slow.current ? 5 : 1))) : Math.max(0, r.p - d / (duration * (slow.current ? 5 : 1)));
      if (r.p === goal) return end();
      draw(r.p); r.raf = requestAnimationFrame(tick);
    };
    r.raf = requestAnimationFrame(tick);
  }, [open, w.id, area, duration]);
  useEffect(() => { const r = run.current; return () => cancelAnimationFrame(r.raf); }, []);
  useEffect(() => { const k = (e: globalThis.KeyboardEvent) => { slow.current = e.shiftKey; }; addEventListener("keydown", k); addEventListener("keyup", k); return () => { removeEventListener("keydown", k); removeEventListener("keyup", k); }; }, []);

  const [x, y, ww, h] = small ? [0.05 + n * 0.02, w.at[1], 0.86, w.at[3]] : w.at;
  return (
    <>
      <div ref={box} className="gne-w" role="group" aria-label={w.title} onPointerDown={onTop} style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${ww * 100}%`, height: `${h * 100}%`, zIndex: z, ...(first ? null : HIDDEN) }}>
        <div className="gne-t"><button type="button" aria-label={`Minimise ${w.title}`} onClick={onMin}><i><svg width="11" height="11" viewBox="0 0 11 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M2 5.500h7" /></svg></i></button>{w.title}</div>
        <div className="gne-c">{w.content}</div>
      </div>
      <div ref={layer} className="gne-l" style={{ zIndex: 60 }} aria-hidden inert />
    </>
  );
}
const HIDDEN: CSSProperties = { visibility: "hidden" };
const CSS_ = (s: string) => s.replace(/["\\]/g, "\\$&");

/** How large the thing is now, in pixels. */
function useSize(ref: RefObject<HTMLElement | null>, first: [number, number]) {
  const [s, set] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set([Math.round(e!.contentRect.width), Math.round(e!.contentRect.height)]));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return s;
}

export function Genie({ windows, value, onChange, height = 560, duration = 620, background = "#9fc4ea", ink = "#111113", paper = "#ffffff", className, style }: GenieProps) {
  const area = useRef<HTMLDivElement>(null);
  const [w] = useSize(area, [1000, 560]);
  const others = (id: string) => value.filter((v) => v !== id);
  return (
    <div ref={area} className={`gne${className ? ` ${className}` : ""}`} style={{ "--gne-i": ink, "--gne-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-genie" precedence="default">{CSS}</style>
      <div style={{ height, background }}>
        {windows.map((x, n) => <Win key={x.id} w={x} n={n} open={value.includes(x.id)} z={1 + value.indexOf(x.id)} area={area} duration={duration} small={w < 620} onMin={() => onChange(others(x.id))} onTop={() => { if (value.at(-1) !== x.id && value.includes(x.id)) onChange([...others(x.id), x.id]); }} />)}
        <div className="gne-d" style={{ zIndex: 50 }}>
          {windows.map((x) => <button key={x.id} type="button" data-dock={x.id} aria-label={x.title} aria-pressed={value.includes(x.id)} onClick={() => onChange(value.at(-1) === x.id ? others(x.id) : [...others(x.id), x.id])}><span>{x.icon}</span>{value.includes(x.id) ? <span className="gne-o" /> : null}</button>)}
        </div>
      </div>
    </div>
  );
}

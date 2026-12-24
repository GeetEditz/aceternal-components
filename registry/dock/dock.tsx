"use client";

/*
  Dock: your icons stand in an arc around a picture. As the page scrolls they drop one after another into a dock at
  the bottom of the screen, which opens a place for each. Scroll back up and they return. Self-contained: React only.
  The idea comes from the opening of adityajaiswal.com. This is an independent version of it.
*/

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type DockItem = {
  id: string;
  label: string;
  /** Fills the whole tile: an image, or an svg with its own background. */
  icon: ReactNode;
  /** A link. With "#section" the dock also marks the section you are in. */
  href?: string;
  onClick?: () => void;
};

export type DockProps = {
  /** The icons that start around the picture. */
  items: DockItem[];
  /** Icons that are in the dock from the beginning. On narrow screens only the last ones that fit are shown. */
  pinned?: DockItem[];
  /** What the icons stand around, such as a portrait or a logo. */
  children: ReactNode;
  /** Pixels of scrolling until the last icon has landed. */
  length?: number;
  /** Size of an icon in the dock. */
  size?: number;
  /** Size of an icon around the picture. */
  bigSize?: number;
  /** Id of the marked item. Leave out to follow the sections on the page. */
  active?: string;
  /** Icons grow under the mouse. */
  magnify?: boolean;
  /** Name of the dock for screen readers. */
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.dck{display:grid;place-items:center;padding:calc(var(--dck-big) + 64px) 0 0}
.dck-nav{position:fixed;left:0;top:0;width:0;height:0;z-index:40;visibility:hidden}
.dck-nav[data-ready]{visibility:visible}
.dck-bar{position:absolute;left:0;top:0;box-sizing:border-box;border-radius:24px;background:color-mix(in srgb,var(--dck-p) 74%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);box-shadow:0 0 0 1px color-mix(in srgb,var(--dck-i) 8%,transparent),0 10px 30px -8px rgb(0 0 0/.22)}
.dck-line{position:absolute;left:0;top:20%;bottom:20%;width:1px;background:color-mix(in srgb,var(--dck-i) 22%,transparent)}
.dck-item{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}
.dck-hit{all:unset;box-sizing:border-box;position:absolute;display:block;cursor:pointer;border-radius:24%;-webkit-tap-highlight-color:transparent;will-change:transform}
.dck-hit:focus-visible{outline:3px solid var(--dck-i);outline-offset:4px}
.dck-hit span{display:block;width:100%;height:100%}
.dck-hit:active .dck-tile{filter:brightness(.78)}
.dck-hit .dck-tile{border-radius:24%;overflow:hidden;box-shadow:0 6px 16px -6px rgb(0 0 0/.35);transition:filter .15s}
.dck-tile{position:relative}
.dck-tile::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1.5px rgb(140 140 140/.22)}
.dck-tile>*{display:block;width:100%;height:100%;object-fit:cover}
.dck-tip{position:absolute;left:0;top:0;padding:6px 10px;border-radius:9px;background:var(--dck-i);color:var(--dck-p);font-size:13px;font-weight:600;line-height:1.2;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .14s}
.dck-hit:focus-visible+.dck-tip{opacity:1}
@media(hover:hover){.dck-hit:hover+.dck-tip{opacity:1}}
.dck-dot{position:absolute;left:-2px;width:4px;height:4px;border-radius:50%;background:var(--dck-i);opacity:0;transition:opacity .2s}
.dck-nav[data-ready] .dck-pop{animation:dck-pop .62s calc(var(--n)*55ms + .1s) both}
.dck-bob{animation:dck-bob 5.6s calc(var(--n)*-1.1s) ease-in-out infinite alternate}
@keyframes dck-pop{0%{transform:scale(0);opacity:0;animation-timing-function:cubic-bezier(.2,.7,.3,1)}42%{transform:scale(1.16);opacity:1;animation-timing-function:ease-in-out}72%{transform:scale(.97)}100%{transform:none;opacity:1}}
@keyframes dck-bob{from{transform:translateY(calc(var(--air)*-5px))}to{transform:translateY(calc(var(--air)*5px))}}
@media(prefers-reduced-motion:reduce){.dck-nav .dck-pop,.dck-bob{animation:none!important}}
`;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/* Almost even, with soft ends. Goes on past 1 so that a landing may overshoot. */
const ease = (t: number) => (t <= 0 ? t * 0.4 : t >= 1 ? 1 + (t - 1) * 0.4 : t * 0.4 + t * t * (3 - 2 * t) * 0.6);
/* Angles on half an ellipse. With many icons they stand at even distances along the curve, so that none overlap. */
const stand = (n: number, rx: number, ry: number) => {
  const even = Array.from({ length: n }, (_, i) => (n > 1 ? ((i / (n - 1)) * 2 - 1) * 1.4 : 0));
  const way = [0];
  for (let k = 1; k <= 60; k++) {
    const a = -1.4 + (2.8 * (k - 0.5)) / 60;
    way.push(way[k - 1]! + Math.hypot(rx * Math.cos(a), ry * Math.sin(a)) * (2.8 / 60));
  }
  const all = way[60]!;
  if (n < 6) return { angles: even, all };
  const angles = even.map((_, i) => {
    const d = (all * i) / (n - 1);
    const k = Math.max(1, way.findIndex((w) => w >= d - 0.001));
    return -1.4 + (2.8 * (k - 1 + (d - way[k - 1]!) / (way[k]! - way[k - 1]!))) / 60;
  });
  return { angles, all };
};
const PAD = 10; // room around the icons in the dock, and between them
const LINE = 14; // width of the divider
const EDGE = 8; // from the dock to the bottom of the screen
const GROW = 0.7;
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Dock({ items, pinned = [], children, length = 360, size = 50, bigSize = 84, active, magnify = true, label = "Dock", ink = "#0c0c0e", paper = "#ffffff", className, style }: DockProps) {
  const middle = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const live = useRef({ active, magnify, length, size, bigSize, items });
  const wake = useRef(() => {});
  const [here, setHere] = useState<string>();
  const n = items.length;
  const count = n + pinned.length;

  useLayout(() => {
    live.current = { active, magnify, length, size, bigSize, items };
    wake.current();
  });

  useLayout(() => {
    const root = nav.current!;
    const bar = root.querySelector<HTMLElement>(".dck-bar")!;
    const line = root.querySelector<HTMLElement>(".dck-line")!;
    const els = [...root.querySelectorAll<HTMLElement>(".dck-item")].map((el) => ({
      el,
      hit: el.querySelector<HTMLElement>(".dck-hit")!,
      turn: el.querySelector<HTMLElement>(".dck-turn")!,
      tip: el.querySelector<HTMLElement>(".dck-tip")!,
      dot: el.querySelector<HTMLElement>(".dck-dot")!,
    }));
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const p = Array.from({ length: n }, () => ({ at: 0, v: 0 }));
    let hover = 0;
    let over = false;
    let mouse = 0;
    let frame = 0;
    let last = 0;
    let first = true;

    const draw = (now: number) => {
      frame = 0;
      const { length, magnify, bigSize, items } = live.current;
      const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016);
      // Read first, then write.
      const W = document.documentElement.clientWidth;
      const H = root.ownerDocument.defaultView!.innerHeight;
      const c = middle.current!.getBoundingClientRect();
      const room = document.documentElement.scrollHeight - H;
      let current = "";
      for (const it of items) if (it.href && it.href.length > 1 && it.href[0] === "#" && (document.getElementById(it.href.slice(1))?.getBoundingClientRect().top ?? Infinity) < H * 0.5) current = it.id;

      // The dock has to fit: first leave out pinned icons, then make all of them smaller.
      const wide = W - 24 - PAD;
      const shown = pinned.length ? clamp(Math.floor((wide - LINE - n * 54) / 54), 1, pinned.length) : 0;
      const pitch = Math.min(live.current.size + PAD, (wide - (shown && n ? LINE : 0)) / Math.max(1, n + shown));
      const gap = Math.min(PAD, pitch * 0.17);
      const base = pitch - gap;
      const rx = Math.min(c.width / 2 + bigSize * (2.35 + Math.max(0, n - 5) * 0.4), W / 2 - (W < 640 ? 50 : bigSize * 0.7));
      const small = W < 640 ? bigSize * (2 / 3) : bigSize;
      const ry = c.height / 2 + small / 2 + 54;
      const { angles, all } = stand(n, rx, ry);
      const big = n > 5 ? Math.min(small, all / (n - 1) / 1.32) : small;
      const tile = Math.max(big, base * (1 + GROW));
      const cx = c.left + c.width / 2;
      const cy = c.top + c.height / 2;

      // How far every icon is on its way. It starts when the picture begins to leave.
      const end = Math.max(1, Math.min(length, room));
      const gone = Math.min(cy + scrollY, H * 0.4) - cy;
      const flight = n > 1 ? end * 0.67 : end;
      let busy = false;
      p.forEach((s, i) => {
        const to = clamp((gone - (n > 1 ? ((end - flight) * i) / (n - 1) : 0)) / flight);
        if (still.matches) s.at = gone > end * 0.4 ? 1 : 0;
        else if (first) s.at = to;
        else {
          for (let k = 0; k < 4; k++) {
            s.v += ((to - s.at) * 260 - s.v * 25) * (dt / 4);
            s.at += s.v * (dt / 4);
          }
          if (Math.abs(to - s.at) < 0.0004 && Math.abs(s.v) < 0.004) [s.at, s.v] = [to, 0];
          else busy = true;
        }
      });
      const aim = over && magnify ? 1 : 0;
      hover = still.matches ? aim : mix(hover, aim, 1 - Math.exp(-dt * 16));
      if (Math.abs(aim - hover) < 0.002) hover = aim;
      else busy = true;

      // Places in the dock. An icon that is on its way opens its place in the last part of the flight.
      const open = p.map((s) => ease(clamp((s.at - 0.38) / 0.62)));
      const sum = open.reduce((a, b) => a + b, 0);
      const split = shown ? LINE * clamp(sum) : 0;
      const total = (sum + shown) * pitch + split + gap;
      const left = (W - total) / 2;
      const reach = pitch * 2.5;
      // In a narrow window it grows less, so that it never leaves the screen.
      const most = clamp((W - 16 - total) / reach, 0, GROW);
      const grow = (x: number) => (Math.abs(x - mouse) < reach ? hover * most * Math.cos(((x - mouse) / reach) * (Math.PI / 2)) ** 2 : 0);
      // The space an icon gains pushes the others away from the mouse.
      const push = (x: number) => {
        const d = clamp(x - mouse, -reach, reach);
        return x + hover * most * (d / 2 + (reach / (2 * Math.PI)) * Math.sin((Math.PI * d) / reach));
      };
      const floor = H - EDGE - gap;
      const mark = live.current.active ?? current;
      let x = left + gap / 2;
      els.forEach((e, i) => {
        const fan = i < n;
        const skip = !fan && i - n < pinned.length - shown;
        e.el.style.display = skip ? "none" : "";
        if (skip) return;
        const w = fan ? open[i]! * pitch : pitch;
        if (i - n === pinned.length - shown) x += split;
        const spot = x + w / 2;
        x += w;
        const t = fan ? ease(p[i]!.at) : 1;
        const near = clamp(t);
        const f = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
        const a = angles[i] ?? 0;
        const s = fan ? mix(big, base * (1 + grow(spot)), near) : base * (1 + grow(spot));
        const X = fan ? mix(cx + rx * Math.sin(a), push(spot), t) : push(spot);
        const Y = fan ? mix(cy - ry * Math.cos(a), floor - s / 2, t) : floor - s / 2;
        e.el.style.transform = `translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,0)`;
        Object.assign(e.hit.style, { width: `${tile}px`, height: `${tile}px`, left: `${-tile / 2}px`, top: `${-tile / 2}px`, transform: `scale(${(s / tile).toFixed(4)})` });
        if (fan) {
          e.turn.style.transform = `rotate(${((i % 2 ? -6 : 9) * Math.sign(f) * (1 - near)).toFixed(2)}deg)`;
          e.turn.style.setProperty("--air", (1 - near).toFixed(3));
        }
        const half = e.tip.offsetWidth / 2;
        e.tip.style.transform = `translate(${(clamp(X, half + 8, W - half - 8) - X).toFixed(1)}px,${(-s / 2 - 10).toFixed(1)}px) translate(-50%,-100%)`;
        e.dot.style.top = `${s / 2 + gap / 2 - 2}px`;
        e.dot.style.opacity = near > 0.97 && mark === e.el.dataset.id ? "1" : "0";
      });
      const l = push(left);
      const r = push(left + total);
      bar.style.width = `${r - l}px`;
      bar.style.height = `${base + gap * 2}px`;
      bar.style.transform = `translate3d(${l.toFixed(2)}px,${H - EDGE - base - gap * 2}px,0)`;
      bar.style.opacity = shown ? "1" : `${clamp(sum * 2)}`;
      line.style.opacity = shown ? `${clamp(sum)}` : "0";
      line.style.transform = `translateX(${(push(left + gap / 2 + sum * pitch + split / 2) - l).toFixed(2)}px)`;
      root.dataset.ready = "";
      setHere(mark);
      first = false;
      last = busy ? now : 0;
      if (busy) frame = requestAnimationFrame(draw);
    };
    const go = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    wake.current = go;
    const move = (e: PointerEvent) => {
      const was = over;
      over = e.pointerType === "mouse" && e.clientY > innerHeight - EDGE - bar.offsetHeight - (was ? 36 : 0) && root.contains(e.target as Node);
      if (over) mouse = e.clientX;
      if (over || was) go();
    };
    const leave = () => {
      over = false;
      go();
    };
    draw(performance.now());
    const size = new ResizeObserver(go);
    size.observe(document.documentElement);
    size.observe(middle.current!);
    addEventListener("scroll", go, { passive: true });
    addEventListener("resize", go);
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    still.addEventListener("change", go);
    return () => {
      cancelAnimationFrame(frame);
      wake.current = () => {};
      size.disconnect();
      removeEventListener("scroll", go);
      removeEventListener("resize", go);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      still.removeEventListener("change", go);
    };
  }, [n, count, pinned.length]);

  const vars = { "--dck-i": ink, "--dck-p": paper, "--dck-big": `${bigSize}px` } as CSSProperties;
  return (
    <div className={`dck ${className ?? ""}`} style={{ ...vars, ...style }}>
      <style href="aceternal-dock" precedence="default">
        {CSS}
      </style>
      <div ref={middle}>{children}</div>
      <nav ref={nav} className="dck-nav" aria-label={label}>
        <div className="dck-bar">
          <i className="dck-line" />
        </div>
        {[...items, ...pinned].map((it, i) => {
          const face = (
            <span className="dck-turn">
              <span className={i < n ? "dck-pop" : undefined} style={{ "--n": i } as CSSProperties}>
                <span className={i < n ? "dck-bob" : undefined}>
                  <span className="dck-tile" aria-hidden="true">
                    {it.icon}
                  </span>
                </span>
              </span>
            </span>
          );
          return (
            <div key={it.id} className="dck-item" data-id={it.id}>
              {it.href ? (
                <a className="dck-hit" href={it.href} aria-label={it.label} aria-current={here === it.id ? "true" : undefined} onClick={it.onClick}>
                  {face}
                </a>
              ) : (
                <button type="button" className="dck-hit" aria-label={it.label} aria-current={here === it.id ? "true" : undefined} onClick={it.onClick}>
                  {face}
                </button>
              )}
              <span className="dck-tip" aria-hidden="true">
                {it.label}
              </span>
              <i className="dck-dot" />
            </div>
          );
        })}
      </nav>
    </div>
  );
}

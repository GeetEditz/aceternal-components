"use client";

/*
  Closer: look at a product part by part. Labels stand beside it; press one and it opens into its text while the
  camera glides to that part. Works with any picture or svg. Self-contained: React only.
  The idea comes from "Take a closer look" on Apple's product pages. This is an independent version of it.
*/

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type CloserPart = {
  id: string;
  title: string;
  text: ReactNode;
  /** The point to look at, from 0 to 1 across and down the picture, and how close to go. */
  view: { x: number; y: number; zoom: number };
};

export type CloserProps = {
  parts: CloserPart[];
  /** The product. As a function it gets the id of the open part, so the picture can answer to it. */
  children: ReactNode | ((active: string | null) => ReactNode);
  /** Width of the picture divided by its height. */
  aspect?: number;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (id: string | null) => void;
  height?: string;
  /** Name for screen readers. */
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.clo{position:relative;overflow:hidden;background:var(--clo-p);color:var(--clo-i);-webkit-tap-highlight-color:transparent}
.clo-pic{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.clo-pic>*{display:block;width:100%;height:100%}
.clo-veil{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s;background:linear-gradient(90deg,var(--clo-p) 38%,transparent 50%)}
.clo:has(.clo-part[data-open]) .clo-veil{opacity:1}
.clo-list{position:absolute;left:clamp(20px,6.5%,92px);top:0;bottom:0;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;justify-content:center;pointer-events:none}
.clo-part{position:relative;overflow:hidden;box-sizing:border-box;margin:6px 0;border-radius:27px;pointer-events:auto;background:color-mix(in srgb,var(--clo-i) 7%,color-mix(in srgb,var(--clo-p) 80%,transparent));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);transition:width .55s cubic-bezier(.3,.9,.2,1),height .55s cubic-bezier(.3,.9,.2,1),margin .55s cubic-bezier(.3,.9,.2,1),opacity .3s,background-color .2s}
.clo-part:not([data-open]):hover{background:color-mix(in srgb,var(--clo-i) 12%,color-mix(in srgb,var(--clo-p) 80%,transparent))}
.clo-part button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;height:54px;padding:0 24px 0 16px;white-space:nowrap;font-size:17px;font-weight:600;letter-spacing:-.02em;cursor:pointer;transition:opacity .3s .22s}
.clo-part button svg{flex:none}
.clo-part[data-open] button{opacity:0;pointer-events:none;transition:opacity .08s}
.clo-part:has(:focus-visible),.clo-ui:focus-visible{outline:3px solid var(--clo-i);outline-offset:3px}
.clo-text{position:absolute;left:0;top:0;box-sizing:border-box;padding:24px 28px;font-size:17px;line-height:1.45;letter-spacing:-.01em;opacity:0;visibility:hidden;transition:opacity .1s,visibility 0s .1s}
.clo-text p{margin:0}
.clo-part[data-open] .clo-text{opacity:1;visibility:visible;transition:opacity .35s .2s}
.clo-ui{all:unset;box-sizing:border-box;position:absolute;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:color-mix(in srgb,var(--clo-i) 9%,color-mix(in srgb,var(--clo-p) 85%,transparent));transition:opacity .3s,scale .4s cubic-bezier(.3,1.3,.5,1),visibility 0s}
.clo-ui:hover{background:color-mix(in srgb,var(--clo-i) 16%,color-mix(in srgb,var(--clo-p) 85%,transparent))}
.clo-ui:active{scale:.9}
.clo-ui[data-off]{opacity:0;scale:.6;visibility:hidden;transition:opacity .2s,scale .3s,visibility 0s .3s}
.clo-ui[aria-disabled=true]{opacity:.35;cursor:default}
@media(prefers-reduced-motion:reduce){.clo *{transition-duration:.01s!important;transition-delay:0s!important}}
`;
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const Icon = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function Closer({ parts, children, aspect = 4 / 3, value, defaultValue = null, onChange, height = "min(760px, 100svh)", label = "A closer look", ink = "#0c0c0e", paper = "#ececee", className, style }: CloserProps) {
  const [own, setOwn] = useState<string | null>(defaultValue);
  const open = value === undefined ? own : value;
  const index = parts.findIndex((p) => p.id === open);
  const root = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLDivElement>(null);
  const cam = useRef<{ now: number[]; speed: number[] } | null>(null);
  const run = useRef(() => {});

  const go = (id: string | null) => {
    if (value === undefined) setOwn(id);
    onChange?.(id);
  };
  const step = (by: number) => {
    const next = parts[index + by];
    if (next) go(next.id);
  };
  const close = () => {
    const was = index;
    go(null);
    requestAnimationFrame(() => root.current?.querySelectorAll<HTMLElement>(".clo-part button")[was]?.focus({ preventScroll: true }));
  };

  // The size of labels and texts, and where the camera has to go.
  useLayout(() => {
    const el = root.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const most = Math.max(1, ...parts.map((p) => p.view.zoom));
    let frame = 0;
    let last = 0;
    let goal = [0.5, 0.5, 0, 0, 0];
    let w = 0;
    let h = 0;
    const draw = () => {
      const [x, y, z, fx, fy] = cam.current!.now as [number, number, number, number, number];
      const s = Math.exp(z);
      pic.current!.style.transform = `translate3d(${(fx - x * w * s).toFixed(2)}px,${(fy - y * h * s).toFixed(2)}px,0) scale(${(s / most).toFixed(5)})`;
    };
    const tick = (now: number) => {
      const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016);
      last = now;
      const c = cam.current!;
      let busy = false;
      goal.forEach((g, i) => {
        for (let k = 0; k < 4; k++) {
          c.speed[i]! += ((g - c.now[i]!) * 46 - c.speed[i]! * 13.2) * (dt / 4);
          c.now[i]! += c.speed[i]! * (dt / 4);
        }
        const fine = i < 3 ? 0.00005 : 0.02;
        if (Math.abs(g - c.now[i]!) < fine && Math.abs(c.speed[i]!) < fine * 20) [c.now[i], c.speed[i]] = [g, 0];
        else busy = true;
      });
      draw();
      frame = busy ? requestAnimationFrame(tick) : 0;
      if (!busy) last = 0;
    };
    const place = (jump: boolean) => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      const narrow = W < 720;
      const list = el.querySelector<HTMLElement>(".clo-list")!;
      const room = narrow ? W - 40 : Math.min(424, W * 0.36);
      let tall = 0;
      list.querySelectorAll<HTMLElement>(".clo-part").forEach((part, i) => {
        const text = part.querySelector<HTMLElement>(".clo-text")!;
        text.style.width = `${room}px`;
        const on = i === index;
        const gone = narrow && index >= 0 && !on;
        const hgt = on ? text.offsetHeight : gone ? 0 : 54;
        tall += hgt + (gone ? 0 : 12);
        part.style.width = `${on ? room : Math.min(W - 40, part.querySelector("button")!.scrollWidth + 1)}px`;
        part.style.height = `${hgt}px`;
        part.style.margin = gone ? "0" : "";
        part.style.opacity = gone ? "0" : "";
        part.style.visibility = gone ? "hidden" : "";
      });
      list.style.justifyContent = narrow ? "flex-end" : "center";
      list.style.bottom = narrow ? (index >= 0 ? "76px" : "20px") : "0";
      const free = narrow ? H - tall - (index >= 0 ? 90 : 40) : H;
      w = narrow ? Math.min(W * 0.86, free * 0.84 * aspect) : Math.min(W * 0.52, H * 0.74 * aspect);
      h = w / aspect;
      pic.current!.style.width = `${w * most}px`;
      pic.current!.style.height = `${h * most}px`;
      const v = parts[index]?.view ?? { x: 0.5, y: 0.5, zoom: 1 };
      goal = [v.x, v.y, Math.log(v.zoom), narrow ? W / 2 : W * 0.67, narrow ? free / 2 + 10 : H / 2];
      if (jump || !cam.current || still.matches) {
        cam.current = { now: [...goal], speed: [0, 0, 0, 0, 0] };
        draw();
      } else if (!frame) frame = requestAnimationFrame(tick);
    };
    run.current = () => place(false);
    place(false);
    let first = true;
    const size = new ResizeObserver(() => {
      if (!first) place(true);
      first = false;
    });
    size.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
    };
  }, [index, parts, aspect]);

  // Texts have another height once the font is there.
  useEffect(() => {
    let live = true;
    document.fonts?.ready.then(() => live && run.current());
    return () => {
      live = false;
    };
  }, []);

  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      className={`clo ${className ?? ""}`}
      style={{ "--clo-i": ink, "--clo-p": paper, height, ...style } as CSSProperties}
      onKeyDown={(e) => {
        if (index < 0) return;
        if (e.key === "Escape") close();
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          step(e.key === "ArrowDown" ? 1 : -1);
        }
      }}
    >
      <style href="aceternal-closer" precedence="default">
        {CSS}
      </style>
      <div ref={pic} className="clo-pic">
        {typeof children === "function" ? children(open) : children}
      </div>
      <div className="clo-veil" />
      <ul className="clo-list">
        {parts.map((p, i) => (
          <li key={p.id} className="clo-part" data-open={i === index ? "" : undefined}>
            <button
              type="button"
              aria-expanded={i === index}
              tabIndex={i === index ? -1 : undefined}
              onClick={() => {
                go(p.id);
                root.current?.querySelector<HTMLElement>(".clo-close")?.focus({ preventScroll: true });
              }}
            >
              <Icon d="M10 1.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M10 6.500v7M6.500 10h7" />
              {p.title}
            </button>
            <div className="clo-text" aria-hidden={i !== index}>
              <p>
                <strong>{p.title}.</strong> {p.text}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="clo-steps">
        <button type="button" className="clo-ui clo-prev" data-off={index < 0 ? "" : undefined} aria-label="Previous" aria-disabled={index <= 0} onClick={() => step(-1)}>
          <Icon d="M4 13l6-6 6 6" />
        </button>
        <button type="button" className="clo-ui clo-next" data-off={index < 0 ? "" : undefined} aria-label="Next" aria-disabled={index === parts.length - 1} onClick={() => step(1)}>
          <Icon d="M4 7l6 6 6-6" />
        </button>
      </div>
      <button type="button" className="clo-ui clo-close" data-off={index < 0 ? "" : undefined} aria-label="Close" onClick={close}>
        <Icon d="M4.500 4.500l11 11M15.500 4.500l-11 11" />
      </button>
      <span aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
        {index >= 0 ? <>{parts[index]!.title}. {parts[index]!.text}</> : null}
      </span>
      <style href="aceternal-closer-ui" precedence="default">{`.clo-close{right:20px;top:20px}.clo-prev{left:20px;top:calc(50% - 50px)}.clo-next{left:20px;top:calc(50% + 6px)}.clo:has(.clo-part[data-open]) .clo-list{left:clamp(80px,6.5%,92px)}.clo-list{transition:left .5s cubic-bezier(.3,.9,.2,1)}.clo{container-type:inline-size}@container(max-width:719px){.clo .clo-veil{background:linear-gradient(0deg,var(--clo-p) 27%,transparent 36%)}.clo .clo-list,.clo:has(.clo-part[data-open]) .clo-list{left:20px!important}.clo-prev{top:auto;bottom:20px}.clo-next{left:72px;top:auto;bottom:20px}}`}</style>
    </div>
  );
}

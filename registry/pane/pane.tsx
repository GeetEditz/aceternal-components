"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer, type ReactNode } from "react";

/*
  Pane: a window for the inside of a page, with three lights in a metal capsule. Red closes it. Yellow folds the whole
  window into the capsule, and green lets it fill the room it is in, or puts it back. Take it by the top to move it.
  React only.
*/

export type PaneState = "normal" | "small" | "full";

export type PaneProps = {
  children?: ReactNode;
  /** Name of the window, in the middle of its top and for screen readers. */
  title?: string;
  /** Size of the window, in px. It gets smaller when there is less room. */
  width?: number;
  height?: number;
  /** Shown or closed. Leave it out and it closes for itself. */
  open?: boolean;
  onClose?: () => void;
  /** Leave it out and it remembers for itself. */
  state?: PaneState;
  defaultState?: PaneState;
  onStateChange?: (state: PaneState) => void;
  /** Height of the capsule with the lights, in px. */
  size?: number;
  paper?: string;
  ink?: string;
  /** Applied to the room the window lives in. Give it a height. */
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
/** All lengths are in --u, of which the capsule is 308 high and 703 wide, 127 from the edge of the window. */
const u = (n: number) => `calc(var(--u)*${n})`;
const MS = 520;
const CSS = `
.pnw{position:relative;width:100%;height:100%;min-height:0;pointer-events:none}
.pnw-w{position:absolute;left:0;top:0;pointer-events:auto;border-radius:${u(250)};color:var(--ink);transition:transform ${MS}ms ${SPRING},width ${MS}ms ${SPRING},height ${MS}ms ${SPRING},border-radius ${MS}ms ${SPRING}}
.pnw-w[data-hand]{transition:none}
.pnw-w[data-small]{border-radius:${u(154)}}
.pnw-z{position:absolute;inset:0;transition:scale .3s cubic-bezier(.4,0,.2,1),opacity .22s,visibility .3s}
.pnw-w[data-shut]{pointer-events:none}
.pnw-w[data-shut] .pnw-z{scale:.955;opacity:0;visibility:hidden}
.pnw-f{position:absolute;inset:0;border-radius:inherit;border-radius:${u(250)};overflow:hidden;background:var(--paper);box-shadow:0 0 0 max(.75px,${u(2)}) color-mix(in srgb,var(--paper) 72%,#8fb0c6),0 ${u(60)} ${u(140)} #0000000f,0 ${u(240)} ${u(420)} ${u(-120)} #00000026;transition:border-radius ${MS}ms ${SPRING}}
.pnw-w[data-small] .pnw-f{border-radius:${u(154)}}
.pnw-i{position:absolute;left:0;top:0;min-width:var(--iw);width:100%;height:100%;min-height:var(--ih);display:flex;flex-direction:column;transition:opacity .25s .08s}
.pnw-w[data-small] .pnw-i{opacity:0;visibility:hidden;transition:opacity .16s,visibility 0s .2s}
.pnw-h{flex:none;display:grid;place-items:center;height:${u(562)};padding:0 ${u(860)};font-size:15px;font-weight:600;letter-spacing:-.012em;white-space:nowrap;box-sizing:border-box}
.pnw-h span{max-width:100%;overflow:hidden;text-overflow:ellipsis}
.pnw-g{position:absolute;left:0;top:0;right:0;height:${u(562)};cursor:grab;touch-action:none}
.pnw-w[data-full] .pnw-g{cursor:default}
.pnw-g:active{cursor:grabbing}
.pnw-w[data-full] .pnw-g:active{cursor:default}
.pnw-c{flex:1;min-height:0;overflow:auto;scrollbar-width:none;overscroll-behavior:contain}
.pnw-c::-webkit-scrollbar{display:none}
.pnw-k{position:absolute;left:${u(127)};top:${u(127)};width:${u(703)};height:${u(308)};border-radius:${u(154)};touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;transition:left ${MS}ms ${SPRING},top ${MS}ms ${SPRING}}
.pnw-w[data-small] .pnw-k{left:0;top:0}
.pnw-k::before{content:"";position:absolute;left:0;right:0;top:${u(120)};height:${u(330)};background:radial-gradient(closest-side,#ff2a3a1f,#ff2a3a00) 0 0/${u(400)} 100% no-repeat,radial-gradient(closest-side,#ffc40026,#ffc40000) 50% 0/${u(420)} 100% no-repeat,radial-gradient(closest-side,#00d0521f,#00d05200) 100% 0/${u(400)} 100% no-repeat;filter:blur(${u(24)})}
.pnw-m{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(#f0f4f7,#d5d9dc 26%,#b2b2b2 50%,#d5d9dc 74%,#f0f5f8);box-shadow:0 0 0 max(.5px,${u(1.5)}) #cfdbe3}
.pnw-m::after{content:"";position:absolute;inset:${u(8)};border-radius:${u(146)};background:linear-gradient(#f8f9fb,#ebecee 22%,#dededc 47%,#dcdcda 53%,#ebecee 78%,#f8fafc)}
.pnw-k button{position:absolute;top:${u(73)};width:${u(163)};height:${u(163)};padding:0;border:0;border-radius:50%;background:var(--l);box-shadow:inset 0 0 0 max(.5px,${u(5)}) color-mix(in srgb,var(--l) 74%,#fff);cursor:pointer;outline-offset:2px;outline-color:#2f6bff;transition:scale .3s ${SPRING},filter .2s;-webkit-tap-highlight-color:transparent}
.pnw-k button::after{content:"";position:absolute;inset:${u(-19)}}
.pnw-k button:hover{filter:brightness(1.05) saturate(1.08)}
.pnw-k button:active{scale:.93;filter:brightness(.9)}
.pnw-k svg{display:block;width:100%;height:100%;overflow:visible}
.pnw-k svg g{transition:transform .45s ${SPRING};transform-box:fill-box;transform-origin:center}
.pnw-w[data-full] .pnw-k svg g{transform:rotate(180deg)}
@media (prefers-reduced-motion:reduce){.pnw *{transition-duration:.01s!important}}
`;

/** A sign pressed into a light: a bright lower edge, then the sign, darker towards its top. */
const Sign = ({ d, top, base, shine }: { d: string; top: string; base: string; shine: string }) => {
  const p = { d, fill: "none", stroke: "currentColor", strokeWidth: 10.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return <><path {...p} color={shine} transform="translate(0 2.6)" /><path {...p} color={top} /><path {...p} color={base} transform="translate(0 1.800)" strokeWidth={p.strokeWidth - 2.6} /></>;
};
const UP = "M94 52H114V72M112 54 90 76", LOW = "M71 113H51V93M53 111 75 89";

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Pane({ children, title = "Window", width = 520, height = 340, open, onClose, state, defaultState = "normal", onStateChange, size = 44, paper = "#ffffff", ink = "#17171a", className, style }: PaneProps) {
  const room = useRef<HTMLDivElement>(null), win = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultState);
  const [gone, setGone] = useState(false);
  const now = state ?? own, shut = open === undefined ? gone : !open, k = size / 308;
  const at = useRef({ x: 0, y: 0 });
  const place = useRef(() => {});

  useBefore(() => {
    place.current = () => {
      const r = room.current!, el = win.current!, W = r.clientWidth, H = r.clientHeight, w = Math.min(width, W), h = Math.min(height, H), p = at.current;
      // Kept as a distance from the middle, so that it stays put when the room changes.
      const big = now === "full", tiny = now === "small", cw = tiny ? 703 * k : big ? W : w, ch = tiny ? 308 * k : big ? H : h;
      p.x = Math.max((w - W) / 2, Math.min(tiny ? (W + w) / 2 - cw : (W - w) / 2, p.x));
      p.y = Math.max((h - H) / 2, Math.min(tiny ? (H + h) / 2 - ch : (H - h) / 2, p.y));
      el.style.width = `${cw}px`;
      el.style.height = `${ch}px`;
      el.style.transform = big ? "none" : `translate(${((W - w) / 2 + p.x).toFixed(1)}px,${((H - h) / 2 + p.y).toFixed(1)}px)`;
      el.style.setProperty("--iw", `${w}px`);
      el.style.setProperty("--ih", `${h}px`);
    };
    place.current();
  });
  useEffect(() => {
    const el = win.current!, o = new ResizeObserver(() => { el.dataset.hand = ""; place.current(); void el.offsetWidth; delete el.dataset.hand; });
    o.observe(room.current!);
    return () => o.disconnect();
  }, []);

  const set = (v: PaneState) => { setOwn(v); onStateChange?.(v); };
  const dragged = useRef(false);
  const down = (e: RPointer<HTMLDivElement>) => {
    dragged.current = false;
    if (e.button || now === "full") return;
    const el = win.current!, grip = e.currentTarget, id = e.pointerId, x0 = e.clientX, y0 = e.clientY, from = { ...at.current };
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      if (!dragged.current) { if (Math.hypot(m.clientX - x0, m.clientY - y0) < 5) return; dragged.current = true; grip.setPointerCapture(id); el.dataset.hand = ""; }
      at.current = { x: from.x + m.clientX - x0, y: from.y + m.clientY - y0 };
      place.current();
    };
    const up = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      for (const [n, f] of [["pointermove", move], ["pointerup", up], ["pointercancel", up]] as const) removeEventListener(n, f);
      delete el.dataset.hand;
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const press = (f: () => void) => () => { if (dragged.current) dragged.current = false; else f(); };
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
    dragged.current = false;
    if (!d || now === "full") return;
    e.preventDefault();
    at.current = { x: at.current.x + d[0]!, y: at.current.y + d[1]! };
    place.current();
  };
  const light = (x: number, c: string) => ({ left: u(x), "--l": c }) as CSSProperties;

  return (
    <div ref={room} className={className ? `pnw ${className}` : "pnw"} style={{ "--u": `${k}px`, "--paper": paper, "--ink": ink, ...style } as CSSProperties}>
      <style href="pane" precedence="default">{CSS}</style>
      <div ref={win} role="dialog" aria-label={title} aria-hidden={shut || undefined} inert={shut} className="pnw-w" data-small={now === "small" ? "" : undefined} data-full={now === "full" ? "" : undefined} data-shut={shut ? "" : undefined}>
        <div className="pnw-z">
          <div className="pnw-f">
            <div className="pnw-i" inert={now === "small"}>
              <div className="pnw-h"><span>{title}</span></div>
              <div className="pnw-c">{children}</div>
            </div>
            {now === "small" ? null : <div className="pnw-g" onPointerDown={down} onDoubleClick={() => set(now === "full" ? "normal" : "full")} />}
          </div>
          <div className="pnw-k" role="group" aria-label="Window" onPointerDown={down} onKeyDown={key}>
            <div className="pnw-m" />
            <button type="button" aria-label="Close" style={light(68.5, "#f50c14")} onClick={press(() => { setGone(true); onClose?.(); })}><svg viewBox="0 0 163 163" aria-hidden><Sign d="M62 62 103 103M103 62 62 103" top="#930000" base="#b00002" shine="#ff6a6c" /></svg></button>
            <button type="button" aria-label={now === "small" ? "Unfold" : "Fold up"} style={light(270.5, "#fec405")} onClick={press(() => set(now === "small" ? "normal" : "small"))}><svg viewBox="0 0 163 163" aria-hidden><Sign d="M59 82.500h45" top="#7a4e00" base="#9a6c04" shine="#ffe57a" /></svg></button>
            <button type="button" aria-label={now === "full" ? "Make smaller" : "Fill the room"} style={light(472.5, "#04cb4b")} onClick={press(() => set(now === "full" ? "normal" : "full"))}><svg viewBox="0 0 163 163" aria-hidden><g><Sign d={UP} top="#0c5200" base="#156c00" shine="#63e68f" /></g><g><Sign d={LOW} top="#0c5200" base="#156c00" shine="#63e68f" /></g></svg></button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

/*
  Crop: put a picture in its frame by hand. Pull it, zoom it, and straighten it on a ruler: however you turn it, it
  grows just enough to never show an empty corner. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type CropProps = {
  src: string;
  alt?: string;
  /** Width divided by height. */
  aspect?: number;
  /** Shows the frame as a circle, for profile pictures. */
  round?: boolean;
  /** Width of the picture that comes out, in pixels. */
  output?: number;
  onSave?: (picture: Blob) => void;
  saveLabel?: string;
  height?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

/* The middle of the frame as a place in the picture, measured from the middle of the picture. */
type Cut = { x: number; y: number; zoom: number; turn: number };
const START: Cut = { x: 0, y: 0, zoom: 1, turn: 0 };
const MOST = 45;
const EASE = "cubic-bezier(.25,1.1,.3,1)";
const CSS = `
.crp{width:100%;font-size:16px;font-variant-numeric:tabular-nums}
.crp-stage{position:relative;overflow:hidden;border-radius:22px;cursor:grab;touch-action:none;user-select:none}
.crp-stage:active{cursor:grabbing}
.crp-stage:focus-visible,.crp-ruler:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.crp-pic{position:absolute;left:50%;top:50%;max-width:none;pointer-events:none;will-change:transform}
.crp-frame{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none;box-sizing:border-box}
.crp-frame i{position:absolute;background:rgb(255 255 255/.75);opacity:0;transition:opacity .2s}
.crp[data-busy=true] .crp-frame i{opacity:1}
.crp-ruler{position:relative;height:62px;margin-top:10px;overflow:hidden;cursor:ew-resize;touch-action:pan-y;user-select:none;border-radius:14px;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
.crp-ticks{position:absolute;left:50%;top:0}
.crp-ticks i{position:absolute;bottom:-34px;width:1.5px;margin-left:-.75px;border-radius:1px}
.crp-bar{display:flex;align-items:center;gap:14px;margin-top:10px}
.crp-bar button{height:44px;padding:0 17px;border:0;border-radius:13px;font:inherit;font-weight:550;cursor:pointer;white-space:nowrap;transition:transform .2s,opacity .2s}
.crp-bar button:active{transform:scale(.96)}
.crp-bar button:disabled{opacity:.42;cursor:default}
.crp-bar button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.crp-zoom{position:relative;flex:1;height:44px;min-width:60px}
.crp-zoom input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}
.crp-knob{position:absolute;top:11px;width:22px;height:22px;border-radius:11px;pointer-events:none}
.crp-zoom input:focus-visible~.crp-knob{outline:2px solid currentColor;outline-offset:3px}
@media(prefers-reduced-motion:reduce){.crp *{transition:none!important}}
`;

export function Crop({ src, alt = "", aspect = 1, round = false, output = 800, onSave, saveLabel = "Save", height = 400, ink = "#111113", paper = "#ffffff", accent = "#1d3bff", className, style }: CropProps) {
  const stage = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  const [cut, setCut] = useState(START);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [width, setWidth] = useState(600);
  const [busy, setBusy] = useState(false);
  const [ease, setEase] = useState(false);
  const hands = useRef(new Map<number, { x: number; y: number }>());
  const free = useRef(START); // where the hand wants it, also when that is out of bounds
  const spin = useRef<{ x: number; turn: number } | null>(null);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);

  const H = Math.min(height - 48, (width - 40) / aspect);
  const W = H * aspect;
  const [sin, cos] = [Math.abs(Math.sin((cut.turn * Math.PI) / 180)), Math.abs(Math.cos((cut.turn * Math.PI) / 180))];
  /* The smallest scale at which the turned picture still covers the frame, and the room that is left to move. */
  const least = size.w ? Math.max((W * cos + H * sin) / size.w, (W * sin + H * cos) / size.h) : 1;
  const scale = least * cut.zoom;
  const room = (c: Cut) => {
    const a = (c.turn * Math.PI) / 180;
    const [s, k] = [Math.abs(Math.sin(a)), Math.abs(Math.cos(a))];
    const z = Math.max((W * k + H * s) / size.w, (W * s + H * k) / size.h) * c.zoom;
    return { x: Math.max(0, (size.w - (W * k + H * s) / z) / 2), y: Math.max(0, (size.h - (W * s + H * k) / z) / 2) };
  };
  const hold = (c: Cut, soft = 0): Cut => {
    const r = room(c);
    const lim = (v: number, m: number) => (Math.abs(v) <= m ? v : Math.sign(v) * (m + (Math.abs(v) - m) * soft));
    return { ...c, x: lim(c.x, r.x), y: lim(c.y, r.y) };
  };
  const set = (c: Cut, smooth = false) => {
    setEase(smooth);
    setCut(hold(c));
  };
  const zoomTo = (z: number, smooth = false) => set({ ...cut, zoom: Math.max(1, Math.min(4, z)) }, smooth);
  const show = () => {
    setBusy(true);
    clearTimeout(calm.current);
    calm.current = setTimeout(() => setBusy(false), 500);
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    // The picture can be there before React is.
    const p = pic.current;
    if (p?.complete && p.naturalWidth) setSize({ w: p.naturalWidth, h: p.naturalHeight });
    return () => {
      ro.disconnect();
      clearTimeout(calm.current);
    };
  }, []);
  const wheel = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => {
    wheel.current = (e) => {
      e.preventDefault();
      show();
      zoomTo(cut.zoom * Math.exp(-e.deltaY * 0.0016));
    };
  });
  useEffect(() => {
    const el = stage.current;
    const on = (e: WheelEvent) => wheel.current(e);
    el?.addEventListener("wheel", on, { passive: false });
    return () => el?.removeEventListener("wheel", on);
  }, []);

  /* A step on the screen as a step in the turned picture. */
  const inside = (dx: number, dy: number, turn: number, s: number) => {
    const a = (-turn * Math.PI) / 180;
    return { x: (dx * Math.cos(a) - dy * Math.sin(a)) / s, y: (dx * Math.sin(a) + dy * Math.cos(a)) / s };
  };
  const move = (e: React.PointerEvent) => {
    const was = hands.current.get(e.pointerId);
    if (!was) return;
    const two = [...hands.current.entries()].find(([id]) => id !== e.pointerId)?.[1];
    const d = inside(e.clientX - was.x, e.clientY - was.y, cut.turn, scale * (two ? 2 : 1));
    let f = { ...free.current, x: free.current.x - d.x, y: free.current.y - d.y };
    if (two) f = { ...f, zoom: Math.max(1, Math.min(4, (f.zoom * Math.hypot(e.clientX - two.x, e.clientY - two.y)) / Math.max(20, Math.hypot(was.x - two.x, was.y - two.y)))) };
    hands.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    free.current = f;
    setCut(hold(f, 0.3));
  };
  const up = (e: React.PointerEvent) => {
    if (!hands.current.delete(e.pointerId) || hands.current.size) return;
    setBusy(false);
    set(free.current, true);
  };
  const turnTo = (t: number) => {
    const v = Math.max(-MOST, Math.min(MOST, t));
    // It likes to be straight.
    set({ ...cut, turn: Math.abs(v) < 0.9 ? 0 : Math.round(v * 2) / 2 });
  };
  const save = () => {
    const p = pic.current;
    if (!p || !size.w) return;
    const c = document.createElement("canvas");
    c.width = output;
    c.height = Math.round(output / aspect);
    const g = c.getContext("2d")!;
    const k = (output / W) * scale;
    g.translate(c.width / 2, c.height / 2);
    g.rotate((cut.turn * Math.PI) / 180);
    g.scale(k, k);
    g.drawImage(p, -size.w / 2 - cut.x, -size.h / 2 - cut.y, size.w, size.h);
    c.toBlob((b) => b && onSave?.(b), "image/png");
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const same = cut.zoom === 1 && !cut.turn && Math.abs(cut.x) + Math.abs(cut.y) < 0.5;
  const pct = (cut.zoom - 1) / 3;
  const T = ease ? `transform .42s ${EASE}` : "none";

  return (
    <div className={`crp ${className ?? ""}`} data-busy={busy} style={{ color: ink, ...style }}>
      <div
        ref={stage}
        className="crp-stage"
        tabIndex={0}
        role="group"
        aria-label={`Picture in its frame${alt ? `: ${alt}` : ""}. Arrow keys move it, plus and minus zoom`}
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          hands.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          free.current = cut;
          clearTimeout(calm.current);
          setBusy(true);
          setEase(false);
        }}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={(e) => {
          const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
          if (d) {
            const s = inside(d[0]!, d[1]!, cut.turn, scale);
            set({ ...cut, x: cut.x - s.x, y: cut.y - s.y }, true);
          } else if (e.key === "+" || e.key === "=") zoomTo(cut.zoom * 1.12, true);
          else if (e.key === "-") zoomTo(cut.zoom / 1.12, true);
          else return;
          e.preventDefault();
          show();
        }}
        style={{ height, background: "#17171a" }}
      >
        <img
          ref={pic}
          src={src}
          crossOrigin="anonymous"
          alt=""
          draggable={false}
          className="crp-pic"
          onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          style={{ width: size.w || undefined, height: size.h || undefined, marginLeft: -size.w / 2, marginTop: -size.h / 2, opacity: size.w ? 1 : 0, transform: `rotate(${cut.turn}deg) scale(${scale}) translate(${-cut.x}px, ${-cut.y}px)`, transition: T }}
        />
        <div className="crp-frame" style={{ width: W, height: H, borderRadius: round ? "50%" : 6, border: "2px solid #fff", boxShadow: `0 0 0 100vmax rgb(12 12 14 / ${busy ? 0.42 : 0.68})`, transition: "box-shadow .25s", overflow: "visible" }}>
          {round ? null : [1, 2].flatMap((n) => [<i key={`v${n}`} style={{ left: `${(n * 100) / 3}%`, top: 0, bottom: 0, width: 1 }} />, <i key={`h${n}`} style={{ top: `${(n * 100) / 3}%`, left: 0, right: 0, height: 1 }} />])}
        </div>
      </div>
      <div
        className="crp-ruler"
        role="slider"
        tabIndex={0}
        aria-label="Straighten"
        aria-valuemin={-MOST}
        aria-valuemax={MOST}
        aria-valuenow={cut.turn}
        aria-valuetext={`${cut.turn} degrees`}
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          spin.current = { x: e.clientX, turn: cut.turn };
          clearTimeout(calm.current);
          setBusy(true);
        }}
        onPointerMove={(e) => spin.current && turnTo(spin.current.turn - (e.clientX - spin.current.x) / 7)}
        onPointerUp={() => {
          spin.current = null;
          setBusy(false);
        }}
        onPointerCancel={() => {
          spin.current = null;
          setBusy(false);
        }}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 10, PageDown: -10 }[e.key];
          if (!by) return;
          e.preventDefault();
          show();
          set({ ...cut, turn: Math.max(-MOST, Math.min(MOST, Math.round(cut.turn) + by)) }, true);
        }}
      >
        <strong aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 2, textAlign: "center", fontSize: 15, fontWeight: 600, color: cut.turn ? accent : ink }}>{cut.turn}°</strong>
        <div className="crp-ticks" aria-hidden style={{ top: 24, transform: `translateX(${-cut.turn * 7}px)`, transition: T }}>
          {Array.from({ length: MOST * 2 + 1 }, (_, i) => i - MOST).map((d) => <i key={d} style={{ left: d * 7, height: d % 15 === 0 ? 24 : d % 5 === 0 ? 16 : 9, background: d % 5 === 0 ? soft(74) : soft(34) }} />)}
        </div>
        <span aria-hidden style={{ position: "absolute", left: "calc(50% - 1.25px)", bottom: 3, width: 2.5, height: 34, borderRadius: 2, background: accent }} />
      </div>
      <div className="crp-bar">
        <button type="button" disabled={same} onClick={() => set(START, true)} style={{ background: soft(8), color: ink }}>Reset</button>
        <span className="crp-zoom">
          <input type="range" aria-label="Zoom" min={100} max={400} value={Math.round(cut.zoom * 100)} aria-valuetext={`${Math.round(cut.zoom * 100)} percent`} onChange={(e) => (show(), zoomTo(+e.target.value / 100))} />
          <span aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 20, height: 4, borderRadius: 2, pointerEvents: "none", background: `linear-gradient(90deg, ${ink} ${pct * 100}%, ${soft(16)} 0)` }} />
          <span aria-hidden className="crp-knob" style={{ left: `calc((100% - 22px) * ${pct})`, background: ink }} />
        </span>
        <button type="button" onClick={save} style={{ background: ink, color: paper }}>{saveLabel}</button>
      </div>
      <style href="aceternal-crop" precedence="default">{CSS}</style>
    </div>
  );
}

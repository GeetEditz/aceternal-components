"use client";

/*
  Signature: sign with a finger, a pen or a mouse. The ink is thin when you are quick and full when you are slow, and
  Undo pulls the last stroke back along the way it was drawn. Self-contained: React only.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

export type SignatureProps = {
  /** Runs after every change, with a transparent PNG, or null when it is empty. */
  onChange?: (png: string | null) => void;
  label?: string;
  hint?: string;
  /** Lets people type their name instead. */
  typed?: boolean;
  /** Font for a typed name. */
  font?: string;
  /** Thickness of the pen in pixels. */
  weight?: number;
  height?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

/* Places are kept as a part of the width, so the drawing scales with the page. */
type Dot = { x: number; y: number; w: number };
const CSS = `
.sgn{width:100%;font-size:16px}
.sgn-pad{position:relative;overflow:hidden;border-radius:22px}
.sgn-pad canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.sgn-pad input{position:absolute;left:0;right:0;bottom:22%;width:100%;box-sizing:border-box;padding:0 48px;border:0;outline:0;background:none;color:inherit;text-align:center;line-height:1.25}
.sgn-line{position:absolute;left:28px;right:28px;bottom:24%;height:1.5px;transform-origin:0 50%}
.sgn-hint{position:absolute;left:0;right:0;bottom:9%;text-align:center;font-size:15px;pointer-events:none;transition:opacity .25s}
.sgn-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px}
.sgn-bar button{height:44px;padding:0 15px;border:0;border-radius:12px;color:inherit;font:inherit;font-size:15px;font-weight:500;cursor:pointer;transition:opacity .2s}
.sgn-bar button:disabled{opacity:.42;cursor:default}
.sgn-bar button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@media(prefers-reduced-motion:reduce){.sgn *{transition:none!important}}
`;

export function Signature({ onChange, label = "Signature", hint = "Sign here", typed = true, font = '"Snell Roundhand", "Segoe Script", "Bradley Hand", cursive', weight = 4.2, height = 240, ink = "#111113", paper = "#ffffff", className, style }: SignatureProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Dot[][]>([]);
  const pen = useRef<{ x: number; y: number; t: number; w: number; id: number } | null>(null);
  const raf = useRef(0);
  const [count, setCount] = useState(0);
  const [type, setType] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  /* Draws the strokes; of the ones from `first` on, only a part of the way. */
  const draw = useCallback(
    (first = Infinity, part = 1) => {
      const c = canvas.current;
      const g = c?.getContext("2d");
      if (!c || !g) return;
      const W = c.width;
      g.clearRect(0, 0, W, c.height);
      g.strokeStyle = g.fillStyle = ink;
      g.lineCap = g.lineJoin = "round";
      strokes.current.forEach((s, i) => {
        const n = i >= first ? s.length * part : s.length;
        if (n < 1) return;
        if (s.length < 3) {
          g.beginPath();
          g.arc(s[0]!.x * W, s[0]!.y * W, s[0]!.w * W * 0.75, 0, 7);
          return g.fill();
        }
        // Short curves through the middle of every two points, each with its own thickness.
        for (let k = 1; k < Math.min(n, s.length - 1); k++) {
          const [a, b, d] = [s[k - 1]!, s[k]!, s[k + 1]!];
          g.lineWidth = b.w * W;
          g.beginPath();
          g.moveTo(((a.x + b.x) / 2) * W, ((a.y + b.y) / 2) * W);
          g.quadraticCurveTo(b.x * W, b.y * W, ((b.x + d.x) / 2) * W, ((b.y + d.y) / 2) * W);
          g.stroke();
        }
      });
    },
    [ink],
  );
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ro = new ResizeObserver(() => {
      const k = Math.min(3, devicePixelRatio || 1);
      c.width = c.clientWidth * k;
      c.height = c.clientHeight * k;
      draw();
    });
    ro.observe(c);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [draw]);

  const tell = () => {
    setCount(strokes.current.length);
    onChange?.(strokes.current.length ? canvas.current!.toDataURL("image/png") : null);
  };
  const add = (e: PointerEvent | React.PointerEvent) => {
    const [p, c] = [pen.current, canvas.current];
    if (!p || !c) return;
    const r = c.getBoundingClientRect();
    const [x, y] = [e.clientX - r.left, e.clientY - r.top];
    const far = Math.hypot(x - p.x, y - p.y);
    if (far < 1.2) return;
    const speed = far / Math.max(1, e.timeStamp - p.t);
    const press = e.pointerType === "pen" && e.pressure ? 0.5 + e.pressure : 1;
    const want = weight * press * Math.max(0.34, 1.18 - speed * 0.34);
    p.w += (want - p.w) * 0.22;
    [p.x, p.y, p.t] = [x, y, e.timeStamp];
    strokes.current[strokes.current.length - 1]!.push({ x: x / r.width, y: y / r.width, w: p.w / r.width });
  };
  const back = (all: boolean) => {
    const first = all ? 0 : strokes.current.length - 1;
    const long = strokes.current.slice(first).reduce((n, s) => n + s.length, 0);
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.min(620, 220 + long * 3);
    const t0 = performance.now();
    setBusy(true);
    const run = (t: number) => {
      const p = time ? Math.min(1, (t - t0) / time) : 1;
      if (p < 1) {
        // The ink runs back the way it came.
        draw(first, (1 - p) ** 1.6);
        raf.current = requestAnimationFrame(run);
        return;
      }
      strokes.current = strokes.current.slice(0, first);
      draw();
      setBusy(false);
      tell();
    };
    raf.current = requestAnimationFrame(run);
  };
  const write = (v: string) => {
    setName(v);
    if (!onChange) return;
    if (!v.trim()) return onChange(null);
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    g.font = `96px ${font}`;
    c.width = Math.ceil(g.measureText(v).width) + 80;
    c.height = 190;
    g.font = `96px ${font}`;
    g.fillStyle = ink;
    g.fillText(v, 40, 125);
    onChange(c.toDataURL("image/png"));
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const blank = type ? !name : !count;

  return (
    <div className={`sgn ${className ?? ""}`} role="group" aria-label={label} style={{ color: ink, ...style }}>
      <div className="sgn-pad" style={{ height, background: paper, border: `1px solid ${soft(13)}` }}>
        <span aria-hidden className="sgn-line" style={{ background: soft(22) }} />
        <span aria-hidden className="sgn-hint" style={{ color: soft(62), opacity: blank ? 1 : 0 }}>{type ? "Type your name" : hint}</span>
        <canvas
          ref={canvas}
          role="img"
          aria-label={count ? `${label}, drawn` : `${label}, empty`}
          hidden={type}
          onPointerDown={(e) => {
            if (e.button || busy || pen.current) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const r = e.currentTarget.getBoundingClientRect();
            const [x, y] = [e.clientX - r.left, e.clientY - r.top];
            pen.current = { x, y, t: e.timeStamp, w: weight * 0.8, id: e.pointerId };
            strokes.current.push([{ x: x / r.width, y: y / r.width, w: (weight * 0.8) / r.width }]);
            setCount(strokes.current.length);
            draw();
          }}
          onPointerMove={(e) => {
            if (pen.current?.id !== e.pointerId) return;
            const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
            (all.length ? all : [e.nativeEvent]).forEach(add);
            draw();
          }}
          onPointerUp={(e) => {
            if (pen.current?.id !== e.pointerId) return;
            pen.current = null;
            draw();
            tell();
          }}
          onPointerCancel={() => {
            if (!pen.current) return;
            pen.current = null;
            tell();
          }}
        />
        {type ? <input aria-label="Type your name" autoFocus value={name} onChange={(e) => write(e.target.value)} style={{ fontFamily: font, fontSize: `clamp(24px, ${Math.min(9, 110 / Math.max(8, name.length))}vw, 58px)` }} /> : null}
      </div>
      <div className="sgn-bar">
        <span style={{ display: "flex", gap: 6 }}>
          {type ? null : <button type="button" disabled={!count || busy} onClick={() => back(false)} style={{ background: soft(8) }}>Undo</button>}
          <button type="button" disabled={blank || busy} onClick={() => (type ? write("") : back(true))} style={{ background: soft(8) }}>Clear</button>
        </span>
        {typed ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              const to = !type;
              setType(to);
              if (to) write(name);
              else onChange?.(strokes.current.length ? canvas.current!.toDataURL("image/png") : null);
            }}
            style={{ background: "none", textDecoration: "underline", textUnderlineOffset: 4 }}
          >
            {type ? "Draw it instead" : "Type it instead"}
          </button>
        ) : null}
      </div>
      <style href="aceternal-signature" precedence="default">{CSS}</style>
    </div>
  );
}

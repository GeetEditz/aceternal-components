"use client";

/**
 * Eyedropper: take colours out of a picture. A round glass shows every pixel around the pointer and names the colour in the middle.
 *
 * The idea comes from Figma. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type EyedropperProps = {
  /** The picture. From another site, that site has to allow it (CORS). */
  src: string;
  alt: string;
  /** The colours taken so far, such as #ff3d2e. */
  value: string[];
  onChange: (v: string[]) => void;
  /** The most colours to keep. The oldest goes first. */
  max?: number;
  /** Width of the picture for a height of 1. */
  ratio?: number;
  /** Width of the glass in pixels. */
  glass?: number;
  words?: { copy: string; copied: string; remove: string; empty: string };
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.eye{box-sizing:border-box;width:100%;color:var(--eye-i);background:var(--eye-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.eye *{box-sizing:border-box}
.eye p,.eye ul,.eye ol{margin:0;padding:0;list-style:none}
:where(.eye) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.eye :focus-visible{outline:3px solid var(--eye-i);outline-offset:2px}
.eye-v{position:relative;border-radius:22px;touch-action:none;cursor:none;user-select:none;-webkit-user-select:none}.eye-v>canvas{display:block;width:100%;height:100%;border-radius:22px}
.eye-g{position:absolute;left:0;top:0;pointer-events:none;z-index:3}.eye-g>canvas{display:block;border-radius:50%;box-shadow:0 0 0 5px var(--c),0 0 0 7px #fff,0 18px 34px -8px #0009;animation:eye-g .28s cubic-bezier(.2,1.500,.4,1)}@keyframes eye-g{from{transform:scale(.4);opacity:0}}
.eye-g i{position:absolute;left:50%;top:var(--m);border:2px solid #fff;outline:1.500px solid #000000b0;translate:-50% -50%}
.eye-g b{position:absolute;left:50%;translate:-50% 0;top:calc(100% + 14px);padding:5px 12px;border-radius:14px;background:var(--eye-i);color:var(--eye-p);font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}.eye-g[data-low] b{top:auto;bottom:calc(100% + 14px)}
.eye-r{display:flex;margin-top:16px;height:96px;border-radius:20px;overflow:hidden;background:color-mix(in srgb,var(--eye-i) 7%,var(--eye-p))}
.eye-r>p{margin:auto;padding:0 20px;text-align:center;font-size:17px}
.eye-k{position:relative;flex:1 1 0;min-width:0;animation:eye-k .42s cubic-bezier(.2,.9,.3,1)}@keyframes eye-k{from{flex-grow:.001}}
.eye-k>button:first-child{width:100%;height:100%;padding:0 0 12px 14px;border:0;background:var(--c);color:var(--t)!important;display:flex;align-items:flex-end;font-weight:650!important;cursor:copy;overflow:hidden}.eye .eye-k>button:focus-visible{outline-color:var(--t);outline-offset:-6px}
.eye-k>button:last-child{position:absolute;right:0;top:0;width:44px;height:44px;border:0;padding:0;background:none;color:var(--t)!important;display:grid;place-items:center;cursor:pointer}@media (hover:hover){.eye-k>button:last-child{opacity:0}.eye-k:hover>button:last-child,.eye-k>button:last-child:focus-visible{opacity:1}}
.eye[data-many] .eye-k>button:first-child{font-size:15px;padding-left:9px}
@media (max-width:520px){.eye[data-many] .eye-k span{writing-mode:vertical-rl;transform:rotate(180deg)}}
@media (prefers-reduced-motion:reduce){.eye,.eye *{transition:none!important;animation:none!important}}
`;

const N = 13; // pixels across the glass
const hex = (d: ArrayLike<number>) => "#" + [0, 1, 2].map((i) => d[i]!.toString(16).padStart(2, "0")).join("");
const light = (c: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return r! * 0.299 + g! * 0.587 + b! * 0.114 > 150; };
const WORDS = { copy: "Copy", copied: "Copied", remove: "Remove", empty: "Press the picture to take a colour." };

export function Eyedropper({ src, alt, value, onChange, max = 6, ratio = 3 / 2, glass = 150, words = WORDS, ink = "#111113", paper = "#ffffff", className, style }: EyedropperProps) {
  const pic = useRef<HTMLCanvasElement>(null), lens = useRef<HTMLCanvasElement>(null), view = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; c: string; w: number; h: number } | null>(null);
  const [done, setDone] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = pic.current;
      if (!c) return;
      const g = c.getContext("2d", { willReadFrequently: true })!, k = Math.max(c.width / img.width, c.height / img.height);
      g.drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
      setReady(true);
    };
    img.src = src;
    return () => { img.onload = null; };
  }, [src, ratio]);
  useEffect(() => {
    const c = lens.current;
    if (!c || !spot) return;
    const g = c.getContext("2d")!, s = c.width / N;
    g.fillStyle = paper; g.fillRect(0, 0, c.width, c.width); g.imageSmoothingEnabled = false;
    const h = (N - 1) / 2, px = Math.floor((spot.x / spot.w) * pic.current!.width), py = Math.floor((spot.y / spot.h) * pic.current!.height);
    g.drawImage(pic.current!, px - h, py - h, N, N, 0, 0, c.width, c.width);
    g.strokeStyle = "#0000001c"; g.lineWidth = 1; g.beginPath();
    for (let i = 1; i < N; i++) { g.moveTo(Math.round(i * s) + 0.5, 0); g.lineTo(Math.round(i * s) + 0.5, c.width); g.moveTo(0, Math.round(i * s) + 0.5); g.lineTo(c.width, Math.round(i * s) + 0.5); }
    g.stroke();
  }, [spot, paper]);

  const see = (x: number, y: number) => {
    const r = view.current!.getBoundingClientRect(), c = pic.current!, X = Math.max(0, Math.min(r.width - 0.01, x)), Y = Math.max(0, Math.min(r.height - 0.01, y));
    const d = c.getContext("2d", { willReadFrequently: true })!.getImageData(Math.floor((X / r.width) * c.width), Math.floor((Y / r.height) * c.height), 1, 1).data;
    const s = { x: X, y: Y, c: hex(d), w: r.width, h: r.height };
    setSpot(s);
    return s;
  };
  // A finger covers what it points at, so on a touch screen the glass looks a little above it.
  const at = (e: PointerEvent) => { const r = view.current!.getBoundingClientRect(); return see(e.clientX - r.left, e.clientY - r.top - (e.pointerType === "mouse" ? 0 : 56)); };
  const take = (c: string) => onChange([...value.filter((v) => v !== c), c].slice(-max));
  const keys = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], s = e.shiftKey ? 12 : 2;
    if (d && spot) { e.preventDefault(); see(spot.x + d[0]! * s, spot.y + d[1]! * s); }
    else if ((e.key === "Enter" || e.key === " ") && spot) { e.preventDefault(); take(spot.c); }
  };
  const copy = async (c: string) => { await navigator.clipboard.writeText(c); setDone(c); setTimeout(() => setDone((x) => (x === c ? "" : x)), 1300); };
  const low = spot ? spot.y > spot.h - glass / 2 - 50 : false;
  return (
    <div data-many={value.length > 4 || undefined} className={`eye${className ? ` ${className}` : ""}`} style={{ "--eye-i": ink, "--eye-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-eyedropper" precedence="default">{CSS}</style>
      <div ref={view} className="eye-v" role="application" tabIndex={0} aria-label={`${alt}. Move with the arrow keys, Enter takes the colour`} style={{ aspectRatio: String(ratio) }}
        onPointerMove={(e) => { if (ready) at(e); }} onPointerDown={(e) => { if (e.button || !ready) return; e.currentTarget.setPointerCapture(e.pointerId); at(e); }} onPointerUp={(e) => { if (!ready || e.button) return; take(at(e).c); if (e.pointerType !== "mouse") setSpot(null); }} onPointerCancel={() => setSpot(null)} onPointerLeave={() => setSpot(null)}
        onFocus={(e) => { if (ready && e.currentTarget.matches(":focus-visible") && !spot) { const r = e.currentTarget.getBoundingClientRect(); see(r.width / 2, r.height / 2); } }} onBlur={() => setSpot(null)} onKeyDown={keys}>
        <canvas ref={pic} width={960} height={Math.round(960 / ratio)} aria-hidden />
        {spot ? <div className="eye-g" data-low={low || undefined} style={{ transform: `translate(${(spot.x - glass / 2).toFixed(1)}px,${(spot.y - glass / 2).toFixed(1)}px)`, "--c": spot.c, "--m": `${glass / 2}px` } as CSSProperties}><canvas ref={lens} width={glass * 2} height={glass * 2} style={{ width: glass, height: glass }} /><i style={{ width: glass / N + 3, height: glass / N + 3 }} /><b>{spot.c}</b></div> : null}
      </div>
      <div className="eye-r" aria-live="polite">
        {value.length ? value.map((c) => <div key={c} className="eye-k" style={{ "--c": c, "--t": light(c) ? "#111113" : "#ffffff" } as CSSProperties}><button type="button" aria-label={`${words.copy} ${c}`} onClick={() => copy(c)}><span>{done === c ? words.copied : c}</span></button><button type="button" aria-label={`${words.remove} ${c}`} onClick={() => onChange(value.filter((v) => v !== c))}><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" aria-hidden><path d="M2 2l10 10M12 2L2 12" /></svg></button></div>) : <p>{words.empty}</p>}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type DittoItem = {
  id: string;
  /** The tool, such as "Claude Code". */
  name: string;
  /** What is put on the clipboard. */
  value: string;
  /** The line under the name. */
  hint: string;
  /** The line once it is copied. */
  copied?: string;
  /** The mark, drawn as wide as its box. */
  icon: ReactNode;
  /** Colour of the pixels for this card only. */
  color?: string;
};

export type DittoProps = {
  items: DittoItem[];
  /** Colour of the pixels. */
  color?: string;
  /** How long the tick stays, in milliseconds. */
  hold?: number;
  /** The line when the browser refuses the clipboard. */
  failed?: string;
  /** Narrowest a card may get before the row wraps. */
  min?: number;
  dark?: boolean;
  onCopy?: (item: DittoItem) => void;
  /** Your own way to copy. Give back false if it did not work. */
  copy?: (text: string) => boolean | Promise<boolean>;
  className?: string;
  style?: CSSProperties;
};

const COLS = 25;
const ROWS = 27;
/* The tick: 1 is a full tile, 2 a lighter one. */
const TICK = ["000000011", "000000111", "110001110", "211011100", "011221000", "001210000", "000200000"]
  .flatMap((row, y) => [...row].flatMap((v, x) => (v === "0" ? [] : [{ x: x + 8, y: y + 9, soft: v === "2" }])));

const css = `
.dto{--dto-a:#5b9ce8;--dto-bg:#fff;--dto-ink:#131a33;--dto-mute:#5f6675;--dto-line:#e6e7ea;box-sizing:border-box;position:relative;width:100%;padding:24px;color:var(--dto-ink);font-family:inherit;-webkit-font-smoothing:antialiased}
.dto[data-dark]{--dto-bg:#0c0d10;--dto-ink:#f3f4f6;--dto-mute:#9a9fab;--dto-line:#25272d}
.dto[data-dark] .dto-c{--dto-deep:oklch(from var(--dto-a) .86 min(c,.09) h)}
.dto *{box-sizing:border-box}
.dto-g{display:grid;gap:1px;grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--dto-min)),1fr));list-style:none;margin:0;padding:0}
.dto-c{--dto-deep:oklch(from var(--dto-a) .42 min(c,.115) h);position:relative;container-type:inline-size;min-width:0;background:var(--dto-bg)}
.dto-l{position:absolute;pointer-events:none;z-index:2}
.dto-l[data-h]{height:1px;left:-24px;right:-24px;background:linear-gradient(90deg,transparent,var(--dto-line) 24px calc(100% - 24px),transparent)}
.dto-l[data-v]{width:1px;top:-24px;bottom:-24px;background:linear-gradient(transparent,var(--dto-line) 24px calc(100% - 24px),transparent)}
.dto-b{all:unset;box-sizing:border-box;position:relative;display:block;width:100%;aspect-ratio:${COLS}/${ROWS};cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.dto-b::before{content:"";position:absolute;inset:0;background:var(--dto-a);opacity:0;transition:opacity .22s}
.dto-b[data-on]::before{opacity:.045}
.dto[data-dark] .dto-b[data-on]::before{opacity:.07}
.dto-b:focus-visible{outline:2px solid var(--dto-a);outline-offset:-3px}
.dto-b canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.dto-m{position:absolute;left:10.6cqw;top:14.5cqw;width:18cqw;height:13.4cqw;display:flex;align-items:center}
.dto-m>svg{display:block;height:100%;width:auto;max-width:100%;overflow:visible}
.dto-i{position:absolute;right:11cqw;top:12.4cqw;width:10cqw;height:10cqw;color:var(--dto-mute);transition:color .2s}
.dto-i svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.dto-i svg:first-child{transition:opacity .12s .08s,scale .3s .08s cubic-bezier(.2,1.4,.4,1)}
.dto-i svg:last-child{stroke-dasharray:1;stroke-dashoffset:1;opacity:0;transition:opacity .1s,stroke-dashoffset 0s .1s}
.dto-b[data-ok] .dto-i svg:first-child{opacity:0;scale:.8;transition:opacity .07s,scale .07s}
.dto-b[data-ok] .dto-i svg:last-child{opacity:1;stroke-dashoffset:0;transition:opacity .03s .05s,stroke-dashoffset .3s .05s cubic-bezier(.3,.7,.3,1)}
.dto-t{position:absolute;left:10.6cqw;right:7cqw;bottom:11.6cqw;display:grid;text-align:left}
.dto-n{font-size:max(14px,8.7cqw);line-height:1.25;font-weight:550;letter-spacing:-.012em;transition:color .2s}
.dto-h{display:grid;margin-top:1.8cqw;font-size:max(12.5px,7.5cqw);line-height:1.3;color:var(--dto-mute);transition:color .2s}
.dto-h span{grid-area:1/1;align-self:end;opacity:0;transition:opacity .09s}
.dto-h span[data-show]{opacity:1;transition:opacity .13s .09s}
.dto-b[data-on] :is(.dto-n,.dto-h,.dto-i){color:var(--dto-deep)}
.dto-s{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.dto *,.dto-b::before{transition-duration:0s!important;transition-delay:0s!important}}
`;

/** A steady random number for a cell. */
const rnd = (x: number, y: number, s: number) => {
  let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const cloud = (x: number, y: number, s: number) => {
  const a = Math.floor(x), b = Math.floor(y);
  const u = (x - a) ** 2 * (3 - 2 * (x - a)), v = (y - b) ** 2 * (3 - 2 * (y - b));
  return mix(mix(rnd(a, b, s), rnd(a + 1, b, s), u), mix(rnd(a, b + 1, s), rnd(a + 1, b + 1, s), u), v);
};

type Tile = { x: number; y: number; wide: boolean; blue: number; white: number; r: number };
type Wave = { tiles: Tile[]; x: number; y: number; at: number; gone?: { x: number; y: number; at: number } };

/** Tiles lie in drifts, thick in some places and bare in others, and thin out under the words. */
function drift(seed: number): Tile[] {
  const out: Tile[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const r = rnd(x, y, seed);
      const wide = x < COLS - 1 && rnd(x, y, seed + 5) < 0.16;
      const words = clamp((16 - x) / 4) * clamp((y - 16) / 2);
      const mark = clamp((9 - x) / 2) * clamp((9 - y) / 2) * clamp((y - 1) / 2);
      const d = clamp((cloud(x / 6.5 + y / 14, y / 4.6, seed) - 0.34) * 2.3) * (1 - words * 0.95) * (1 - mark * 0.85);
      const pick = rnd(x, y, seed + 9);
      const white = pick > 0.84 && d > 0.12 ? 1 : 0;
      out.push({ x, y, wide, r, white, blue: white ? 0 : d * (r < 0.24 ? 0.36 : r < 0.6 ? 0.17 : 0.07) });
      if (wide) x++;
    }
  }
  return out;
}

/** Draws the tiles of one card. It only runs while something moves. */
function board(canvas: HTMLCanvasElement, still: () => boolean) {
  const g = canvas.getContext("2d")!;
  let waves: Wave[] = [];
  let ring: { tiles: Tile[]; x: number; y: number; at: number } | null = null;
  let tick: { at: number; seed: number; end: number } | null = null;
  let leave = 0, until = 0, raf = 0, seed = 1, W = 0, H = 0, blue = "#5b9ce8", bare = "#fff";

  const draw = (now: number) => {
    raf = 0;
    const calm = still();
    const age = (t: number) => (calm ? 1e6 : now - t);
    const px = W / COLS, py = H / ROWS, gap = Math.max(1, Math.round(px * 0.11));
    g.clearRect(0, 0, W, H);
    const fade = leave ? 1 - clamp(age(leave) / 260) : 1;
    if (leave && !fade) { waves = []; ring = null; tick = null; return; }
    const box = (x: number, y: number, w: number, a: number, white?: boolean) => {
      if (a < 0.004) return;
      const l = Math.round(x * px), t = Math.round(y * py);
      g.globalAlpha = Math.min(1, a) * fade;
      g.fillStyle = white ? bare : blue;
      g.fillRect(l, t, Math.round((x + w) * px) - l - gap, Math.round((y + 1) * py) - t - gap);
    };

    for (const w of waves) {
      const settle = 1 - 0.34 * clamp((age(w.at) - 500) / 1100);
      for (const t of w.tiles) {
        const come = clamp((age(w.at) - Math.hypot(t.x - w.x, t.y - w.y) * 11 - t.r * 70) / 170);
        const go = w.gone ? 1 - clamp((age(w.gone.at) - Math.hypot(t.x - w.gone.x, t.y - w.gone.y) * 12) / 90) : 1;
        box(t.x, t.y, t.wide ? 2 : 1, (t.white || t.blue) * come * go * settle, !!t.white);
      }
    }
    waves = waves.filter((w) => !w.gone || age(w.gone.at) < 600);

    if (ring) {
      const front = age(ring.at) / 11.5;
      for (const t of ring.tiles) {
        const d = Math.hypot(t.x - ring.x, (t.y - ring.y) * 1.05);
        const k = front - d - t.r * 2.4;
        if (k < 0) continue;
        const a = k < 3 ? 0.44 : 0.3 * Math.exp(-(k - 3) / 4.5);
        box(t.x, t.y, t.wide ? 2 : 1, a * (0.72 + t.r * 0.28) * (1 - d / 70));
      }
      if (front > 70) ring = null;
    }

    if (tick) {
      const tk = tick;
      const close = tk.end ? age(tk.end) : -1;
      TICK.forEach((t, i) => {
        const a = rnd(i, 1, tk.seed), b = rnd(i, 2, tk.seed), c = rnd(i, 3, tk.seed);
        const p = clamp((age(tk.at) - 150 - c * 90) / 360);
        if (!p) return;
        const q = p - 1, e = 1 + q * q * (2.1 * q + 1.1);
        const out = close < 0 ? 0 : clamp((close - a * 150) / 150);
        const sx = (a - 0.5) * 15, sy = (b - 0.5) * 11;
        box(t.x + sx * (1 - e) + (b - 0.5) * out * 1.6, t.y + sy * (1 - e) + out * 0.9, 1, clamp(p * 2.4) * (1 - out) * (t.soft ? 0.64 : 1));
      });
      if (close > 320) tick = null;
    }
    g.globalAlpha = 1;
    if (!calm && now < until) raf = requestAnimationFrame(draw);
  };
  const run = (ms: number) => {
    until = Math.max(until, performance.now() + ms);
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const wake = () => { if (leave) { leave = 0; waves = []; ring = null; tick = null; } };
  const size = () => {
    const r = canvas.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1);
    W = canvas.width = Math.max(1, Math.round(canvas.offsetWidth * d || r.width * d));
    H = canvas.height = Math.max(1, Math.round(canvas.offsetHeight * d || r.height * d));
    run(0);
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);

  return {
    paint(a: string, b: string) { blue = a; bare = b; run(0); },
    /** A new drift spreads from here. */
    spread(x: number, y: number) { wake(); waves.push({ tiles: drift(++seed), x: x * COLS, y: y * ROWS, at: performance.now() }); run(1800); },
    /** A ring runs out from here, and the tick comes together behind it. */
    copy(x: number, y: number) {
      wake();
      const at = performance.now(), from = { x: x * COLS, y: y * ROWS, at };
      waves.forEach((w) => { w.gone ??= from; });
      ring = { tiles: drift(++seed), ...from };
      tick = { at, seed, end: 0 };
      run(1000);
    },
    release() { if (tick) tick.end = performance.now(); run(400); },
    clear() { if (!leave) leave = performance.now(); run(320); },
    stop() { cancelAnimationFrame(raf); raf = 1; ro.disconnect(); },
  };
}

async function toClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const from = document.activeElement as HTMLElement | null;
    const t = document.createElement("textarea");
    t.value = text;
    t.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* refused */ }
    t.remove();
    from?.focus({ preventScroll: true });
    return ok;
  }
}

const ICON = { x: 0.84, y: 0.16 };

function Card({ item, color, hold, failed, dark, onCopy, write }: { item: DittoItem; color: string; hold: number; failed: string; dark?: boolean; onCopy?: (item: DittoItem) => void; write: (text: string) => boolean | Promise<boolean> }) {
  const [near, setNear] = useState(false);
  const [state, setState] = useState<"idle" | "ok" | "no">("idle");
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<ReturnType<typeof board> | null>(null);
  const inside = useRef(false);
  const last = useRef(ICON);
  const wait = useRef(0);
  const id = useId();

  useEffect(() => {
    const b = board(canvas.current!, () => matchMedia("(prefers-reduced-motion: reduce)").matches);
    live.current = b;
    return () => { b.stop(); clearTimeout(wait.current); };
  }, []);
  useEffect(() => { live.current?.paint(item.color ?? color, dark ? "#0c0d10" : "#fff"); }, [item.color, color, dark]);

  const at = (e: { clientX: number; clientY: number; currentTarget: HTMLElement }) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
  };
  const enter = (p: { x: number; y: number }) => {
    last.current = p;
    if (inside.current) return;
    inside.current = true;
    setNear(true);
    if (state !== "ok") live.current?.spread(p.x, p.y);
  };
  const exit = () => {
    if (!inside.current) return;
    inside.current = false;
    setNear(false);
    if (state !== "ok") live.current?.clear();
  };
  const copy = async (p: { x: number; y: number }) => {
    const ok = await write(item.value);
    clearTimeout(wait.current);
    setState(ok ? "ok" : "no");
    if (ok) { live.current?.copy(p.x, p.y); onCopy?.(item); }
    wait.current = window.setTimeout(() => {
      if (ok) live.current?.release();
      if (ok && inside.current) live.current?.spread(last.current.x, last.current.y);
      wait.current = window.setTimeout(() => {
        setState("idle");
        if (ok && !inside.current) live.current?.clear();
      }, ok ? 320 : 0);
    }, ok ? hold : 2600);
  };

  const ok = state === "ok";
  const done = item.copied ?? "Copied";
  return (
    <li className="dto-c" style={{ "--dto-a": item.color ?? color } as CSSProperties}>
      <i className="dto-l" data-h="" style={{ top: -1 }} /><i className="dto-l" data-h="" style={{ bottom: -1 }} />
      <i className="dto-l" data-v="" style={{ left: -1 }} /><i className="dto-l" data-v="" style={{ right: -1 }} />
      <button
        type="button"
        className="dto-b"
        aria-label={`Copy for ${item.name}`}
        aria-describedby={id}
        data-on={near || ok ? "" : undefined}
        data-ok={ok ? "" : undefined}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") enter(at(e)); }}
        onPointerMove={(e) => { if (e.pointerType === "mouse") last.current = at(e); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") exit(); }}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) enter(ICON); }}
        onBlur={exit}
        onClick={(e) => copy(e.detail ? at(e) : ICON)}
      >
        <canvas ref={canvas} aria-hidden />
        <span className="dto-m" aria-hidden>{item.icon}</span>
        <span className="dto-i" aria-hidden>
          <svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="3" /><path d="M5.500 15.500H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3h7.500a3 3 0 0 1 3 3v.5" /></svg>
          <svg viewBox="0 0 24 24"><path pathLength={1} d="m4.500 12.800 5 5L20 7" /></svg>
        </span>
        <span className="dto-t">
          <span className="dto-n">{item.name}</span>
          <span className="dto-h">
            <span id={id} data-show={state === "idle" ? "" : undefined}>{item.hint}</span>
            <span aria-hidden data-show={ok ? "" : undefined}>{done}</span>
            <span aria-hidden data-show={state === "no" ? "" : undefined}>{failed}</span>
          </span>
        </span>
      </button>
      <span className="dto-s" role="status">{ok ? done : state === "no" ? failed : ""}</span>
    </li>
  );
}

/** Copy cards, one per tool. The pixels under your pointer scatter on a press and come back as a tick. */
export function Ditto({ items, color = "#5b9ce8", hold = 1500, failed = "Not copied, try again", min = 168, dark, onCopy, copy = toClipboard, className, style }: DittoProps) {
  return (
    <div className={`dto${className ? ` ${className}` : ""}`} data-dark={dark ? "" : undefined} style={{ "--dto-min": `${min}px`, ...style } as CSSProperties}>
      <style href="ditto" precedence="default">{css}</style>
      <ul className="dto-g">
        {items.map((it) => <Card key={it.id} item={it} color={color} hold={hold} failed={failed} dark={dark} onCopy={onCopy} write={copy} />)}
      </ul>
    </div>
  );
}

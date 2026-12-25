"use client";

/*
  WidgetBoard: a home screen for your page. Hold a tile and all of them wiggle: carry it anywhere and the others make
  room, or pull its corner to make it small, wide or large. Self-contained: React only.
  The idea comes from the home screen of the iPhone. This is an independent version of it.
*/

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type TileSize = "small" | "wide" | "large";
export type Tile = {
  id: string;
  /** Name for screen readers. */
  label: string;
  size: TileSize;
  /** Sizes it may have. All three if you leave it out. */
  sizes?: TileSize[];
  /** Fills the tile. It is resized live, so container queries can show more or less. */
  content: ReactNode;
};
export type WidgetBoardProps = {
  tiles: Tile[];
  onChange: (tiles: Tile[]) => void;
  /** Shows a button to take a tile away. */
  removable?: boolean;
  /** Side of a small tile at most. */
  cell?: number;
  gap?: number;
  radius?: number;
  label?: string;
  editText?: string;
  doneText?: string;
  /** Colour of the button and the handles. */
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const SPAN: Record<TileSize, [number, number]> = { small: [1, 1], wide: [2, 1], large: [2, 2] };
const ALL: TileSize[] = ["small", "wide", "large"];
const E = "cubic-bezier(.25,1.15,.4,1)";
const CSS = `
.wbd{position:relative}
.wbd ul{position:relative;list-style:none;margin:0 auto;padding:0;transition:height .45s ${E}}
.wbd li{position:absolute;left:0;top:0;outline:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transition:transform .5s ${E},width .45s ${E},height .45s ${E},opacity .2s}
.wbd li[data-held]{z-index:3;transition:width .45s ${E},height .45s ${E}}
.wbd li[data-pull]{z-index:3;transition:transform .5s ${E}}
.wbd li[data-new]{transition:none}
.wbd[data-edit] li{cursor:grab;touch-action:none}.wbd[data-edit] li[data-held]{cursor:grabbing}
.wbd-lift{position:relative;width:100%;height:100%;transition:scale .3s ${E},opacity .2s}
[data-held]>.wbd-lift{scale:1.06}[data-press]>.wbd-lift{scale:.96}
.wbd-tile{position:relative;width:100%;height:100%;border-radius:var(--wbd-r);box-shadow:0 10px 30px -10px rgb(0 0 0/.3);transition:box-shadow .3s}
[data-held] .wbd-tile{box-shadow:0 34px 60px -18px rgb(0 0 0/.5)}
.wbd-tile>*{border-radius:var(--wbd-r)}
.wbd[data-edit] .wbd-wig{animation:wbd-wig .26s ease-in-out infinite alternate;animation-delay:var(--wbd-d)}
.wbd[data-edit] [data-held] .wbd-wig,.wbd[data-edit] [data-pull] .wbd-wig{animation:none}
.wbd-wig{width:100%;height:100%;position:relative}
.wbd li:focus-visible .wbd-tile{outline:3px solid var(--wbd-i);outline-offset:4px}
.wbd-off,.wbd-pull{all:unset;position:absolute;width:44px;height:44px;display:grid;place-items:center;cursor:pointer;opacity:0;visibility:hidden;scale:.4;transition:opacity .2s,scale .35s ${E},visibility 0s .2s;-webkit-tap-highlight-color:transparent}
.wbd[data-edit] :is(.wbd-off,.wbd-pull){opacity:1;visibility:visible;scale:1;transition:opacity .2s,scale .35s ${E}}
.wbd-off{left:-15px;top:-15px}.wbd-off i{width:26px;height:26px;border-radius:50%;background:var(--wbd-p);color:var(--wbd-i);display:grid;place-items:center;box-shadow:0 2px 8px rgb(0 0 0/.28)}
.wbd-off:focus-visible i{outline:3px solid var(--wbd-i)}
.wbd-pull{right:-9px;bottom:-9px;width:52px;height:52px;cursor:nwse-resize;touch-action:none}
.wbd-pull svg{position:absolute;right:4px;bottom:4px;overflow:visible}
.wbd-go{all:unset;box-sizing:border-box;display:block;height:44px;line-height:44px;padding:0 22px;margin:28px auto 0;width:max-content;border-radius:22px;background:var(--wbd-p);color:var(--wbd-i);font-size:16px;font-weight:600;cursor:pointer;transition:scale .3s ${E};-webkit-tap-highlight-color:transparent}
.wbd-go:active{scale:.95}.wbd-go:focus-visible{outline:3px solid var(--wbd-i);outline-offset:3px}
.wbd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@keyframes wbd-wig{from{transform:rotate(calc(var(--wbd-t)*-1))}to{transform:rotate(var(--wbd-t))}}
@media(prefers-reduced-motion:reduce){.wbd *{transition-duration:.01s!important;animation:none!important}}
`;
type Box = { x: number; y: number; w: number; h: number };

/** Puts every tile in the first place that is free, in reading order. */
function pack(sizes: TileSize[], cols: number) {
  const taken: boolean[][] = [];
  let rows = 0;
  const at = sizes.map((s) => {
    const [w0, h] = SPAN[s];
    const w = Math.min(w0, cols);
    for (let y = 0; ; y++)
      for (let x = 0; x + w <= cols; x++) {
        let free = true;
        for (let j = 0; j < h && free; j++) for (let i = 0; i < w; i++) if (taken[y + j]?.[x + i]) free = false;
        if (!free) continue;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) (taken[y + j] ??= [])[x + i] = true;
        rows = Math.max(rows, y + h);
        return { x, y, w, h };
      }
  });
  return { at, rows };
}

export function WidgetBoard({ tiles, onChange, removable = true, cell = 170, gap = 22, radius = 30, label = "Widgets", editText = "Edit", doneText = "Done", ink = "#0c0c0e", paper = "#ffffff", className, style }: WidgetBoardProps) {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [wide, setWide] = useState(0);
  const [edit, setEdit] = useState(false);
  const [held, setHeld] = useState<string | null>(null);
  const [pull, setPull] = useState<{ id: string; w: number; h: number } | null>(null);
  const [press, setPress] = useState<string | null>(null);
  const [said, say] = useState("");
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const size = () => setWide(root.current!.clientWidth);
    size();
    const ro = new ResizeObserver(size);
    ro.observe(root.current!);
    const f = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(f);
    };
  }, []);

  const cols = Math.max(2, Math.floor((wide + gap) / (cell + gap)));
  const side = Math.min(cell, (wide - gap * (cols - 1)) / cols);
  const plan = pack(tiles.map((t) => t.size), cols);
  const px = (p: Box): Box => ({ x: p.x * (side + gap), y: p.y * (side + gap), w: p.w * side + (p.w - 1) * gap, h: p.h * side + (p.h - 1) * gap });

  const hand = useRef<null | { id: string; x: number; y: number; ox: number; oy: number; timer: number; on: boolean; w: number; h: number; pointer: number }>(null);
  const live = useRef({ tiles, cols, side });
  live.current = { tiles, cols, side };

  const lift = useCallback((id: string) => {
    const h = hand.current;
    if (!h) return;
    h.on = true;
    setPress(null);
    setEdit(true);
    setHeld(id);
    navigator.vibrate?.(8);
  }, []);
  const down = (e: PointerEvent, id: string) => {
    if (e.button || hand.current || (e.target as Element).closest(".wbd-off,.wbd-pull")) return;
    if (!edit && (e.target as Element).closest("button,a,input,[role=slider]")) return;
    const li = e.currentTarget as HTMLElement;
    const r = li.getBoundingClientRect();
    hand.current = { id, x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, timer: 0, on: false, w: r.width, h: r.height, pointer: e.pointerId };
    if (edit) {
      li.setPointerCapture(e.pointerId);
      e.preventDefault();
    } else {
      setPress(id);
      hand.current.timer = window.setTimeout(() => {
        try {
          li.setPointerCapture(e.pointerId);
        } catch {
          return;
        }
        lift(id);
      }, 420);
    }
  };
  const put = (li: HTMLElement, x: number, y: number) => (li.style.transform = `translate(${x}px,${y}px)`);
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h || h.pointer !== e.pointerId) return;
    if (!h.on) {
      if (Math.hypot(e.clientX - h.x, e.clientY - h.y) < 6) return;
      if (edit) lift(h.id);
      else {
        clearTimeout(h.timer);
        hand.current = null;
        setPress(null);
        return;
      }
    }
    const box = list.current!.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left - h.ox, e.clientY - box.top - h.oy];
    put(e.currentTarget as HTMLElement, x, y);
    // Tries every place in the order and takes the one that would bring the tile closest to the hand.
    const now = live.current;
    const from = now.tiles.findIndex((t) => t.id === h.id);
    const me = now.tiles[from]!;
    const rest = now.tiles.filter((t) => t.id !== h.id);
    let best = from;
    let far = Infinity;
    for (let i = 0; i <= rest.length; i++) {
      const order = [...rest.slice(0, i), me, ...rest.slice(i)];
      const p = pack(order.map((t) => t.size), now.cols).at[i]!;
      const d = Math.hypot(p.x * (now.side + gap) - x, p.y * (now.side + gap) - y) + (i === from ? -now.side * 0.18 : 0);
      if (d < far) [best, far] = [i, d];
    }
    if (best !== from) onChange([...rest.slice(0, best), me, ...rest.slice(best)]);
  };
  const up = (e: PointerEvent) => {
    const h = hand.current;
    if (!h || h.pointer !== e.pointerId) return;
    clearTimeout(h.timer);
    hand.current = null;
    setPress(null);
    if (h.on) {
      setHeld(null);
      say(`${tiles.find((t) => t.id === h.id)?.label}, place ${tiles.findIndex((t) => t.id === h.id) + 1}`);
    }
  };
  // React does not touch the place of a tile in the hand; when it is let go, it is told where home is.
  useLayoutEffect(() => {
    list.current!.querySelectorAll<HTMLElement>("li").forEach((li, i) => {
      if (tiles[i]!.id === held) return;
      const p = px(plan.at[i]!);
      put(li, p.x, p.y);
    });
  });

  const fits = (t: Tile, w: number, h: number) => {
    let best = t.size;
    let far = Infinity;
    for (const s of t.sizes ?? ALL) {
      const b = px({ x: 0, y: 0, w: Math.min(SPAN[s][0], cols), h: SPAN[s][1] });
      const d = Math.hypot(b.w - w, b.h - h);
      if (d < far) [best, far] = [s, d];
    }
    return best;
  };
  const resize = (t: Tile, size: TileSize) => {
    if (size === t.size) return;
    onChange(live.current.tiles.map((x) => (x.id === t.id ? { ...x, size } : x)));
    say(`${t.label}, ${size}`);
  };
  const start = useRef({ x: 0, y: 0, w: 0, h: 0 });
  const pullDown = (e: PointerEvent, i: number) => {
    if (e.button) return;
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const p = px(plan.at[i]!);
    start.current = { x: e.clientX, y: e.clientY, w: p.w, h: p.h };
    setPull({ id: tiles[i]!.id, w: p.w, h: p.h });
  };
  const pullMove = (e: PointerEvent, t: Tile) => {
    if (!pull) return;
    const s = start.current;
    const max = side * 2 + gap;
    // Beyond the smallest and the largest it gives a little, then holds.
    const soft = (v: number) => (v < side ? side - (side - v) * 0.18 : v > max ? max + (v - max) * 0.18 : v);
    const [w, h] = [soft(s.w + e.clientX - s.x), soft(s.h + e.clientY - s.y)];
    setPull({ id: t.id, w, h });
    resize(t, fits(t, w, h));
  };

  useEffect(() => {
    if (!edit) return;
    const out = (e: globalThis.PointerEvent) => !root.current!.contains(e.target as Node) && setEdit(false);
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setEdit(false);
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("keydown", esc);
    };
  }, [edit]);
  // A finger that stays down to lift a tile must not scroll the page away under it.
  useEffect(() => {
    const el = list.current!;
    const hold = (e: TouchEvent) => hand.current?.on && e.cancelable && e.preventDefault();
    el.addEventListener("touchmove", hold, { passive: false });
    return () => el.removeEventListener("touchmove", hold);
  }, []);

  const key = (e: KeyboardEvent, i: number) => {
    if (!edit || e.target !== e.currentTarget) return;
    const t = tiles[i]!;
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (by) {
      e.preventDefault();
      const to = Math.min(tiles.length - 1, Math.max(0, i + by));
      const rest = tiles.filter((x) => x !== t);
      onChange([...rest.slice(0, to), t, ...rest.slice(to)]);
      say(`${t.label}, place ${to + 1}`);
      const li = e.currentTarget as HTMLElement;
      requestAnimationFrame(() => li.focus({ preventScroll: true }));
    } else if (e.key === "+" || e.key === "=" || e.key === "-") {
      e.preventDefault();
      const can = ALL.filter((s) => (t.sizes ?? ALL).includes(s));
      resize(t, can[Math.min(can.length - 1, Math.max(0, can.indexOf(t.size) + (e.key === "-" ? -1 : 1)))]!);
    } else if ((e.key === "Delete" || e.key === "Backspace") && removable) onChange(tiles.filter((x) => x !== t));
  };

  const W = cols * side + (cols - 1) * gap;
  return (
    <div ref={root} role="group" aria-label={label} className={`wbd ${className ?? ""}`} data-edit={edit ? "" : undefined} style={{ "--wbd-i": ink, "--wbd-p": paper, "--wbd-r": `${radius}px`, ...style } as CSSProperties}>
      <style href="aceternal-widgetboard" precedence="default">
        {CSS}
      </style>
      <ul ref={list} style={{ width: wide ? W : undefined, height: wide ? plan.rows * (side + gap) - gap : 400, visibility: wide ? undefined : "hidden" }}>
        {tiles.map((t, i) => {
          const p = px(plan.at[i]!);
          const mine = pull?.id === t.id ? pull : p;
          return (
            <li
              key={t.id}
              tabIndex={edit ? 0 : undefined}
              aria-label={edit ? `${t.label}, ${t.size}. Arrow keys move it, plus and minus change its size` : t.label}
              data-held={held === t.id ? "" : undefined}
              data-pull={pull?.id === t.id ? "" : undefined}
              data-press={press === t.id ? "" : undefined}
              data-new={ready ? undefined : ""}
              style={{ width: mine.w, height: mine.h, "--wbd-d": `${-((i * 0.083) % 0.26)}s`, "--wbd-t": t.size === "small" ? "1.1deg" : ".55deg" } as CSSProperties}
              onPointerDown={(e) => down(e, t.id)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onContextMenu={(e) => (hand.current || edit) && e.preventDefault()}
              onKeyDown={(e) => key(e, i)}
            >
              <div className="wbd-lift">
                <div className="wbd-wig">
                  <div className="wbd-tile" inert={edit}>
                    {t.content}
                  </div>
                  {removable && (
                    <button type="button" className="wbd-off" aria-label={`Remove ${t.label}`} onClick={() => onChange(tiles.filter((x) => x.id !== t.id))}>
                      <i>
                        <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" aria-hidden="true"><path d="M1.500 6h9" /></svg>
                      </i>
                    </button>
                  )}
                  {(t.sizes ?? ALL).length > 1 && (
                    <span className="wbd-pull" aria-hidden="true" onPointerDown={(e) => pullDown(e, i)} onPointerMove={(e) => pullMove(e, t)} onPointerUp={() => setPull(null)} onPointerCancel={() => setPull(null)}>
                      <svg width="30" height="30" viewBox="0 0 30 30" fill="none" strokeLinecap="round"><path d="M27 3v2A22 22 0 0 1 5 27H3" stroke="rgb(0 0 0/.25)" strokeWidth="8" /><path d="M27 3v2A22 22 0 0 1 5 27H3" stroke={paper} strokeWidth="6" /></svg>
                    </span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <button type="button" className="wbd-go" aria-pressed={edit} onClick={() => setEdit(!edit)}>
        {edit ? doneText : editText}
      </button>
      <span className="wbd-sr" aria-live="polite">{said}</span>
    </div>
  );
}

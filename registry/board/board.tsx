"use client";

/*
  Board: tasks in columns that you move by hand. A card hangs from your pointer, its place opens up wherever you go,
  and it drops in when you let go. Mouse, touch and keyboard. Self-contained: React only.
*/

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type BoardCard = { id: string; label: string; content?: ReactNode };
export type BoardColumn = { id: string; title: string; color?: string; cards: BoardCard[] };

export type BoardProps = {
  columns: BoardColumn[];
  /** Runs when a card has landed: the card ids of every column. */
  onChange?: (columns: Record<string, string[]>) => void;
  /** Shown in a column without cards. */
  empty?: string;
  ink?: string;
  paper?: string;
  /** Background of a column. */
  tray?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.15,.35,1)";
const CSS = `
.brd{position:relative;display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;user-select:none;-webkit-user-select:none}
.brd::-webkit-scrollbar{display:none}
.brd-col{flex:1 0 min(264px,76vw);min-width:0;display:flex;flex-direction:column;padding:8px;border-radius:22px;transition:box-shadow .25s}
.brd-col[data-over=true]{box-shadow:inset 0 0 0 2px var(--brd-ink)}
.brd-head{display:flex;align-items:center;gap:9px;height:40px;padding:0 10px;font-weight:600}
.brd-list{position:relative;flex:1;display:flex;flex-direction:column;gap:8px;min-height:96px;margin:0;padding:0;list-style:none}
.brd-card{position:relative;padding:14px 16px;border-radius:15px;cursor:grab;line-height:1.35;-webkit-touch-callout:none;box-shadow:0 1px 2px rgb(0 0 0/.07)}
.brd-card:focus-visible{outline:2px solid var(--brd-ink);outline-offset:2px}
.brd-card[data-held=true]{background:color-mix(in oklab,var(--brd-ink) 9%,transparent)!important;box-shadow:none;color:transparent}
.brd-card[data-held=true]>*{visibility:hidden}
.brd-fly{position:fixed;left:0;top:0;z-index:60;pointer-events:none;box-sizing:border-box;box-shadow:0 30px 50px -18px rgb(0 0 0/.42);transform-origin:50% 0}
.brd-num{display:inline-block;margin-left:auto;font-weight:500;font-variant-numeric:tabular-nums}
@keyframes brd-tick{from{transform:translateY(.7em);opacity:0}}
.brd-num span{display:inline-block;animation:brd-tick .3s ${EASE}}
@media(prefers-reduced-motion:reduce){.brd *,.brd-fly{transition:none!important;animation:none!important}}
`;

type Order = Record<string, string[]>;

export function Board({ columns, onChange, empty = "Nothing here", ink = "#111113", paper = "#ffffff", tray = "#ececef", className, style }: BoardProps) {
  const root = useRef<HTMLDivElement>(null);
  const fly = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<Order>(() => Object.fromEntries(columns.map((c) => [c.id, c.cards.map((k) => k.id)])));
  const live = useRef(order);
  const [held, setHeld] = useState<{ id: string; w: number; h: number } | null>(null);
  const [said, setSaid] = useState("");
  const before = useRef(new Map<string, DOMRect>());
  const stop = useRef<() => void>(() => {});
  const cards = new Map(columns.flatMap((c) => c.cards.map((k) => [k.id, k] as const)));
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const node = (id: string) => root.current?.querySelector<HTMLElement>(`[data-card="${quote(id)}"]`);
  useEffect(() => () => stop.current(), []);

  // Cards that are added, removed or moved from outside.
  const given = JSON.stringify(Object.fromEntries(columns.map((c) => [c.id, c.cards.map((k) => k.id)])));
  useLayoutEffect(() => {
    if (given === JSON.stringify(live.current)) return;
    stop.current();
    live.current = JSON.parse(given) as Order;
    setHeld(null);
    setOrder(live.current);
  }, [given]);

  const colOf = (id: string) => Object.keys(live.current).find((c) => live.current[c]!.includes(id))!;
  const place = (id: string, col: string, at: number) => {
    const next = Object.fromEntries(Object.entries(live.current).map(([c, l]) => [c, l.filter((x) => x !== id)]));
    next[col]!.splice(Math.max(0, Math.min(next[col]!.length, at)), 0, id);
    if (next[col]!.join() === live.current[col]!.join()) return false;
    before.current.clear();
    root.current?.querySelectorAll<HTMLElement>("[data-card]").forEach((n) => before.current.set(n.dataset.card!, n.getBoundingClientRect()));
    live.current = next;
    setOrder(next);
    return true;
  };
  // Every card glides from where it was seen last to where it is now.
  useLayoutEffect(() => {
    const old = before.current;
    if (!old.size || calm()) return;
    root.current?.querySelectorAll<HTMLElement>("[data-card]").forEach((n) => {
      const a = old.get(n.dataset.card!);
      n.getAnimations().forEach((x) => x.cancel());
      const b = n.getBoundingClientRect();
      if (a && Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 0.5) n.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], { duration: 340, easing: EASE });
    });
    old.clear();
  }, [order]);

  const lift = (id: string, x0: number, y0: number, pointer: number) => {
    const n = node(id);
    const box = root.current;
    if (!n || !box) return;
    const r = n.getBoundingClientRect();
    const start = JSON.stringify(live.current);
    const [gx, gy] = [x0 - r.left, y0 - r.top];
    let [px, py] = [x0, y0];
    let [x, y] = [r.left, r.top];
    let turn = 0;
    let raf = 0;
    const still = calm();
    const aim = () => {
      const cx = x + r.width / 2;
      const cols = [...box.querySelectorAll<HTMLElement>("[data-col]")];
      const col = cols.reduce((a, b) => (Math.abs(mid(b) - cx) < Math.abs(mid(a) - cx) ? b : a));
      const top = col.querySelector<HTMLElement>(".brd-list")!.getBoundingClientRect().top;
      const others = [...col.querySelectorAll<HTMLElement>("[data-card]")].filter((c) => c.dataset.card !== id);
      // Layout positions, so cards that are still gliding do not confuse it.
      let at = 0;
      let sum = 0;
      for (const c of others) {
        if (y + r.height / 2 - top > sum + c.offsetHeight / 2) at++;
        sum += c.offsetHeight + 8;
      }
      place(id, col.dataset.col!, at);
    };
    const run = () => {
      const f = fly.current;
      const k = still ? 1 : 0.36;
      const was = x;
      x += (px - gx - x) * k;
      y += (py - gy - y) * k;
      turn += ((still ? 0 : Math.max(-9, Math.min(9, (x - was) * 0.55))) - turn) * 0.18;
      if (f) f.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg) scale(1.03)`;
      const b = box.getBoundingClientRect();
      if (box.scrollWidth > box.clientWidth + 1) box.scrollLeft += px > b.right - 44 ? 9 : px < b.left + 44 ? -9 : 0;
      aim();
      raf = requestAnimationFrame(run);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId === pointer) [px, py] = [e.clientX, e.clientY];
    };
    const noScroll = (e: TouchEvent) => e.preventDefault();
    const drop = (e?: PointerEvent) => {
      if (e && e.pointerId !== pointer) return;
      stop.current();
      const to = node(id)?.getBoundingClientRect();
      const end = () => {
        setHeld(null);
        if (JSON.stringify(live.current) !== start) onChange?.(live.current);
      };
      if (!to || !fly.current || still) return end();
      fly.current.animate([{ transform: fly.current.style.transform }, { transform: `translate(${to.left}px, ${to.top}px) rotate(0deg) scale(1)` }], { duration: 260, easing: EASE, fill: "forwards" }).onfinish = end;
    };
    stop.current = () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
      removeEventListener("touchmove", noScroll);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
    addEventListener("touchmove", noScroll, { passive: false });
    setHeld({ id, w: r.width, h: r.height });
    raf = requestAnimationFrame(run);
  };
  const down = (e: React.PointerEvent, id: string) => {
    if (e.button || held || (e.target as Element).closest("a, button, input, textarea, select")) return;
    const { clientX: x, clientY: y, pointerId } = e;
    stop.current();
    // A mouse lifts it by moving, a finger by staying: a quick swipe still scrolls.
    let [cx, cy] = [x, y];
    const go = () => {
      off();
      lift(id, cx, cy, pointerId);
    };
    const wait = e.pointerType === "mouse" ? undefined : setTimeout(go, 220);
    const move = (m: PointerEvent) => {
      [cx, cy] = [m.clientX, m.clientY];
      if (Math.hypot(cx - x, cy - y) < (wait ? 9 : 4)) return;
      if (wait) off();
      else {
        [cx, cy] = [x, y];
        go();
      }
    };
    const off = () => {
      clearTimeout(wait);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", off);
      removeEventListener("pointercancel", off);
    };
    stop.current = off;
    addEventListener("pointermove", move);
    addEventListener("pointerup", off);
    addEventListener("pointercancel", off);
  };
  const keys = (e: React.KeyboardEvent, id: string) => {
    if (e.target !== e.currentTarget) return;
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    const from = colOf(id);
    const at = live.current[from]!.indexOf(id);
    const to = columns[columns.findIndex((c) => c.id === from) + d[0]!];
    if (!to || !place(id, to.id, at + d[1]!)) return;
    requestAnimationFrame(() => node(id)?.focus());
    setSaid(`${cards.get(id)!.label}: ${to.title}, place ${live.current[to.id]!.indexOf(id) + 1}`);
    onChange?.(live.current);
  };

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${tray})`;
  const face = (id: string) => cards.get(id)?.content ?? cards.get(id)?.label;
  const over = held ? Object.keys(order).find((c) => order[c]?.includes(held.id)) : null;
  return (
    <div ref={root} className={`brd ${className ?? ""}`} style={{ color: ink, "--brd-ink": ink, ...style } as CSSProperties}>
      {columns.map((c) => {
        const list = (order[c.id] ?? []).filter((id) => cards.has(id));
        return (
          <section key={c.id} data-col={c.id} data-over={over === c.id} className="brd-col" aria-label={c.title} style={{ background: tray }}>
            <div className="brd-head">
              {c.color ? <span aria-hidden style={{ width: 11, height: 11, borderRadius: 4, background: c.color }} /> : null}
              {c.title}
              <span className="brd-num" style={{ color: soft(68) }}><span key={list.length}>{list.length}</span></span>
            </div>
            <ul className="brd-list">
              {list.map((id) => (
                <li key={id} data-card={id} data-held={held?.id === id} className="brd-card" tabIndex={0} aria-roledescription="Card. Use the arrow keys to move it" onPointerDown={(e) => down(e, id)} onKeyDown={(e) => keys(e, id)} onContextMenu={(e) => held && e.preventDefault()} style={{ background: paper }}>
                  {face(id)}
                </li>
              ))}
              {list.length ? null : <li style={{ display: "grid", placeItems: "center", flex: 1, fontSize: 15, color: soft(62) }}>{empty}</li>}
            </ul>
          </section>
        );
      })}
      {held ? <div ref={fly} className="brd-card brd-fly" aria-hidden style={{ width: held.w, height: held.h, background: paper, transform: "translate(-999px, 0)" }}>{face(held.id)}</div> : null}
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{said}</span>
      <style href="aceternal-board" precedence="default">{CSS}</style>
    </div>
  );
}

const mid = (n: HTMLElement) => {
  const r = n.getBoundingClientRect();
  return r.left + r.width / 2;
};
const quote = (s: string) => s.replace(/["\\]/g, "\\$&");

"use client";

/*
  Insert: a list whose plus button can be carried. Press it and a new line comes at the end; drag it into the list and
  the lines make room, so the new one starts exactly where it belongs. Self-contained: React only.
  The idea comes from the Magic Plus button in Things. This is an independent version of it.
*/

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type InsertItem = { id: string; text: string; done?: boolean };

export type InsertProps = {
  items: InsertItem[];
  onChange: (items: InsertItem[]) => void;
  placeholder?: string;
  /** Name of the list for screen readers. */
  label?: string;
  accent?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const ROW = 56;
const E = "cubic-bezier(.2,.9,.25,1)";
const CSS = `
.ins{position:relative;color:var(--ins-i);background:var(--ins-p);font-size:18px}
.ins ul{position:relative;list-style:none;margin:0;padding:0}
.ins li{position:relative;display:flex;align-items:center;min-height:${ROW}px}
.ins[data-carry] li{transition:transform .34s ${E}}
.ins-box{all:unset;box-sizing:border-box;flex:none;width:44px;height:44px;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ins-box i{display:grid;place-items:center;width:22px;height:22px;box-sizing:border-box;border-radius:7px;border:2px solid color-mix(in srgb,var(--ins-i) 38%,transparent);transition:background-color .15s,border-color .15s,scale .3s cubic-bezier(.3,1.6,.5,1)}
.ins-box:active i{scale:.84}
.ins-box[aria-checked=true] i{background:var(--ins-a);border-color:var(--ins-a)}
.ins-box path{stroke-dasharray:16;stroke-dashoffset:16;transition:stroke-dashoffset .24s .05s}
.ins-box[aria-checked=true] path{stroke-dashoffset:0}
.ins-box:focus-visible{outline:3px solid var(--ins-i);outline-offset:-3px;border-radius:12px}
.ins-text{all:unset;box-sizing:border-box;flex:1;min-width:0;padding:14px 10px 14px 4px;line-height:28px;cursor:text;overflow-wrap:anywhere;border-radius:10px}
.ins-text::placeholder{color:color-mix(in srgb,var(--ins-i) 56%,transparent);opacity:1}
button.ins-text span{background:linear-gradient(currentColor,currentColor) 0 56%/0 1.500px no-repeat;transition:background-size .34s ${E},opacity .2s}
.ins-done button.ins-text span{background-size:100% 1.500px;opacity:.56}
button.ins-text:focus-visible{outline:3px solid var(--ins-i);outline-offset:-6px}
.ins-slot{position:absolute;left:0;right:0;top:0;height:${ROW}px;box-sizing:border-box;padding:4px 0;pointer-events:none;opacity:0;transition:opacity .16s}
.ins-slot::before{content:"";display:block;height:100%;border-radius:14px;background:color-mix(in srgb,var(--ins-a) 14%,transparent);box-shadow:inset 0 0 0 2px var(--ins-a)}
.ins-slot[data-on]{opacity:1;transition:opacity .16s,transform .28s ${E}}
.ins-foot{display:flex;justify-content:flex-end;height:64px;align-items:flex-end}
.ins-plus{all:unset;box-sizing:border-box;position:relative;z-index:3;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:var(--ins-a);color:var(--ins-c);cursor:grab;touch-action:none;box-shadow:0 6px 18px color-mix(in srgb,var(--ins-a) 42%,transparent);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:translate .5s cubic-bezier(.3,1.25,.4,1),scale .3s ${E}}
.ins-plus:active{scale:.94}
.ins[data-carry] .ins-plus{cursor:grabbing}
.ins[data-carry=hand] .ins-plus{transition:scale .3s ${E};scale:1.06}
.ins[data-over][data-carry=hand] .ins-plus{scale:.72}
.ins-plus:focus-visible{outline:3px solid var(--ins-i);outline-offset:4px}
.ins-fly{position:absolute;z-index:2;background:var(--ins-a);pointer-events:none}
.ins-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(prefers-reduced-motion:reduce){.ins *{transition-duration:.01s!important}}
`;

export function Insert({ items, onChange, placeholder = "New item", label = "List", accent = "#1f3bff", ink = "#0c0c0e", paper = "#ffffff", className, style }: InsertProps) {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const plus = useRef<HTMLButtonElement>(null);
  /** The line being written. fresh: it did not exist before. */
  const [edit, setEdit] = useState<{ id: string; text: string; fresh: boolean } | null>(null);
  /** Where the new line would come. */
  const [spot, setSpot] = useState<number | null>(null);
  const [carry, setCarry] = useState<"hand" | "keys" | null>(null);
  const hold = useRef<{ x: number; y: number; moved: boolean; tops: number[]; end: number } | null>(null);
  const latest = useRef(items);
  latest.current = items;
  const fly = useRef<DOMRect | null>(null);
  const count = useRef(0);

  const tops = () => {
    const rows = [...list.current!.children].filter((c) => c.tagName === "LI") as HTMLElement[];
    const last = rows[rows.length - 1];
    return { tops: rows.map((r) => r.offsetTop), end: last ? last.offsetTop + last.offsetHeight : 0 };
  };
  const add = (i: number, from: DOMRect | null, base = latest.current) => {
    const id = `new-${Date.now().toString(36)}-${count.current++}`;
    fly.current = from;
    onChange([...base.slice(0, i), { id, text: "" }, ...base.slice(i)]);
    setEdit({ id, text: "", fresh: true });
    setSpot(null);
    setCarry(null);
  };

  // The button's colour runs out into the new line.
  useLayoutEffect(() => {
    if (!edit) return;
    const field = list.current!.querySelector<HTMLInputElement>("input");
    field?.focus({ preventScroll: !!fly.current });
    const from = fly.current;
    fly.current = null;
    if (!from || !field || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = root.current!.getBoundingClientRect();
    const to = field.parentElement!.getBoundingClientRect();
    const el = document.createElement("span");
    el.className = "ins-fly";
    root.current!.append(el);
    const put = (r: { left: number; top: number; width: number; height: number }, round: number, opacity: number) => ({ left: `${r.left - box.left}px`, top: `${r.top - box.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: `${round}px`, opacity });
    const row = { left: to.left, top: to.top + 4, width: to.width, height: to.height - 8 };
    el.animate([{ ...put(from, from.height / 2, 1), easing: E }, { ...put(row, 14, 1), offset: 0.55, easing: "ease-out" }, put(row, 14, 0)], { duration: 620 }).finished.finally(() => el.remove());
  }, [edit?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (more: boolean) => {
    if (!edit) return;
    const text = edit.text.trim();
    const now = latest.current;
    const i = now.findIndex((x) => x.id === edit.id);
    if (!text) {
      onChange(now.filter((x) => x.id !== edit.id));
      setEdit(null);
      return;
    }
    const next = now.map((x) => (x.id === edit.id ? { ...x, text } : x));
    if (more && edit.fresh) add(i + 1, null, next);
    else {
      onChange(next);
      setEdit(null);
    }
  };

  const press = (e: PointerEvent) => {
    if (e.button) return;
    // Keeps the line that is being written from closing before we know what this press becomes.
    plus.current!.setPointerCapture(e.pointerId);
    hold.current = { x: e.clientX, y: e.clientY, moved: false, tops: [], end: 0 };
  };
  const move = (e: PointerEvent) => {
    const h = hold.current;
    if (!h) return;
    const [dx, dy] = [e.clientX - h.x, e.clientY - h.y];
    if (!h.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      h.moved = true;
      Object.assign(h, tops());
      setCarry("hand");
    }
    plus.current!.style.translate = `${dx}px ${dy}px`;
    const r = list.current!.getBoundingClientRect();
    const y = e.clientY - r.top;
    const inside = e.clientX > r.left - 40 && e.clientX < r.right + 40 && y > -36 && y < h.end + 40;
    let i: number | null = null;
    if (inside) {
      // Lines that have moved aside still count from where they were.
      i = h.tops.findIndex((t, k) => y < (t + (h.tops[k + 1] ?? h.end)) / 2 + (spot !== null && k >= spot ? ROW / 2 : 0));
      if (i < 0) i = h.tops.length;
    }
    if (i !== spot) setSpot(i);
  };
  const lift = (e: PointerEvent) => {
    const h = hold.current;
    hold.current = null;
    if (!h) return;
    if (!h.moved) return;
    const from = plus.current!.getBoundingClientRect();
    plus.current!.style.translate = "";
    if (e.type === "pointerup" && spot !== null) {
      // It is already where it is needed, so the button itself starts again at home.
      plus.current!.animate([{ scale: 0 }, { scale: 1 }], { duration: 420, easing: "cubic-bezier(.3,1.4,.5,1)" });
      plus.current!.style.transition = "none";
      requestAnimationFrame(() => requestAnimationFrame(() => plus.current && (plus.current.style.transition = "")));
      add(spot, from);
    } else {
      setSpot(null);
      setCarry(null);
    }
    skip.current = true;
    setTimeout(() => (skip.current = false), 60);
  };
  const skip = useRef(false);
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      setCarry("keys");
      setSpot((s) => Math.min(items.length, Math.max(0, (s ?? items.length) + (e.key === "ArrowUp" ? -1 : s === null ? 0 : 1))));
    } else if (e.key === "Escape" && carry) {
      setCarry(null);
      setSpot(null);
    }
  };
  useEffect(() => {
    if (carry !== "hand") return;
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      hold.current = null;
      plus.current!.style.translate = "";
      setSpot(null);
      setCarry(null);
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [carry]);

  const place = spot === null ? 0 : (() => {
    const t = hold.current?.moved ? hold.current : list.current ? tops() : { tops: [], end: 0 };
    return t.tops[spot] ?? t.end;
  })();

  return (
    <div ref={root} className={`ins ${className ?? ""}`} data-carry={carry ?? undefined} data-over={spot !== null ? "" : undefined} style={{ "--ins-a": accent, "--ins-c": paper, "--ins-i": ink, "--ins-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-insert" precedence="default">
        {CSS}
      </style>
      <ul ref={list} aria-label={label}>
        <span className="ins-slot" data-on={spot !== null ? "" : undefined} style={{ transform: `translateY(${place}px)` }} aria-hidden="true" />
        {items.map((it, i) => (
          <li key={it.id} className={it.done ? "ins-done" : undefined} style={spot !== null && i >= spot ? { transform: `translateY(${ROW}px)` } : undefined}>
            <button type="button" role="checkbox" aria-checked={!!it.done} aria-label={it.text || placeholder} className="ins-box" onClick={() => onChange(items.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))}>
              <i>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--ins-c)" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.500 7.500 5.700 10.500 11.500 3.800" />
                </svg>
              </i>
            </button>
            {edit?.id === it.id ? (
              <input
                className="ins-text"
                value={edit.text}
                placeholder={placeholder}
                aria-label={placeholder}
                enterKeyHint="next"
                onChange={(e) => setEdit({ ...edit, text: e.target.value })}
                onBlur={() => finish(false)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === "Enter") {
                    e.preventDefault();
                    finish(true);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    if (edit.fresh) onChange(items.filter((x) => x.id !== it.id));
                    setEdit(null);
                    plus.current?.focus({ preventScroll: true });
                  }
                }}
              />
            ) : (
              <button type="button" className="ins-text" onClick={() => setEdit({ id: it.id, text: it.text, fresh: false })}>
                <span>{it.text}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="ins-foot" style={{ marginTop: 16 }}>
        <button
          ref={plus}
          type="button"
          className="ins-plus"
          aria-label="Add. Use the arrow keys to choose the place"
          onPointerDown={press}
          onPointerMove={move}
          onPointerUp={lift}
          onPointerCancel={lift}
          onKeyDown={key}
          onBlur={() => {
            if (carry !== "keys") return;
            setCarry(null);
            setSpot(null);
          }}
          onClick={() => {
            if (!skip.current) add(spot ?? latest.current.length, plus.current!.getBoundingClientRect());
          }}
        >
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <path d="M13 4v18M4 13h18" />
          </svg>
        </button>
      </div>
      <span className="ins-sr" aria-live="polite">
        {spot === null ? "" : spot < items.length ? `Before ${items[spot]!.text}` : "At the end"}
      </span>
    </div>
  );
}

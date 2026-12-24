"use client";

/*
  Ledger: a table for invoices, orders and other things with an amount. Pull down the boxes to choose rows, and the
  line at the bottom adds up exactly those. Sorting moves the rows, so you can follow one. Self-contained: React only.
*/

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type LedgerColumn<T> = {
  id: string;
  title: string;
  /** What it sorts by, and what is shown without `show`. */
  value: (row: T) => string | number;
  show?: (row: T) => ReactNode;
  /** Puts it on the right, for numbers. */
  end?: boolean;
  /** Left out when there is little room. */
  minor?: boolean;
};

export type LedgerProps<T extends { id: string }> = {
  rows: T[];
  columns: LedgerColumn<T>[];
  /** Name of a row, for screen readers. */
  name: (row: T) => string;
  /** The number that is added up. */
  amount: (row: T) => number;
  format?: (n: number) => string;
  /** Buttons for the chosen rows. */
  actions?: (rows: T[], clear: () => void) => ReactNode;
  onChoose?: (ids: string[]) => void;
  caption?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.05,.3,1)";
const CSS = `
.ldg{container-type:inline-size;width:100%;font-size:16px;line-height:1.35}
.ldg table{width:100%;border-collapse:separate;border-spacing:0}
.ldg button{border:0;padding:0;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ldg button:focus-visible{outline:2.5px solid var(--ldg-ring);outline-offset:2px;border-radius:9px}
.ldg th{padding:0 12px;height:48px;text-align:left;font-weight:500;font-size:15px;white-space:nowrap}
.ldg th button{display:inline-flex;align-items:center;gap:6px;height:44px;font-weight:inherit}
.ldg th svg{transition:rotate .35s ${EASE},opacity .2s}
.ldg td{padding:0 12px;height:58px;transition:background-color .16s,border-radius .2s}
.ldg td>*{vertical-align:middle}
.ldg [data-end=true]{text-align:right;font-variant-numeric:tabular-nums}
.ldg [data-end=true] button{flex-direction:row-reverse}
.ldg tr[data-on=false]+tr[data-on=false] td{background-image:linear-gradient(var(--ldg-line),var(--ldg-line));background-size:100% 1px;background-repeat:no-repeat}
.ldg tr[data-from=true] td:first-child{border-top-left-radius:16px}
.ldg tr[data-from=true] td:last-child{border-top-right-radius:16px}
.ldg tr[data-to=true] td:first-child{border-bottom-left-radius:16px}
.ldg tr[data-to=true] td:last-child{border-bottom-right-radius:16px}
.ldg .ldg-pick{width:46px;padding:0;touch-action:none;cursor:pointer;user-select:none;-webkit-user-select:none}
.ldg .ldg-pick button{display:grid;place-items:center;width:46px;height:46px;touch-action:none}
.ldg-box{width:22px;height:22px;box-sizing:border-box;border-radius:7px;display:grid;place-items:center;transition:background-color .14s,border-color .14s,scale .28s cubic-bezier(.25,1.7,.4,1)}
.ldg-box path{stroke-dasharray:1;transition:stroke-dashoffset .2s}
.ldg-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;min-height:72px;box-sizing:border-box;margin-top:10px;padding:12px 14px 12px 18px;border-radius:20px;transition:background-color .3s,color .3s}
.ldg-sum{margin-left:auto;font-size:26px;font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums;white-space:nowrap}
.ldg-act{display:flex;flex-wrap:wrap;gap:6px;animation:ldg-up .34s ${EASE}}
@keyframes ldg-up{from{opacity:0;transform:translateY(12px)}}
@container(max-width:600px){.ldg [data-minor=true]{display:none}.ldg td,.ldg th{padding:0 8px}.ldg-act{order:3;width:100%}}
@media(prefers-reduced-motion:reduce){.ldg *{animation:none!important;transition:none!important}}
`;

export function Ledger<T extends { id: string }>({ rows, columns, name, amount, format = (n) => n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), actions, onChoose, caption, ink = "#111113", paper = "#ffffff", accent = "#1d3bff", className, style }: LedgerProps<T>) {
  const body = useRef<HTMLTableSectionElement>(null);
  const [sort, setSort] = useState<{ id: string; down: boolean } | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const tops = useRef(new Map<string, number>());
  const pull = useRef<{ from: number; to: number; on: boolean; base: string[]; pointer: number } | null>(null);
  const pressed = useRef(false);

  const col = columns.find((c) => c.id === sort?.id);
  const list = col
    ? [...rows].sort((a, b) => {
        const [x, y] = [col.value(a), col.value(b)];
        return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true })) * (sort!.down ? -1 : 1);
      })
    : rows;
  const on = (id: string) => chosen.includes(id);
  const mine = list.filter((r) => on(r.id));
  const sum = (mine.length ? mine : rows).reduce((n, r) => n + amount(r), 0);

  const lines = () => [...(body.current?.querySelectorAll<HTMLElement>("tr") ?? [])];
  const order = (id: string) => {
    tops.current = new Map(lines().map((n) => [n.dataset.row!, n.getBoundingClientRect().top]));
    setSort({ id, down: sort?.id === id ? !sort.down : false });
  };
  useLayoutEffect(() => {
    const old = tops.current;
    if (!old.size || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lines().forEach((n, i) => {
      const a = old.get(n.dataset.row!);
      n.getAnimations().forEach((x) => x.cancel());
      const by = a === undefined ? 0 : a - n.getBoundingClientRect().top;
      if (by) n.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: 480, delay: i * 16, easing: EASE, fill: "backwards" });
    });
    old.clear();
  }, [sort]);

  const set = (ids: string[]) => {
    setChosen(ids);
    onChoose?.(ids);
  };
  const drag = (to: number) => {
    const p = pull.current!;
    p.to = to;
    const [a, b] = [Math.min(p.from, to), Math.max(p.from, to)];
    const range = list.slice(a, b + 1).map((r) => r.id);
    const rest = p.base.filter((id) => !range.includes(id));
    set(p.on ? [...rest, ...range] : rest);
  };
  const end = (e: React.PointerEvent) => {
    if (pull.current?.pointer !== e.pointerId) return;
    pull.current = null;
    setTimeout(() => (pressed.current = false)); // after the click that may follow
  };

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const tint = `color-mix(in oklab, ${accent} 12%, ${paper})`;
  const box = (state: boolean | "some") => (
    <span className="ldg-box" aria-hidden style={{ background: state ? accent : paper, border: `1.5px solid ${state ? accent : soft(42)}`, scale: state ? 1 : 0.94 }}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={paper} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path pathLength={1} style={{ strokeDashoffset: state ? 0 : 1, opacity: state ? 1 : 0 }} d={state === "some" ? "M3 7h8" : "M2.8 7.400l2.9 2.9 5.6-6.3"} /></svg>
    </span>
  );
  return (
    <div className={`ldg ${className ?? ""}`} style={{ color: ink, "--ldg-ring": accent, "--ldg-line": soft(10), ...style } as CSSProperties}>
      <table>
        {caption ? <caption style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{caption}</caption> : null}
        <thead style={{ color: soft(72) }}>
          <tr>
            <th className="ldg-pick">
              <button type="button" role="checkbox" aria-label="Choose all" aria-checked={mine.length === rows.length && !!rows.length ? true : mine.length ? "mixed" : false} onClick={() => set(mine.length === rows.length ? [] : rows.map((r) => r.id))}>{box(mine.length === rows.length && !!rows.length ? true : mine.length ? "some" : false)}</button>
            </th>
            {columns.map((c) => {
              const is = sort?.id === c.id;
              return (
                <th key={c.id} data-end={!!c.end} data-minor={!!c.minor} aria-sort={is ? (sort!.down ? "descending" : "ascending") : undefined} style={{ color: is ? ink : undefined }}>
                  <button type="button" onClick={() => order(c.id)}>
                    {c.title}
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ rotate: is && sort!.down ? "180deg" : "0deg", opacity: is ? 1 : 0.3 }}><path d="M5.5 10V1.500M1.8 5l3.7-3.700L9.2 5" /></svg>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody
          ref={body}
          onPointerMove={(e) => {
            const p = pull.current;
            if (!p || p.pointer !== e.pointerId) return;
            const all = lines();
            let to = all.findIndex((n) => e.clientY < n.getBoundingClientRect().bottom);
            if (to < 0) to = all.length - 1;
            if (to !== p.to) drag(to);
          }}
          onPointerUp={end}
          onPointerCancel={end}
        >
          {list.map((r, i) => {
            const is = on(r.id);
            return (
              <tr key={r.id} data-row={r.id} data-on={is} data-from={is && !(list[i - 1] && on(list[i - 1]!.id))} data-to={is && !(list[i + 1] && on(list[i + 1]!.id))}>
                <td
                  className="ldg-pick"
                  onPointerDown={(e) => {
                    if (e.button) return;
                    // One pull chooses or drops every row it passes, and gives them back on the way home.
                    pressed.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    pull.current = { from: i, to: i, on: !is, base: chosen, pointer: e.pointerId };
                    drag(i);
                  }}
                  style={{ background: is ? tint : undefined }}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={is}
                    aria-label={name(r)}
                    onClick={() => {
                      if (!pressed.current) set(is ? chosen.filter((x) => x !== r.id) : [...chosen, r.id]);
                      pressed.current = false;
                    }}
                    onKeyDown={() => (pressed.current = false)}
                  >
                    {box(is)}
                  </button>
                </td>
                {columns.map((c) => <td key={c.id} data-end={!!c.end} data-minor={!!c.minor} style={{ backgroundColor: is ? tint : undefined }}>{c.show ? c.show(r) : c.value(r)}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="ldg-foot" style={{ background: mine.length ? ink : soft(6), color: mine.length ? paper : ink }}>
        <span role="status" style={{ minWidth: 86 }}>{mine.length ? `${mine.length} chosen` : `All ${rows.length}`}</span>
        {mine.length && actions ? <div className="ldg-act">{actions(mine, () => set([]))}</div> : null}
        <Rolling value={sum} format={format} />
      </div>
      <style href="aceternal-ledger" precedence="default">{CSS}</style>
    </div>
  );
}

/* An amount that runs to its new value. */
function Rolling({ value, format }: { value: number; format: (n: number) => string }) {
  const out = useRef<HTMLSpanElement>(null);
  const now = useRef(value);
  const write = useRef(format);
  useEffect(() => void (write.current = format));
  useEffect(() => {
    const from = now.current;
    const t0 = performance.now();
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    let raf = 0;
    const run = (t: number) => {
      const p = time ? Math.min(1, Math.max(0, (t - t0) / time)) : 1;
      now.current = p === 1 ? value : from + (value - from) * (1 - (1 - p) ** 4);
      if (out.current) out.current.textContent = write.current(now.current);
      if (p < 1) raf = requestAnimationFrame(run);
    };
    run(t0);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <strong className="ldg-sum">
      <span ref={out} aria-hidden />
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{format(value)}</span>
    </strong>
  );
}

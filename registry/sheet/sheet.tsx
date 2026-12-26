"use client";

/**
 * Sheet: a small table that works like a spreadsheet. Select by pulling, then pull the corner and it goes on with what you started.
 *
 * The idea comes from the fill handle in Excel. This is an independent version of it.
 */

import { useEffect, useRef, useState, type ClipboardEvent, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

export type SheetProps = {
  /** The columns, with their width in pixels if they need one. */
  columns: { name: string; width?: number }[];
  /** The cells, row by row. */
  value: string[][];
  onChange: (v: string[][]) => void;
  /** Cells that are selected at first: row and column of one corner and of the other. */
  start?: [number, number, number, number];
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.sht{box-sizing:border-box;width:100%;color:var(--sht-i);background:var(--sht-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.sht *{box-sizing:border-box}
.sht p,.sht ul,.sht ol{margin:0;padding:0;list-style:none}
:where(.sht) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.sht :focus-visible{outline:3px solid var(--sht-i);outline-offset:2px}
.sht-box{overflow-x:auto;scrollbar-width:none;border-radius:18px;border:1.500px solid color-mix(in srgb,var(--sht-i) 16%,var(--sht-p))}.sht-box::-webkit-scrollbar{display:none}
.sht-in{position:relative;overflow:hidden;user-select:none;-webkit-user-select:none;outline:0!important;cursor:cell}
.sht-r{display:flex;height:44px;border-top:1.500px solid color-mix(in srgb,var(--sht-i) 10%,var(--sht-p))}.sht-r:first-child{border-top:0;height:42.500px;font-weight:650;background:color-mix(in srgb,var(--sht-i) 5%,var(--sht-p));cursor:default}
.sht-r>div{flex:none;padding:0 12px;display:flex;align-items:center;overflow:hidden;white-space:nowrap;border-left:1.500px solid color-mix(in srgb,var(--sht-i) 10%,var(--sht-p));font-variant-numeric:tabular-nums}.sht-r>div[data-n]{justify-content:flex-end}.sht-r>div:first-child{width:46px;padding:0;justify-content:center;border-left:0;font-size:15px;color:color-mix(in srgb,var(--sht-i) 66%,var(--sht-p));background:color-mix(in srgb,var(--sht-i) 5%,var(--sht-p));cursor:default}.sht-r [data-in]{color:var(--sht-i);font-weight:650;background:color-mix(in srgb,var(--sht-a) 16%,var(--sht-p))!important}
.sht-r [data-next]{color:color-mix(in srgb,var(--sht-a) 78%,var(--sht-i));animation:sht-in .22s cubic-bezier(.3,1.5,.5,1)}@keyframes sht-in{from{transform:translateY(-7px);opacity:0}}
.sht-sel{position:absolute;border:2.500px solid var(--sht-a);border-radius:5px;background:color-mix(in srgb,var(--sht-a) 9%,transparent);pointer-events:none;transition:left .13s ease-out,top .13s ease-out,width .13s ease-out,height .13s ease-out}
.sht-fill{position:absolute;border:2.500px dashed var(--sht-a);border-radius:5px;pointer-events:none;transition:left .13s ease-out,top .13s ease-out,width .13s ease-out,height .13s ease-out}
.sht-h{position:absolute;width:40px;height:40px;margin:-20px;cursor:crosshair;display:grid;place-items:center;touch-action:none;transition:left .13s ease-out,top .13s ease-out}.sht-h::after{content:"";width:13px;height:13px;border-radius:4px;background:var(--sht-a);border:2.500px solid var(--sht-p);box-sizing:content-box;transition:transform .2s cubic-bezier(.3,1.7,.4,1)}.sht-h:hover::after{transform:scale(1.3)}
.sht-ed{position:absolute;border:2.500px solid var(--sht-a);border-radius:5px;padding:0 9.500px;background:var(--sht-p);color:inherit;font:inherit;letter-spacing:inherit;outline:0!important;user-select:text;-webkit-user-select:text}
.sht-foot{display:flex;flex-wrap:wrap;gap:4px 24px;min-height:30px;margin-top:12px;padding:0 4px;font-variant-numeric:tabular-nums}.sht-foot b{font-weight:650}
@media (prefers-reduced-motion:reduce){.sht,.sht *{transition:none!important;animation:none!important}}
`;

/** How large the thing is now, in pixels. */
function useSize(ref: RefObject<HTMLElement | null>, first: [number, number]) {
  const [s, set] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set([Math.round(e!.contentRect.width), Math.round(e!.contentRect.height)]));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return s;
}

const HEAD = 42.5, ROW = 44, SIDE = 46;
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LISTS = [DAYS, DAYS.map((d) => d.slice(0, 3)), MONTHS, MONTHS.map((d) => d.slice(0, 3))];
const num = (s: string) => { const t = s.trim().replace(/,/g, ""); return t !== "" && /^-?\d*\.?\d+$/.test(t) ? Number(t) : null; };
/** What comes after a row of cells. k is 1 for the next one, and -1 for the one before the first. */
const follow = (cells: string[], k: number): string => {
  const n = cells.length, i = k > 0 ? n - 1 + k : k, copy = cells[((i % n) + n) % n]!;
  const nums = cells.map(num);
  if (nums.every((v): v is number => v !== null)) {
    if (n === 1) return copy;
    const d = nums[1]! - nums[0]!, digits = Math.max(...cells.map((c) => c.split(".")[1]?.length ?? 0));
    if (nums.every((v, j) => !j || Math.abs(v - nums[j - 1]! - d) < 1e-9)) return (nums[0]! + d * i).toFixed(digits);
    const mx = (n - 1) / 2, my = nums.reduce((a, b) => a + b, 0) / n, m = nums.reduce((a, v, j) => a + (j - mx) * (v - my), 0) / nums.reduce((a, _, j) => a + (j - mx) ** 2, 0);
    return (my + m * (i - mx)).toFixed(digits);
  }
  for (const list of LISTS) {
    const at = cells.map((c) => list.findIndex((x) => x.toLowerCase() === c.trim().toLowerCase()));
    if (at.some((a) => a < 0)) continue;
    const d = n > 1 ? at[1]! - at[0]! : 1;
    return list[(((at[0]! + d * i) % list.length) + list.length) % list.length]!;
  }
  const parts = cells.map((c) => /^(.*?)(\d+)(\D*)$/.exec(c));
  if (parts.every((p) => p && p[1] === parts[0]![1] && p[3] === parts[0]![3])) { const d = n > 1 ? +parts[1]![2]! - +parts[0]![2]! : 1; return `${parts[0]![1]}${Math.max(0, +parts[0]![2]! + d * i)}${parts[0]![3]}`; }
  return copy;
};

type Cell = [number, number];
export function Sheet({ columns, value, onChange, start = [0, 0, 0, 0], label = "Table", ink = "#111113", paper = "#ffffff", accent = "#0b7a50", className, style }: SheetProps) {
  const area = useRef<HTMLDivElement>(null), frame = useRef<HTMLDivElement>(null);
  const [room] = useSize(frame, [0, 0]);
  const [a, setA] = useState<Cell>([start[0], start[1]]);
  const [b, setB] = useState<Cell>([start[2], start[3]]);
  const [fill, setFill] = useState<{ dir: "r" | "c"; n: number } | null>(null);
  const [edit, setEdit] = useState<{ text: string } | null>(null);
  const mode = useRef<"sel" | "fill" | null>(null);
  const done = useRef(false);
  const rows = value.length, cols = columns.length;
  const own = columns.map((c) => c.width ?? 116), spare = Math.max(0, room - SIDE - own.reduce((x, y) => x + y, 0)) / cols;
  // Columns share the space that is left.
  const w = own.map((v) => v + spare), left = w.map((_, i) => SIDE + w.slice(0, i).reduce((x, y) => x + y, 0)), all = SIDE + w.reduce((x, y) => x + y, 0);
  const r0 = Math.min(a[0], b[0]), r1 = Math.max(a[0], b[0]), c0 = Math.min(a[1], b[1]), c1 = Math.max(a[1], b[1]);
  const rect = (r: number, c: number, q: number, d: number): CSSProperties => ({ left: left[c]! - 1.5, top: HEAD + r * ROW - 1, width: left[d]! + w[d]! - left[c]! + 2.5, height: (q - r + 1) * ROW + 2.5 });
  const cell = (e: PointerEvent): Cell => { const r = area.current!.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let c = left.findLastIndex((l) => x >= l); if (c < 0) c = 0; return [Math.max(0, Math.min(rows - 1, Math.floor((y - HEAD) / ROW))), c]; };
  // The cells that will be filled, with what goes into them.
  const next = new Map<string, string>();
  if (fill?.n) for (let k = 1; k <= Math.abs(fill.n); k++) {
    if (fill.dir === "r") for (let c = c0; c <= c1; c++) next.set(`${fill.n > 0 ? r1 + k : r0 - k},${c}`, follow(value.slice(r0, r1 + 1).map((r) => r[c] ?? ""), fill.n > 0 ? k : -k));
    else for (let r = r0; r <= r1; r++) next.set(`${r},${fill.n > 0 ? c1 + k : c0 - k}`, follow(value[r]!.slice(c0, c1 + 1), fill.n > 0 ? k : -k));
  }
  const put = (m: Map<string, string>) => { if (m.size) onChange(value.map((r, i) => columns.map((_, j) => m.get(`${i},${j}`) ?? r[j] ?? ""))); };
  const pick = (r: number, c: number, more = false) => { const to: Cell = [Math.max(0, Math.min(rows - 1, r)), Math.max(0, Math.min(cols - 1, c))]; setB(to); if (!more) setA(to); };
  const open = (text: string) => { done.current = false; setB(a); setEdit({ text }); };
  const finish = (text: string, dr = 0, dc = 0) => { if (done.current) return; done.current = true; setEdit(null); if (text !== value[a[0]]![a[1]]) put(new Map([[a.join(), text]])); if (dr || dc) { pick(a[0] + dr, a[1] + dc); area.current?.focus({ preventScroll: true }); } };
  const move = (e: PointerEvent) => {
    if (!mode.current) return;
    const [r, c] = cell(e);
    if (mode.current === "sel") { if (r !== b[0] || c !== b[1]) setB([r, c]); return; }
    const dr = r > r1 ? r - r1 : r < r0 ? r - r0 : 0, dc = c > c1 ? c - c1 : c < c0 ? c - c0 : 0;
    const f = Math.abs(dr) >= Math.abs(dc) ? { dir: "r" as const, n: dr } : { dir: "c" as const, n: dc };
    if (f.dir !== fill?.dir || f.n !== fill.n) setFill(f);
  };
  const up = () => {
    if (mode.current === "fill" && fill?.n) {
      put(next);
      const n = fill.n;
      if (fill.dir === "r") { setA([n < 0 ? r0 + n : r0, c0]); setB([n > 0 ? r1 + n : r1, c1]); } else { setA([r0, n < 0 ? c0 + n : c0]); setB([r1, n > 0 ? c1 + n : c1]); }
    }
    mode.current = null;
    setFill(null);
  };
  const cells = value.slice(r0, r1 + 1).flatMap((r) => r.slice(c0, c1 + 1));
  const keys = (e: KeyboardEvent) => {
    if (edit || e.target !== e.currentTarget) return;
    const go = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (go) { e.preventDefault(); return pick(b[0] + go[0]!, b[1] + go[1]!, e.shiftKey); }
    if (e.ctrlKey || e.metaKey) { if (e.key === "a") { e.preventDefault(); setA([0, 0]); setB([rows - 1, cols - 1]); } return; }
    if (e.key === "Enter" || e.key === "F2") { e.preventDefault(); return open(value[a[0]]![a[1]] ?? ""); }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); const m = new Map<string, string>(); for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) m.set(`${r},${c}`, ""); return put(m); }
    if (e.key.length === 1 && !e.altKey) { e.preventDefault(); open(e.key); }
  };
  const copy = (e: ClipboardEvent) => { if (edit) return; e.preventDefault(); e.clipboardData.setData("text/plain", value.slice(r0, r1 + 1).map((r) => r.slice(c0, c1 + 1).join("\t")).join("\n")); };
  const paste = (e: ClipboardEvent) => {
    if (edit) return;
    e.preventDefault();
    const m = new Map<string, string>(), got = e.clipboardData.getData("text/plain").replace(/\r/g, "").replace(/\n$/, "").split("\n").map((l) => l.split("\t"));
    got.forEach((l, i) => l.forEach((t, j) => { if (r0 + i < rows && c0 + j < cols) m.set(`${r0 + i},${c0 + j}`, t); }));
    put(m);
    setA([r0, c0]); setB([Math.min(rows - 1, r0 + got.length - 1), Math.min(cols - 1, c0 + Math.max(...got.map((l) => l.length)) - 1)]);
  };
  const nums = cells.map(num).filter((v) => v !== null), sum = nums.reduce((x, y) => x + y, 0), nice = (v: number) => v.toLocaleString("en", { maximumFractionDigits: 2 });
  const f = fill?.n ? (fill.dir === "r" ? (fill.n > 0 ? rect(r1 + 1, c0, r1 + fill.n, c1) : rect(r0 + fill.n, c0, r0 - 1, c1)) : fill.n > 0 ? rect(r0, c1 + 1, r1, c1 + fill.n) : rect(r0, c0 + fill.n, r1, c0 - 1)) : null;
  return (
    <div className={`sht${className ? ` ${className}` : ""}`} style={{ "--sht-i": ink, "--sht-p": paper, "--sht-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-sheet" precedence="default">{CSS}</style>
      <div ref={frame} className="sht-box">
        <div ref={area} className="sht-in" role="grid" tabIndex={0} aria-label={label} aria-multiselectable aria-activedescendant={`sht-${b[0]}-${b[1]}`} style={{ width: all }} onKeyDown={keys} onCopy={copy} onPaste={paste} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { mode.current = null; setFill(null); }}>
          <div className="sht-r" role="row"><div />{columns.map((c, i) => <div key={i} role="columnheader" data-in={i >= c0 && i <= c1 ? "" : undefined} data-n={value.some((r) => num(r[i] ?? "") !== null) ? "" : undefined} style={{ width: w[i] }}>{c.name}</div>)}</div>
          {value.map((r, i) => (
            <div key={i} className="sht-r" role="row">
              <div role="rowheader" data-in={i >= r0 && i <= r1 ? "" : undefined}>{i + 1}</div>
              {columns.map((_, j) => {
                const t = next.get(`${i},${j}`), v = t ?? r[j] ?? "";
                return <div key={t === undefined ? j : `${j}n${t}`} id={`sht-${i}-${j}`} role="gridcell" aria-selected={i >= r0 && i <= r1 && j >= c0 && j <= c1} data-next={t === undefined ? undefined : ""} data-n={num(v) !== null ? "" : undefined} style={{ width: w[j] }}
                  onPointerDown={(e) => { if (e.button) return; if (e.shiftKey) return setB([i, j]); pick(i, j); if (e.pointerType === "mouse") { mode.current = "sel"; area.current!.setPointerCapture(e.pointerId); } }} onDoubleClick={() => open(value[i]![j] ?? "")}>{v}</div>;
              })}
            </div>
          ))}
          <div className="sht-sel" style={rect(r0, c0, r1, c1)} />
          {f ? <div className="sht-fill" style={f} /> : null}
          {edit ? <input className="sht-ed" autoFocus aria-label={`${columns[a[1]]!.name}, row ${a[0] + 1}`} defaultValue={edit.text} style={rect(a[0], a[1], a[0], a[1])} onPointerDown={(e) => e.stopPropagation()} onBlur={(e) => finish(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); finish(e.currentTarget.value, 1); } if (e.key === "Tab") { e.preventDefault(); finish(e.currentTarget.value, 0, e.shiftKey ? -1 : 1); } if (e.key === "Escape") { done.current = true; setEdit(null); area.current?.focus({ preventScroll: true }); } }} />
            : <div className="sht-h" title="Pull to go on" style={{ left: Math.min(left[c1]! + w[c1]!, all - 8), top: Math.min(HEAD + (r1 + 1) * ROW, HEAD + rows * ROW - 8) }} onPointerDown={(e) => { if (e.button) return; e.stopPropagation(); e.preventDefault(); area.current!.focus({ preventScroll: true }); area.current!.setPointerCapture(e.pointerId); mode.current = "fill"; }} />}
        </div>
      </div>
      <div className="sht-foot" role="status">{nums.length > 1 ? <><span>Sum <b>{nice(sum)}</b></span><span>Average <b>{nice(sum / nums.length)}</b></span><span>Numbers <b>{nums.length}</b></span></> : <span>{cells.length > 1 ? `${cells.length} cells` : "Pull the small square to go on with a row"}</span>}</div>
    </div>
  );
}

"use client";

/*
  Seats: booking places that are together. Say with how many you are, move over the hall, and the nearest free seats
  next to each other rise to meet you. One click takes them all. Self-contained: React only.
*/

import { useRef, useState, type CSSProperties } from "react";

export type SeatsProps = {
  /** One text per row: a letter for the class of a seat, a space for an aisle. */
  rows: string[];
  /** Name, price and colour of every letter. */
  classes: Record<string, { name: string; price: number; color: string }>;
  /** Seats that are gone, such as "C7": the row letter and the number. */
  taken?: string[];
  defaultCount?: number;
  maxCount?: number;
  format?: (price: number) => string;
  onChange?: (seats: string[], total: number) => void;
  /** Word for the front of the hall. */
  front?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

type Seat = { id: string; r: number; c: number; kind: string; free: boolean };
const EASE = "cubic-bezier(.25,1.5,.4,1)";
const CSS = `
.sts{width:100%;font-variant-numeric:tabular-nums}
.sts-hall{position:relative;touch-action:pan-y;cursor:pointer;container-type:inline-size;user-select:none;outline:0}
.sts-seat{position:absolute;transition:transform .32s ${EASE},opacity .25s}
.sts-seat>span{position:absolute;inset:7% 9%;border-radius:30% 30% 22% 22%;transition:background-color .2s,box-shadow .2s}
.sts-hall:focus-visible{outline:2px solid currentColor;outline-offset:6px;border-radius:12px}
.sts-count{width:44px;height:44px;border:0;border-radius:22px;color:inherit;display:grid;place-items:center;cursor:pointer}
.sts-count:disabled{opacity:.4;cursor:default}
.sts-count:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@keyframes sts-no{25%{transform:translateX(-7px)}65%{transform:translateX(5px)}}
.sts-hall[data-no=true]{animation:sts-no .3s}
@media(prefers-reduced-motion:reduce){.sts *{transition:none!important;animation:none!important}}
`;

export function Seats({ rows, classes, taken = [], defaultCount = 2, maxCount = 8, format = (p) => `$${p}`, onChange, front = "Stage", ink = "#111113", paper = "#ffffff", className, style }: SeatsProps) {
  const hall = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(defaultCount);
  const [over, setOver] = useState<string[]>([]);
  const [mine, setMine] = useState<string[]>([]);
  const [spot, setSpot] = useState({ r: Math.floor(rows.length / 2), c: 0 });
  const [no, setNo] = useState(false);
  const cols = Math.max(...rows.map((r) => r.length));
  const gone = new Set(taken);
  const seats: Seat[] = rows.flatMap((row, r) => {
    let n = 0;
    return [...row].flatMap((kind, c) => {
      if (kind === " ") return [];
      const id = `${String.fromCharCode(65 + r)}${++n}`;
      return [{ id, r, c, kind, free: !gone.has(id) }];
    });
  });
  const byId = new Map(seats.map((s) => [s.id, s]));
  const total = (ids: string[]) => ids.reduce((a, id) => a + (classes[byId.get(id)!.kind]?.price ?? 0), 0);

  /* The group of free neighbours in this row that lies closest to a place. */
  const near = (r: number, c: number, n = count) => {
    const row = seats.filter((s) => s.r === r);
    let best: Seat[] = [];
    let far = Infinity;
    for (let i = 0; i + n <= row.length; i++) {
      const g = row.slice(i, i + n);
      if (!g.every((s, k) => s.free && s.c === g[0]!.c + k)) continue;
      const d = Math.abs(g[0]!.c + (n - 1) / 2 - c);
      if (d < far) [far, best] = [d, g];
    }
    return best.map((s) => s.id);
  };
  const point = (e: React.PointerEvent) => {
    const b = hall.current!.getBoundingClientRect();
    const c = ((e.clientX - b.left) / b.width) * cols - 0.5;
    const bend = arc(c) * (b.width / cols);
    const r = Math.max(0, Math.min(rows.length - 1, Math.floor((e.clientY - b.top - bend) / (b.width / cols) / 1.12)));
    return { r, c };
  };
  // Rows bend around the stage.
  const arc = (c: number) => (1 - ((c - (cols - 1) / 2) / (cols / 2)) ** 2) * 0.9;
  const take = (g: string[]) => {
    if (!g.length) return setNo(true);
    const same = g.join() === mine.join();
    const next = same ? [] : g;
    setMine(next);
    setOver([]);
    onChange?.(next, total(next));
  };
  const amount = (n: number) => {
    setCount(n);
    const s = mine.length ? byId.get(mine[0]!)! : null;
    // The party changes size around the seats it already has.
    const next = s ? near(s.r, s.c + (mine.length - 1) / 2, n) : [];
    setMine(next);
    if (s) onChange?.(next, total(next));
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const unit = 100 / cols;
  const names = (ids: string[]) => (ids.length > 1 ? `${ids[0]} to ${ids[ids.length - 1]}` : (ids[0] ?? ""));
  const icon = (d: string) => <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d={d} /></svg>;
  const seen = over.length ? over : mine;

  return (
    <div className={`sts ${className ?? ""}`} style={{ color: ink, ...style }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
        <span style={{ fontSize: 16 }}>Seats together</span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button type="button" className="sts-count" aria-label="One fewer" disabled={count <= 1} onClick={() => amount(count - 1)} style={{ background: soft(8) }}>{icon("M3 8h10")}</button>
          <strong aria-live="polite" style={{ minWidth: 38, textAlign: "center", fontSize: 20, fontWeight: 600 }}>{count}</strong>
          <button type="button" className="sts-count" aria-label="One more" disabled={count >= maxCount} onClick={() => amount(count + 1)} style={{ background: soft(8) }}>{icon("M3 8h10M8 3v10")}</button>
        </span>
      </div>
      <div style={{ textAlign: "center", fontSize: 14, color: soft(64) }}>
        <svg viewBox="0 0 400 22" width="78%" aria-hidden style={{ display: "block", margin: "0 auto 2px" }}><path d="M4 4Q200 32 396 4" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" /></svg>
        {front}
      </div>
      <div
        ref={hall}
        className="sts-hall"
        data-no={no}
        tabIndex={0}
        role="application"
        aria-label={`Seat plan. Arrow keys to look for ${count} seats together, Enter to take them`}
        onAnimationEnd={() => setNo(false)}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const p = point(e);
          const g = near(p.r, p.c);
          if (g.join() !== over.join()) setOver(g);
        }}
        onPointerLeave={() => setOver([])}
        onClick={(e) => {
          const p = point(e as unknown as React.PointerEvent);
          const hit = seats.find((s) => s.r === p.r && Math.abs(s.c - p.c) < 0.5);
          take(hit && mine.includes(hit.id) ? mine : near(p.r, p.c));
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            return take(over.length ? over : near(spot.r, spot.c));
          }
          const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
          if (!d) return;
          e.preventDefault();
          let [r, c] = [spot.r, spot.c];
          const from = near(r, c).join();
          // Go on until there is another group, or the edge of the hall.
          for (let k = 0; k < cols; k++) {
            r = Math.max(0, Math.min(rows.length - 1, r + d[0]!));
            c = Math.max(0, Math.min(cols - 1, c + d[1]!));
            const g = near(r, c).join();
            if (g && g !== from) break;
          }
          setSpot({ r, c });
          setOver(near(r, c));
        }}
        onBlur={() => setOver([])}
        style={{ height: 0, paddingBottom: `${(rows.length * 1.12 + 1.1) * unit}%`, marginTop: 14 }}
      >
        {seats.map((s) => {
          const up = over.indexOf(s.id);
          const got = mine.includes(s.id);
          const color = classes[s.kind]?.color ?? ink;
          return (
            <span
              key={s.id}
              aria-hidden
              className="sts-seat"
              style={{
                left: `${s.c * unit}%`,
                top: `${(s.r * 1.12 + arc(s.c)) * unit}cqw`,
                width: `${unit}%`,
                height: `${unit}cqw`,
                transform: up >= 0 ? "translateY(-16%) scale(1.16)" : got ? "scale(1.1)" : "none",
                transitionDelay: up > 0 ? `${up * 28}ms` : "0ms",
                opacity: mine.length && !got && up < 0 && s.free ? 0.5 : 1,
              }}
            >
              <span style={s.free ? { background: got ? ink : color, boxShadow: up >= 0 ? `0 0 0 2.5px ${ink}` : undefined } : { boxShadow: `inset 0 0 0 1.5px ${soft(17)}` }} />
              {got ? <svg viewBox="0 0 16 16" fill="none" stroke={paper} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: "20%", width: "60%", height: "60%" }}><path d="M3.500 8.500l3 3L12.500 5" /></svg> : null}
            </span>
          );
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", marginTop: 18, fontSize: 14, color: soft(70) }}>
        {Object.values(classes).map((k) => (
          <span key={k.name} style={{ display: "flex", alignItems: "center", gap: 7 }}><span aria-hidden style={{ width: 13, height: 13, borderRadius: 4, background: k.color }} />{k.name}, {format(k.price)}</span>
        ))}
        <span style={{ display: "flex", alignItems: "center", gap: 7 }}><span aria-hidden style={{ width: 13, height: 13, borderRadius: 4, boxSizing: "border-box", border: `1.5px solid ${soft(24)}` }} />Taken</span>
      </div>
      <div role="status" style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", minHeight: 34, marginTop: 18, paddingTop: 16, borderTop: `1px solid ${soft(12)}` }}>
        <span style={{ fontSize: 16 }}>{seen.length ? `Row ${seen[0]![0]}, ${names(seen)}` : "Choose your seats"}</span>
        <strong style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", opacity: seen.length ? 1 : 0 }}>{format(total(seen))}</strong>
      </div>
      <style href="aceternal-seats" precedence="default">{CSS}</style>
    </div>
  );
}

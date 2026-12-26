"use client";

/**
 * Nearby: give something to somebody close by. Drop it on a face, a ring fills up around it, and it has arrived.
 *
 * The idea comes from AirDrop. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from "react";

export type NearbyPerson = { id: string; name: string; note?: string; color: string; /** A picture. Without one it shows the first letter. */ face?: ReactNode };

export type NearbyProps = {
  people: NearbyPerson[];
  /** What you give away. */
  file: { name: string; note?: string; preview: ReactNode };
  /** Sends it. Call report with 0 to 1 while it runs, and return a promise. If that fails, it says so. */
  onSend: (id: string, report: (share: number) => void) => Promise<unknown>;
  height?: number;
  words?: { hint: string; sending: string; sent: string; failed: string };
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.nby{box-sizing:border-box;width:100%;color:var(--nby-i);background:var(--nby-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.nby *{box-sizing:border-box}
.nby p,.nby ul,.nby ol{margin:0;padding:0;list-style:none}
:where(.nby) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.nby :focus-visible{outline:3px solid var(--nby-i);outline-offset:2px}
.nby{position:relative;overflow:hidden;border-radius:26px;user-select:none;-webkit-user-select:none}
.nby>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.nby-w{animation:nby-w 4.500s linear infinite}@keyframes nby-w{from{r:40px;opacity:.55}to{r:var(--far);opacity:0}}
.nby-p{position:absolute;width:104px;margin-left:-52px;margin-top:-37px;border:0;padding:0;background:none;text-align:center;cursor:pointer;border-radius:20px;animation:nby-in .5s calc(var(--n)*70ms + .1s) cubic-bezier(.3,1.6,.4,1) backwards}@keyframes nby-in{from{transform:scale(0)}}
.nby-f{position:relative;display:block;width:74px;height:74px;margin:0 auto 7px;transition:transform .32s cubic-bezier(.3,1.7,.4,1)}.nby-p[data-over] .nby-f{transform:scale(1.28)}.nby-f>span{position:absolute;inset:6px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:var(--c);color:#fff;font-size:26px;font-weight:700}.nby-f>span>svg{width:100%;height:100%;display:block}
.nby-f>svg{position:absolute;inset:0;transform:rotate(-90deg)}.nby-f circle{fill:none;stroke-width:4;stroke-linecap:round}.nby-f circle+circle{transition:stroke-dashoffset .25s linear}
.nby-ok{position:absolute;right:-1px;bottom:0;width:28px;height:28px;border-radius:50%;background:var(--nby-a);color:#fff;border:3px solid var(--nby-p);display:grid;place-items:center;animation:nby-in .4s cubic-bezier(.3,1.8,.4,1)}
.nby-p b{display:block;font-weight:600;line-height:1.2}.nby-p small{display:block;font-size:15px;line-height:1.25;opacity:.78}.nby-p[data-s="sent"] small,.nby-p[data-s="sending"] small{color:color-mix(in srgb,var(--nby-a) 80%,var(--nby-i));opacity:1}.nby-p[data-s="failed"] small{color:color-mix(in srgb,#e5273a 75%,var(--nby-i));opacity:1}
.nby-c{position:absolute;left:50%;bottom:22px;width:min(330px,calc(100% - 32px));transform:translateX(-50%);z-index:3}
.nby-d{display:flex;align-items:center;gap:14px;padding:12px;border-radius:22px;background:var(--nby-i);color:var(--nby-p);cursor:grab;touch-action:none;transition:transform .42s cubic-bezier(.3,1.3,.4,1),opacity .2s;transform-origin:var(--ox,50%) var(--oy,50%)}.nby-d[data-drag]{transition:none;cursor:grabbing}.nby-d[data-new]{animation:nby-new .4s cubic-bezier(.3,1.3,.4,1)}@keyframes nby-new{from{transform:translateY(120px)}}
.nby-v{flex:none;width:58px;height:58px;border-radius:13px;overflow:hidden}.nby-v>*{display:block;width:100%;height:100%;object-fit:cover}.nby-t{min-width:0}.nby-t b{display:block;font-weight:650;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nby-t span{display:block;font-size:15px;opacity:.85}
.nby-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.nby,.nby *{transition:none!important;animation:none!important}}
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

type State = { s: "sending" | "sent" | "failed"; share: number };

export function Nearby({ people, file, onSend, height = 560, words = { hint: "Drop it on somebody, or press a face", sending: "On its way", sent: "Has it", failed: "Did not arrive" }, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: NearbyProps) {
  const root = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const [w] = useSize(root, [760, height]);
  const [state, setState] = useState<Record<string, State>>({});
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [gone, setGone] = useState<{ x: number; y: number } | null>(null);
  const [round, setRound] = useState(0);
  const hand = useRef<{ x: number; y: number; gx: number; gy: number; on: string | null } | null>(null);
  const alive = useRef(true), late = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearTimeout(late.current); }; }, []);
  // People stand on arcs around you. The first ones are the closest.
  const cx = w / 2, cy = height - 62, per = w < 520 ? 2 : 3, flat = w < 520 ? 0.92 : 0.72;
  const spots = people.map((_, i) => {
    let ring = 0, k = i, n = per;
    while (k >= n) { k -= n; ring++; n = per + ring; }
    const before = i - k, here = Math.min(n, people.length - before), rings = (() => { let r = 0, left = people.length, m = per; while (left > 0) { left -= m; m++; r++; } return r; })();
    const ry = 185 + (rings > 1 ? (ring * (height - 62 - 185 - 58)) / (rings - 1) : 90), rx = Math.min((w / 2 - 56) / (here > 1 ? Math.cos(((180 - 124) / 2) * Math.PI / 180) : 1), ry * 1.25);
    const a = here > 1 ? 28 + (124 * k) / (here - 1) : 90;
    return { x: Math.round(cx - Math.cos((a * Math.PI) / 180) * rx), y: Math.round(cy - ry * (flat + (1 - flat) * Math.sin((a * Math.PI) / 180))) };
  });
  const send = async (id: string) => {
    if (state[id]?.s === "sending") return;
    const put = (s: State) => { if (alive.current) setState((all) => ({ ...all, [id]: s })); };
    put({ s: "sending", share: 0 });
    try { await onSend(id, (share) => put({ s: "sending", share: Math.max(0, Math.min(1, share)) })); put({ s: "sent", share: 1 }); } catch { put({ s: "failed", share: 0 }); }
  };
  /** The card shrinks into the face, and a new one comes up. */
  const give = (id: string) => {
    if (gone || state[id]?.s === "sending") { setDrag(null); return; }
    const i = people.findIndex((p) => p.id === id), r = root.current!.getBoundingClientRect(), c = card.current!.parentElement!.getBoundingClientRect(), o = hand.current;
    const ox = o ? o.gx : c.width / 2, oy = o ? o.gy : c.height / 2;
    setGone({ x: spots[i]!.x - (c.left - r.left + ox), y: spots[i]!.y - (c.top - r.top + oy) });
    setDrag(null); setOver(null);
    send(id);
    clearTimeout(late.current);
    late.current = setTimeout(() => { setGone(null); setRound((n) => n + 1); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 440);
  };
  const [grip, setGrip] = useState<[number, number] | null>(null);
  const down = (e: PointerEvent<HTMLElement>) => { if (e.button || gone) return; e.currentTarget.setPointerCapture(e.pointerId); const c = e.currentTarget.getBoundingClientRect(); hand.current = { x: e.clientX, y: e.clientY, gx: e.clientX - c.left, gy: e.clientY - c.top, on: null }; setGrip([e.clientX - c.left, e.clientY - c.top]); setDrag({ x: 0, y: 0 }); };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    const r = root.current!.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best: string | null = null, near = 64;
    people.forEach((p, i) => { const d = Math.hypot(spots[i]!.x - x, spots[i]!.y - y); if (d < near && state[p.id]?.s !== "sending") { near = d; best = p.id; } });
    h.on = best;
    setOver(best);
    setDrag({ x: e.clientX - h.x, y: e.clientY - h.y });
  };
  const up = () => { const h = hand.current; if (!h) return; if (h.on) give(h.on); hand.current = null; setDrag(null); setOver(null); };
  const small = drag ? Math.max(0.42, 1 - Math.hypot(drag.x, drag.y) / 420) * (over ? 0.8 : 1) : 1;
  const busy = people.filter((p) => state[p.id]);
  const far = Math.round(Math.max(height, w * 0.7));
  return (
    <div ref={root} className={`nby${className ? ` ${className}` : ""}`} style={{ height, "--nby-i": ink, "--nby-p": paper, "--nby-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-nearby" precedence="default">{CSS}</style>
      <svg aria-hidden style={{ "--far": `${far}px` } as CSSProperties}>
        {[0.32, 0.58, 0.86].map((r) => <circle key={r} cx={cx} cy={cy} r={far * r} fill="none" stroke={ink} strokeOpacity=".1" strokeWidth="1.500" />)}
        {[0, 1.5, 3].map((d) => <circle key={d} className="nby-w" cx={cx} cy={cy} r="0" fill="none" stroke={accent} strokeWidth="2.500" style={{ animationDelay: `${-d}s` }} />)}
      </svg>
      {people.map((p, i) => {
        const s = state[p.id];
        return <button key={p.id} type="button" className="nby-p" data-over={over === p.id ? "" : undefined} data-s={s?.s} aria-label={`${s?.s === "failed" ? "Try again with" : "Give it to"} ${p.name}`} disabled={s?.s === "sending"} style={{ left: spots[i]!.x, top: spots[i]!.y, "--c": p.color, "--n": i } as CSSProperties} onClick={() => { hand.current = null; setGrip(null); give(p.id); }}>
          <span className="nby-f"><svg viewBox="0 0 74 74" aria-hidden><circle cx="37" cy="37" r="34" stroke={s ? ink : "none"} strokeOpacity=".14" />{s && s.s !== "failed" ? <circle cx="37" cy="37" r="34" stroke={accent} pathLength={1} strokeDasharray="1 1" strokeDashoffset={(1 - s.share).toFixed(3)} strokeOpacity={s.share > 0.005 ? 1 : 0} /> : null}</svg><span>{p.face ?? p.name[0]}</span>{s?.s === "sent" ? <i className="nby-ok"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12.500l5.500 5.500L20 6.500" /></svg></i> : null}</span>
          <b>{p.name}</b><small>{s ? words[s.s] : p.note}</small>
        </button>;
      })}
      <div className="nby-c">
        <div key={round} ref={card} className="nby-d" data-drag={drag ? "" : undefined} data-new={round ? "" : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { hand.current = null; setDrag(null); setOver(null); }}
          style={{ "--ox": grip ? `${grip[0]}px` : "50%", "--oy": grip ? `${grip[1]}px` : "50%", transform: gone ? `translate(${gone.x}px,${gone.y}px) scale(.1)` : drag ? `translate(${drag.x}px,${drag.y}px) scale(${small.toFixed(3)})` : "none", opacity: gone ? 0 : 1, transitionDelay: gone ? "0s,.2s" : undefined } as CSSProperties}>
          <div className="nby-v">{file.preview}</div><div className="nby-t"><b>{file.name}</b><span>{file.note ?? words.hint}</span></div>
        </div>
      </div>
      <span className="nby-sr" role="status">{busy.map((p) => `${p.name}: ${words[state[p.id]!.s]}`).join(". ")}</span>
    </div>
  );
}

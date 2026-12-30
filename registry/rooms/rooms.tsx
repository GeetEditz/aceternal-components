"use client";

/*
  Rooms: music all over the house. Drop one room on another and they flow together and play the same thing; pull one out
  to let it go. A group has one volume that keeps the rooms in balance, and one for each room.

  The idea comes from grouping speakers in Sonos. This is an independent version, with no code of theirs.
  Self-contained: React only.
*/

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type Room = { id: string; name: string; /** From 0 to 100. */ volume: number };
export type RoomGroup = { id: string; rooms: string[]; /** Behind the group. */ color: string; /** On that colour. */ ink?: string; title: string; by?: string; playing: boolean };

export type RoomsProps = {
  rooms: Room[];
  /** Who plays together. Every room is in one group. */
  groups: RoomGroup[];
  onRoomsChange: (rooms: Room[]) => void;
  onGroupsChange: (groups: RoomGroup[]) => void;
  /** Makes the group for a room that has been pulled out on its own. */
  alone?: (room: Room) => Omit<RoomGroup, "id" | "rooms">;
  /** Drawn before a room's name. */
  icon?: (room: Room) => ReactNode;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rms{position:relative;width:100%;font-family:inherit;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;isolation:isolate}
.rms button{all:unset;box-sizing:border-box;cursor:pointer}
.rms-b{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.rms-h{position:absolute;left:0;right:0;top:0;height:92px;padding:0 20px;display:flex;align-items:center;gap:14px;will-change:transform}
.rms-h>div{flex:1;min-width:0}
.rms-t{font-size:22px;font-weight:760;letter-spacing:-.035em;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rms-u{font-size:15px;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.rms .rms-p{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,currentColor 16%,transparent);flex:none;transition:transform .3s cubic-bezier(.3,1.5,.5,1)}
.rms-p:active{transform:scale(.9)}
.rms-p svg{width:24px;height:24px;fill:currentColor}
.rms-r{position:absolute;left:0;right:0;top:0;height:64px;will-change:transform;display:flex;align-items:center;padding:0 12px 0 10px;touch-action:none;cursor:grab;outline:none}
.rms-r[data-held]{cursor:grabbing;z-index:5}
.rms-i{position:relative;flex:1;height:52px;border-radius:18px;overflow:hidden;background:color-mix(in srgb,currentColor 13%,transparent)}
.rms-f{position:absolute;inset:0;background:currentColor;transform-origin:0 50%;opacity:.2;border-radius:inherit}
.rms-n{position:absolute;inset:0;display:flex;align-items:center;gap:10px;padding:0 16px;font-size:17px;font-weight:650;letter-spacing:-.015em}
.rms-n em{font-style:normal;margin-left:auto;font-variant-numeric:tabular-nums;font-weight:600}
.rms .rms-g{width:44px;height:52px;display:grid;place-items:center;flex:none;cursor:grab;touch-action:none}
.rms-g svg{width:20px;height:20px;fill:currentColor;opacity:.75}
.rms-v{touch-action:none;cursor:ew-resize}
.rms :focus-visible{outline:3px solid #fff;outline-offset:-3px;border-radius:18px}
.rms-m{position:absolute;left:0;right:0;top:0;height:46px;padding:0 20px;display:flex;align-items:center;gap:14px;will-change:transform}
.rms-m div{position:relative;flex:1;height:34px;touch-action:none;cursor:ew-resize;border-radius:17px}
.rms-m div::before{content:"";position:absolute;inset:13px 0;border-radius:4px;background:color-mix(in srgb,currentColor 26%,transparent)}
.rms-m i{position:absolute;left:0;top:13px;bottom:13px;border-radius:4px;background:currentColor}
.rms-m i::after{content:"";position:absolute;right:-11px;top:-7px;width:22px;height:22px;border-radius:50%;background:currentColor;box-shadow:0 1px 4px rgb(0 0 0/.25)}
.rms-m svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.rms-a{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
`;

const HEAD = 92, ROW = 60, MASTER = 50, FOOT = 14, GAP = 16, RAD = 30;
type S = { x: number; v: number; to: number };
const spring = (x: number): S => ({ x, v: 0, to: x });

const ALONE = (): Omit<RoomGroup, "id" | "rooms"> => ({ color: "#2a2c31", ink: "#fff", title: "Nothing playing", playing: false });

export function Rooms({ rooms, groups, onRoomsChange, onGroupsChange, alone = ALONE, icon, className, style }: RoomsProps) {
  const root = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [aim, setAim] = useState<string | null>(null); // group under the hand, or "new"
  const [said, setSaid] = useState("");
  const pos = useRef(new Map<string, S>());
  const raf = useRef(0);
  const drag = useRef<{ room: string; id: number; y0: number; dy: number } | null>(null);
  const seq = useRef(0);
  const [wide, setWide] = useState(0);

  // Where everything goes. The held room keeps its place until it is let go.
  const tall = (n: number) => HEAD + n * ROW + (n > 1 ? MASTER : 0) + FOOT;
  const plan: Record<string, number> = {};
  let y = 0;
  for (const g of groups) {
    plan[`t:${g.id}`] = y;
    const n = g.rooms.length;
    g.rooms.forEach((r, i) => { plan[`r:${r}`] = y + HEAD + (n > 1 ? MASTER : 0) + i * ROW - 2; });
    plan[`b:${g.id}`] = y + tall(n);
    y += tall(n) + GAP;
  }
  const height = y - GAP;
  const latest = useRef({ plan, groups, height });
  useLayoutEffect(() => { latest.current = { plan, groups, height }; });

  const paint = useCallback(() => {
    const el = root.current, p = pos.current;
    if (!el) return;
    const at = (k: string) => p.get(k)?.x ?? latest.current.plan[k] ?? 0;
    const W = el.clientWidth;
    for (const g of latest.current.groups) {
      const t = at(`t:${g.id}`), b = Math.max(t + 60, at(`b:${g.id}`));
      const shape = el.querySelector(`[data-shape="${g.id}"]`);
      const h = drag.current && el.dataset.aim === g.id && !g.rooms.includes(drag.current.room) ? at(`r:${drag.current.room}`) : null;
      // A group reaches out for a room that comes near.
      const up = h === null ? 0 : h + 26 < (t + b) / 2 ? Math.max(0, Math.min(26, t - h + 20)) : 0, dn = h === null ? 0 : h + 26 >= (t + b) / 2 ? Math.max(0, Math.min(26, h + 72 - b)) : 0;
      const r = RAD, m = W / 2;
      shape?.setAttribute("d", `M${r} ${t}C${m * 0.6} ${t} ${m * 0.66} ${t - up * 1.3} ${m} ${t - up * 1.3}S${W - m * 0.6} ${t} ${W - r} ${t}Q${W} ${t} ${W} ${t + r}V${b - r}Q${W} ${b} ${W - r} ${b}C${W - m * 0.6} ${b} ${W - m * 0.66} ${b + dn * 1.3} ${m} ${b + dn * 1.3}S${m * 0.6} ${b} ${r} ${b}Q0 ${b} 0 ${b - r}V${t + r}Q0 ${t} ${r} ${t}Z`);
      const head = el.querySelector<HTMLElement>(`[data-head="${g.id}"]`), mas = el.querySelector<HTMLElement>(`[data-master="${g.id}"]`);
      if (head) head.style.transform = `translateY(${t}px)`;
      if (mas) mas.style.transform = `translateY(${t + HEAD - 4}px)`;
    }
    el.querySelectorAll<HTMLElement>("[data-room]").forEach((n) => { const on = drag.current?.room === n.dataset.room; n.style.transform = `translateY(${at(`r:${n.dataset.room}`)}px)${on ? " scale(1.03)" : ""}`; });
  }, []);

  const run = useCallback(() => {
    if (raf.current) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000) / 5;
      last = now;
      raf.current = 0;
      let busy = !!drag.current;
      pos.current.forEach((s, k) => {
        const mine = drag.current && k === `r:${drag.current.room}`;
        // The bottom edge is softer than the top, so a card swells as it takes a room in.
        const [K, C] = mine ? [1400, 70] : k[0] === "b" ? [230, 20] : k[0] === "r" ? [320, 27] : [260, 26];
        for (let i = 0; i < 5; i++) { s.v += (K * (s.to - s.x) - C * s.v) * dt; s.x += s.v * dt; }
        if (still || Math.abs(s.to - s.x) + Math.abs(s.v) * 0.05 < 0.05) { s.x = s.to; s.v = 0; } else busy = true;
      });
      paint();
      if (busy) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [paint]);

  const sign = JSON.stringify(plan);
  useLayoutEffect(() => {
    const p = pos.current, now: Record<string, number> = JSON.parse(sign);
    for (const [k, v] of Object.entries(now)) {
      const s = p.get(k);
      if (!s) {
        // A new card grows out of the room it was made for.
        const id = k.slice(2), g = latest.current.groups.find((x) => x.id === id), r = g && p.get(`r:${g.rooms[0]}`);
        p.set(k, r && k[0] !== "r" ? { x: k[0] === "t" ? r.x : r.x + 60, v: 0, to: v } : spring(v));
      } else if (!drag.current || k !== `r:${drag.current.room}`) s.to = v;
    }
    for (const k of p.keys()) if (!(k in now)) p.delete(k);
    paint();
    run();
  }, [sign, paint, run]);
  useEffect(() => { const ro = new ResizeObserver(() => { setWide(root.current?.clientWidth ?? 0); paint(); }); ro.observe(root.current!); return () => { ro.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0; }; }, [paint]);

  const name = (id: string) => rooms.find((r) => r.id === id)!.name;
  const join = (room: string, to: string) => {
    const g = groups.find((x) => x.id === to)!;
    onGroupsChange(groups.map((x) => (x.id === to ? { ...x, rooms: [...x.rooms, room] } : { ...x, rooms: x.rooms.filter((r) => r !== room) })).filter((x) => x.rooms.length));
    setSaid(`${name(room)} now plays with ${g.rooms.map(name).join(" and ")}`);
  };
  const leave = (room: string, after: boolean) => {
    const i = groups.findIndex((g) => g.rooms.includes(room));
    if (groups[i]!.rooms.length < 2) return;
    const own: RoomGroup = { ...alone(rooms.find((r) => r.id === room)!), id: `alone-${room}-${++seq.current}`, rooms: [room] };
    const rest = groups.map((g) => ({ ...g, rooms: g.rooms.filter((r) => r !== room) }));
    rest.splice(after ? i + 1 : i, 0, own);
    onGroupsChange(rest);
    setSaid(`${name(room)} plays on its own`);
  };

  const target = (room: string, mid: number): string | null => {
    for (const g of groups) {
      const t = plan[`t:${g.id}`]!, b = plan[`b:${g.id}`]!, mine = g.rooms.includes(room);
      if (mid > t - 6 && mid < b + 6) return mine ? null : g.id;
    }
    return groups.find((g) => g.rooms.includes(room))!.rooms.length > 1 ? "new" : null;
  };
  const grab = (e: PointerEvent, room: string) => {
    if (e.button) return;
    e.preventDefault(); e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const s = pos.current.get(`r:${room}`)!;
    drag.current = { room, id: e.pointerId, y0: e.clientY, dy: s.x };
    setHeld(room);
    run();
  };
  const pull = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const to = d.dy + e.clientY - d.y0;
    pos.current.get(`r:${d.room}`)!.to = Math.max(-30, Math.min(height - 30, to));
    // Beyond its own card by half a row counts as out.
    setAim(target(d.room, to + 30));
    run();
  };
  const let_go = () => {
    const d = drag.current;
    if (!d) return;
    const y1 = pos.current.get(`r:${d.room}`)!.to, a = target(d.room, y1 + 30);
    drag.current = null;
    setHeld(null); setAim(null);
    if (a === "new") { const g = groups.find((x) => x.rooms.includes(d.room))!; leave(d.room, y1 > plan[`t:${g.id}`]!); } else if (a) join(d.room, a);
    pos.current.get(`r:${d.room}`)!.to = plan[`r:${d.room}`]!;
    run();
  };

  const slide = useRef<{ x: number; w: number; from: Record<string, number>; ids: string[]; top: number } | null>(null);
  const setAll = (m: Record<string, number>) => onRoomsChange(rooms.map((r) => (r.id in m ? { ...r, volume: Math.round(Math.max(0, Math.min(100, m[r.id]!))) } : r)));
  /** One volume for many rooms: they keep their balance, and the loudest is the number shown. */
  const scale = (ids: string[], from: Record<string, number>, to: number) => { const top = Math.max(...ids.map((i) => from[i]!)); return Object.fromEntries(ids.map((i) => [i, top ? (from[i]! / top) * to : to])); };
  const press = (e: PointerEvent, ids: string[]) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const from = Object.fromEntries(ids.map((i) => [i, rooms.find((r) => r.id === i)!.volume]));
    slide.current = { x: e.clientX, w: e.currentTarget.getBoundingClientRect().width, from, ids, top: Math.max(...Object.values(from)) };
  };
  const turn = (e: PointerEvent) => { const s = slide.current; if (s) setAll(scale(s.ids, s.from, Math.max(0, Math.min(100, s.top + ((e.clientX - s.x) / s.w) * 100)))); };
  const stop = () => { slide.current = null; };
  const vol = (e: KeyboardEvent, ids: string[]) => {
    const d = ({ ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const from = Object.fromEntries(ids.map((i) => [i, rooms.find((r) => r.id === i)!.volume])), top = Math.max(...Object.values(from));
    setAll(scale(ids, from, Math.max(1, Math.min(100, top + d))));
  };
  const shift = (e: KeyboardEvent, room: string) => {
    const i = groups.findIndex((g) => g.rooms.includes(room));
    if (e.key === "Escape") { leave(room, true); return; }
    const to = e.key === "ArrowUp" ? groups[i - 1] : e.key === "ArrowDown" ? groups[i + 1] : null;
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    if (groups[i]!.rooms.length > 1) leave(room, e.key === "ArrowDown"); else if (to) join(room, to.id);
  };

  const groupOf = (r: string) => groups.find((g) => g.rooms.includes(r))!;
  return (
    <div ref={root} className={`rms${className ? ` ${className}` : ""}`} data-aim={aim ?? undefined} style={{ height, transition: "height .5s cubic-bezier(.2,.9,.3,1)", ...style }}>
      <style href="aceternal-rooms" precedence="medium">{CSS}</style>
      <svg className="rms-b" aria-hidden width={wide || undefined}>{groups.map((g) => <path key={g.id} data-shape={g.id} fill={g.color} style={{ transition: "fill .4s" }} />)}</svg>
      {groups.map((g) => {
        const top = Math.max(...g.rooms.map((r) => rooms.find((x) => x.id === r)!.volume));
        return (
          <div key={g.id} style={{ color: g.ink ?? "#fff" }}>
            <div className="rms-h" data-head={g.id}>
              <div><div className="rms-t">{g.title}</div><div className="rms-u">{g.by ? `${g.by}, in ${g.rooms.map(name).join(" + ")}` : g.rooms.map(name).join(" + ")}</div></div>
              <button type="button" className="rms-p" aria-label={`${g.playing ? "Pause" : "Play"} in ${g.rooms.map(name).join(" and ")}`} onClick={() => onGroupsChange(groups.map((x) => (x.id === g.id ? { ...x, playing: !x.playing } : x)))}><svg aria-hidden viewBox="0 0 24 24">{g.playing ? <path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" /> : <path d="M8 5v14l11-7z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />}</svg></button>
            </div>
            {g.rooms.length > 1 && (
              <div className="rms-m" data-master={g.id}>
                <svg aria-hidden viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" /></svg>
                <div role="slider" tabIndex={0} aria-label={`Volume of ${g.rooms.map(name).join(" and ")}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={top} onPointerDown={(e) => press(e, g.rooms)} onPointerMove={turn} onPointerUp={stop} onPointerCancel={stop} onKeyDown={(e) => vol(e, g.rooms)}><i style={{ width: `calc(11px + (100% - 22px) * ${top / 100})` }} /></div>
              </div>
            )}
          </div>
        );
      })}
      {rooms.map((r) => {
        const g = groupOf(r.id), to = held === r.id && aim && aim !== "new" ? groups.find((x) => x.id === aim)! : g, free = held === r.id && aim === "new";
        return (
          <div key={r.id} className="rms-r" data-room={r.id} data-held={held === r.id || undefined} style={{ color: free ? "#fff" : (to.ink ?? "#fff"), transition: "color .3s" }}>
            <button type="button" className="rms-g" aria-label={`Move ${r.name}. Up and Down join it with the next room or pull it out.`} onPointerDown={(e) => grab(e, r.id)} onPointerMove={pull} onPointerUp={let_go} onPointerCancel={let_go} onKeyDown={(e) => shift(e, r.id)}><svg aria-hidden viewBox="0 0 20 20">{[5, 10, 15].flatMap((yy) => [7, 13].map((x) => <circle key={`${x}${yy}`} cx={x} cy={yy} r={1.7} />))}</svg></button>
            <div className="rms-i rms-v" role="slider" tabIndex={0} aria-label={`Volume in ${r.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={r.volume} onPointerDown={(e) => press(e, [r.id])} onPointerMove={turn} onPointerUp={stop} onPointerCancel={stop} onKeyDown={(e) => vol(e, [r.id])} style={held === r.id ? { background: free ? "#3a3d44" : to.color, boxShadow: "0 14px 30px -10px rgb(0 0 0/.55),inset 0 0 0 100px rgb(255 255 255/.12)" } : undefined}>
              <div className="rms-f" style={{ transform: `scaleX(${r.volume / 100})`, borderRadius: 0 }} />
              <div className="rms-n">{icon?.(r)}{r.name}<em>{r.volume}</em></div>
            </div>
          </div>
        );
      })}
      <div className="rms-a" aria-live="polite">{said}</div>
    </div>
  );
}

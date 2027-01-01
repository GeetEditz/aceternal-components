"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
  Reach: a map of everything your agents may touch. Who let them in, which agent, which app, and what it can do there.
  Choose one line and it runs across the map, as wide as what is allowed and dark where it is used. Turn off the rest
  and it gets thin. React only.
*/

export type ReachNode = { id: string; name: string; /** About 15 px. */ icon: ReactNode; /** For the last column: how much it matters, 1 if left out. */ weight?: number };
export type ReachItem = { id: string; name: string; /** Days since it was last used. Leave it out for never. */ used?: number };
export type ReachGrant = { id: string; by: string; agent: string; app: string; can: string; items: ReachItem[] };

export type ReachProps = {
  people: ReachNode[];
  agents: ReachNode[];
  apps: ReachNode[];
  abilities: ReachNode[];
  grants: ReachGrant[];
  title?: string;
  /** Used within so many days counts as used. */
  periods?: number[];
  defaultPeriod?: number;
  /** The line chosen at the start. The most worrying one if left out. */
  defaultGrant?: string;
  /** Items that are turned off at the start. */
  defaultOff?: string[];
  /** Gives the ids of all items that are off. */
  onChange?: (off: string[]) => void;
  heads?: [string, string, string, string];
  /** From left to right. */
  colors?: [string, string, string, string];
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 41 }, (_, i) => (i === 40 ? 1 : +(1 - Math.exp(-i * 0.2) * (Math.cos(i * 0.1) + 1.9 * Math.sin(i * 0.1))).toFixed(4))).join()})`;
const CSS = `
.rch{--bg:#fff;--ink:#1b1b1d;--mid:#515155;--soft:#88888d;--band:#e4e4e5;--gone:#f4f4f4;--flow:#f0f0f0;--on:#e7e7e7;--hover:#f4f4f4;--edge:#00000014;--chip:#fff;container-type:inline-size;width:100%;color:var(--ink);font-size:13px;line-height:18px;letter-spacing:-.008em}
.rch[data-dark]{--bg:#161617;--ink:#f3f3f4;--mid:#b9b9bd;--soft:#85858b;--band:#343436;--gone:#202022;--flow:#232325;--on:#2b2b2d;--hover:#212123;--edge:#ffffff1c;--chip:#242426}
.rch *{box-sizing:border-box}
.rch button{font:inherit;letter-spacing:inherit;color:inherit;border:0;margin:0;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent}
.rch button:focus-visible{box-shadow:0 0 0 2px var(--bg),0 0 0 4px #2f6bff}
.rch svg{display:block}
.rch-b{display:grid;grid-template:"head head head" auto "list map one" 462px/184px minmax(0,1fr) 196px;column-gap:8px;padding:14px 8px 13px;border-radius:22px;background:var(--bg);box-shadow:0 0 0 1px color-mix(in oklab,var(--edge) 50%,#0000),0 20px 44px -24px #0000002e}
.rch-h{grid-area:head;display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 16px;padding:0 4px 18px 8px}
.rch-h h3{display:flex;flex-wrap:wrap;align-items:center;gap:4px 9px;margin:0;font-size:15.500px;line-height:20px;font-weight:640;letter-spacing:-.022em}
.rch-h p{display:flex;gap:14px;margin:6px 0 0;color:var(--mid)}
.rch b{font-weight:580;color:var(--ink);font-variant-numeric:tabular-nums}
.rch-n{padding:0 6px;border-radius:6px;font-size:12px;line-height:18px;font-weight:560;letter-spacing:-.008em;color:#98410b;background:#fff0df;box-shadow:inset 0 0 0 1px #f8cfa6;transition:color .3s,background-color .3s,box-shadow .3s}
.rch-n b{font-weight:inherit;color:inherit}
.rch-n[data-clean]{color:#157039;background:#dff7e6;box-shadow:inset 0 0 0 1px #b3e6c3}
.rch[data-dark] .rch-n{color:#ffb877;background:#3a2413;box-shadow:inset 0 0 0 1px #5c3a1e}
.rch[data-dark] .rch-n[data-clean]{color:#7bdc9b;background:#14301f;box-shadow:inset 0 0 0 1px #24513a}
.rch-p{position:relative;display:flex;align-self:flex-start;height:28px;padding:2px;border-radius:9px;background:var(--on)}
.rch-p button{position:relative;width:62px;padding:0;border-radius:7px;background:none;font-size:12.500px;font-weight:480;color:var(--mid);transition:color .2s}
.rch-p button[aria-checked=true]{color:var(--ink);font-weight:540}
.rch-p i{position:absolute;left:2px;top:2px;width:62px;height:24px;border-radius:7px;background:var(--chip);box-shadow:0 1px 2px #0000001f,0 0 0 .5px var(--edge);transform:translateX(calc(var(--i)*62px));transition:transform .4s ${SPRING}}
.rch-l{grid-area:list;display:flex;flex-direction:column;min-width:0}
.rch-t{display:flex;justify-content:space-between;padding:0 8px;font-size:12px;line-height:16px;color:var(--soft)}
.rch-l ul,.rch-o ul{list-style:none;margin:0;padding:0}
.rch-l ul{margin-top:6px}
.rch-l li button{display:flex;align-items:center;gap:4px;width:100%;height:32px;padding:0 8px;border-radius:9px;background:none;color:var(--mid);text-align:left;transition:background-color .15s,color .15s}
.rch-l li button:hover{background:var(--hover)}
.rch-l li button[aria-pressed=true]{background:var(--on);color:var(--ink)}
.rch-l li svg,.rch-l li img{flex:none;width:13.500px;height:13.500px}
.rch-l li button>span{flex:1;margin-left:4px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.rch-l li em{position:relative;min-width:16px;font-style:normal;text-align:right;font-variant-numeric:tabular-nums}
.rch-l li .rch-k{width:14px;height:14px;fill:none;stroke:#1f9d4d;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;animation:rch-draw .35s both}
@keyframes rch-draw{0%{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.rch-x{display:block;width:100%;height:32px;margin-top:auto;padding:0;border-radius:9px;background:var(--chip);font-size:12.500px;font-weight:540;box-shadow:0 0 0 1px var(--edge),0 1px 2px #0000000d;transition:background-color .3s,color .3s,box-shadow .3s,scale .2s}
.rch-l .rch-x{margin-top:auto}
.rch-x:hover{background:var(--hover)}
.rch-x:active{scale:.98}
.rch-x:disabled{cursor:default;color:var(--soft);background:none;scale:none}
.rch-x[data-go]{background:#161617;color:#fff;box-shadow:0 0 0 1px #161617,0 1px 2px #0002}
.rch-x[data-go]:hover{background:#2c2c2e}
.rch[data-dark] .rch-x[data-go]{background:#f3f3f4;color:#161617;box-shadow:none}
.rch-x span{display:inline-block;animation:rch-in .28s both}
@keyframes rch-in{0%{opacity:0;filter:blur(3px)}}
.rch-m{grid-area:map;position:relative;min-width:0;height:462px}
.rch-m>svg{position:absolute;inset:0;overflow:visible}
.rch-m>svg [data-n]{cursor:pointer}
.rch-c{position:absolute;top:0;font-size:12px;line-height:16px;color:var(--soft);white-space:nowrap;transform:translateX(-50%)}
.rch-g{position:absolute;left:0;top:0;height:25px;padding:0 8px 0 6px;border-radius:7px;background:none;display:flex;align-items:center;gap:6px;font-size:12.500px;white-space:nowrap;color:var(--mid);transform:translate(var(--x),calc(var(--y) - 50%));transition:color .2s,transform .3s ${SPRING}}
.rch-g:before{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--chip);box-shadow:0 0 0 1px var(--edge),0 2px 5px -1px #0000001a;opacity:0;scale:.9;transition:opacity .2s,scale .35s ${SPRING}}
.rch-g i,.rch-g span{position:relative;font-style:normal;transition:transform .4s ${SPRING}}
.rch-g i svg,.rch-g i img{width:15px;height:15px}
.rch-g:not([aria-pressed=true]) i{transform:translate(var(--dx),var(--dy))}
.rch-g:not([aria-pressed=true]) span{transform:translateX(-25px)}
.rch-g:hover{color:var(--ink)}
.rch-g[aria-pressed=true]{color:var(--ink);font-weight:540;z-index:1}
.rch-g[aria-pressed=true]:before{opacity:1;scale:1}
.rch-o{grid-area:one;display:flex;flex-direction:column;min-width:0;padding:0 4px 0 8px}
.rch-o h4{margin:0;font-size:13.500px;line-height:18px;font-weight:600;letter-spacing:-.016em}
.rch-o>p{margin:4px 0 0;color:var(--mid)}
.rch-o dl{display:grid;grid-template-columns:1fr 1fr;margin:11px 0 16px}
.rch-o dl div{display:flex;flex-direction:column-reverse}
.rch-o dt{font-size:12px;line-height:16px;color:var(--mid)}
.rch-o dd{margin:0;font-size:27px;line-height:34px;font-weight:540;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.rch-o .rch-t{padding:0}
.rch-s{flex:1;min-height:0;margin:4px -6px 0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;-webkit-mask:linear-gradient(#000 calc(100% - 30px),#0000 calc(100% - 4px));mask:linear-gradient(#000 calc(100% - 30px),#0000 calc(100% - 4px))}
.rch-s::-webkit-scrollbar{display:none}
.rch-s ul{padding-bottom:22px}
.rch-s button{display:flex;justify-content:space-between;gap:10px;width:100%;height:26px;padding:0 6px;align-items:center;border-radius:7px;background:none;text-align:left;animation:rch-in .3s both;animation-delay:var(--d)}
.rch-s button:hover{background:var(--hover)}
.rch-s button:focus-visible{box-shadow:inset 0 0 0 2px #2f6bff}
.rch-s button>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:linear-gradient(var(--mid),var(--mid)) 0 54%/0 1px no-repeat;transition:background-size .3s var(--d),color .3s var(--d)}
.rch-s button[aria-checked=false]>span:first-child{color:var(--soft);background-size:100% 1px}
.rch-s button>span+span{flex:none;font-size:12px;color:var(--soft);font-variant-numeric:tabular-nums}
.rch-s button[data-used]>span+span{color:var(--ink)}
.rch-o .rch-x{margin-top:8px}
.rch-f{position:relative;display:inline-block}
.rch-f>span{display:inline-block;animation:rch-up .42s ${SPRING} both}
.rch-f>span+span{position:absolute;right:0;top:0;animation:rch-off .22s both}
@keyframes rch-up{0%{opacity:0;transform:translateY(64%)}}
@keyframes rch-off{to{opacity:0;transform:translateY(-64%)}}
@container (max-width:819px){
.rch-b{grid-template:"head head" auto "map map" 452px "list one" 462px/1fr 1fr;gap:0 20px}
.rch-l,.rch-o{padding-top:14px}
}
@container (max-width:519px){
.rch-b{grid-template:"head" auto "map" 452px "list" auto "one" 440px/minmax(0,1fr);padding:16px 10px}
.rch-h{padding:0 6px 16px}
.rch-l .rch-x{margin-top:10px}
.rch-o{padding:26px 6px 0}
.rch-g{height:23px;padding:0 6px 0 5px;font-size:11.500px;gap:4px}.rch-g i svg,.rch-g i img{width:13px;height:13px}
.rch-g:not([aria-pressed=true]) span{transform:translateX(-19px)}
}
@media (prefers-reduced-motion:reduce){.rch *,.rch *:before{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}.rch-f>span+span{display:none!important}}
`;

/** A digit that turns over into the next one. */
function Digit({ children }: { children: string }) {
  const [s, set] = useState({ now: children, was: "", n: 0 });
  if (s.now !== children) set({ now: children, was: s.now, n: s.n + 1 });
  return <span className="rch-f"><span key={s.n}>{s.now}</span>{s.was ? <span key={`${s.n}-`} aria-hidden>{s.was}</span> : null}</span>;
}
const Roll = ({ of }: { of: number }) => <span>{[...String(of)].map((c, i, all) => <Digit key={all.length - i}>{c}</Digit>)}</span>;

/** Numbers that glide to where they should be. When `from` changes, the last one begins at nothing. */
function useGlide(target: number[], from: string) {
  const [now, setNow] = useState(() => target.map((t, i) => (i === target.length - 1 ? 0 : t)));
  const run = useRef({ x: now, v: target.map(() => 0), from });
  const key = target.join();
  useEffect(() => {
    const r = run.current, goal = key.split(",").map(Number), n = goal.length;
    if (r.x.length !== n) { r.x = [...goal]; r.v = goal.map(() => 0); }
    if (r.from !== from) { r.from = from; r.x = [...r.x.slice(0, n - 1), 0]; r.v[n - 1] = 0; }
    let id = 0, last = 0;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { id = requestAnimationFrame(() => { r.x = goal; setNow(goal); }); return () => cancelAnimationFrame(id); }
    const step = (t: number) => {
      const dt = last ? Math.min(0.032, (t - last) / 1000) : 0.016; last = t;
      let rest = true;
      r.x = r.x.map((x, i) => {
        const d = goal[i]! - x, v = (r.v[i]! + d * 190 * dt) * Math.exp(-27 * dt);
        if (Math.abs(d) < 0.002 && Math.abs(v) < 0.01) { r.v[i] = 0; return goal[i]!; }
        rest = false; r.v[i] = v; return x + v * dt;
      });
      setNow(r.x);
      if (!rest) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [key, from]);
  return now.length === target.length ? now : target;
}

const KEYS = ["by", "agent", "app", "can"] as const;
const sum = (a: number[]) => a.reduce((n, x) => n + x, 0);
const f = (n: number) => n.toFixed(1);
const ago = (d?: number) => (d === undefined ? "Never" : d < 1 ? "Today" : d < 14 ? `${Math.round(d)} d ago` : d < 60 ? `${Math.round(d / 7)} w ago` : `${Math.round(d / 30)} mo ago`);
const Tick = () => <svg className="rch-k" viewBox="0 0 14 14" aria-label="None"><path pathLength={1} d="M2.800 7.400l2.900 2.900 5.700-6.400" /></svg>;

type Point = [number, number];

export function Reach({ people, agents, apps, abilities, grants, title = "What your agents can touch", periods = [7, 30, 90], defaultPeriod = 30, defaultGrant, defaultOff, onChange, heads = ["Given by", "Agent", "App", "Can"], colors = ["#0a6cff", "#8b5cc9", "#e62e8b", "#e4162b"], dark, className, style }: ReachProps) {
  const map = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(474), [days, setDays] = useState(defaultPeriod), [off, setOff] = useState(() => new Set(defaultOff));
  const cols = [people, agents, apps, abilities];

  useEffect(() => {
    const el = map.current!, o = new ResizeObserver(() => setW(el.clientWidth));
    o.observe(el);
    return () => o.disconnect();
  }, []);

  const node = (c: number, id: string) => cols[c]!.find((n) => n.id === id)!;
  const isUsed = (i: ReachItem) => i.used !== undefined && i.used <= days;
  const stat = grants.map((g) => {
    const on = g.items.filter((i) => !off.has(i.id)), used = on.filter(isUsed).length;
    return { g, all: g.items.length, on: on.length, used, idle: on.length - used, worry: g.items.filter((i) => !isUsed(i)).length * (node(3, g.can).weight ?? 1) };
  });
  // The order comes from what was there at the start, so that nothing jumps away from under your finger.
  const list = [...stat].sort((a, b) => b.worry - a.worry).slice(0, 12);
  const [who, setWho] = useState(defaultGrant ?? list[0]!.g.id);
  const at = Math.max(0, stat.findIndex((s) => s.g.id === who)), one = stat[at]!, sel = one.g;
  const allowed = sum(stat.map((s) => s.on)), used = sum(stat.map((s) => s.used)), idle = allowed - used;

  const change = (next: Set<string>) => { setOff(next); onChange?.([...next]); };
  const turn = (items: ReachItem[], to: boolean) => { const next = new Set(off); items.forEach((i) => (to ? next.delete(i.id) : next.add(i.id))); change(next); };
  const through = (c: number, id: string) => {
    const mine = [...stat].sort((a, b) => b.worry - a.worry).filter((s) => s.g[KEYS[c]!] === id);
    // Keep as much of the line as there is.
    const near = (s: (typeof stat)[number]) => KEYS.filter((k) => s.g[k] === sel[k]).length;
    const best = mine.sort((a, b) => near(b) - near(a))[0];
    if (best) setWho(best.g.id);
  };

  /* ---- The map. Every column is a piece of a large circle whose middle is far to the right. ---- */
  const glide = useGlide([...stat.map((s) => s.on), one.used, 1], sel.id);
  const live = glide.slice(0, stat.length), dark1 = glide[stat.length]!, grow = Math.max(0, Math.min(1, glide[stat.length + 1]!));
  const slim = w < 420, B = slim ? 17 : 22, sag = slim ? 28 : 38, half = 210, cy = 24 + half, first = B / 2 + 2, pitch = (w - first - B / 2 - sag - (slim ? 58 : 62)) / 3;
  const R = (half * half + sag * sag) / (2 * sag), phi = Math.asin(half / R), GAP = 4.5 / R;
  const spot = (c: number, a: number, o = 0): Point => [first + c * pitch + R - (R - o) * Math.cos(a), cy + (R - o) * Math.sin(a)];
  const P = (p: Point) => `${f(p[0])} ${f(p[1])}`;

  const index = cols.map((c) => new Map(c.map((n, i) => [n.id, i])));
  const rank = (g: ReachGrant, order: number[]) => order.reduce((n, c) => n * 32 + index[c]!.get(g[KEYS[c]!])!, 0);
  const ORDER = [[1, 2, 3], [2, 3, 0], [3, 1, 0], [2, 1, 0]];
  const total = sum(stat.map((s) => s.all));
  const nodes = cols.map((c, k) => {
    const unit = (2 * phi - GAP * (c.length - 1)) / total;
    let a = -phi;
    return c.map((n) => {
      const mine = stat.map((s, i) => ({ i, g: s.g, all: s.all })).filter((x) => x.g[KEYS[k]!] === n.id), size = sum(mine.map((x) => x.all)) * unit, from = a;
      a += size + GAP;
      return { n, from, to: from + size, on: from + sum(mine.map((x) => live[x.i]!)) * unit, unit, mine };
    });
  });
  const pick = nodes.map((c, k) => c.find((x) => x.n.id === sel[KEYS[k]!])!);

  /** A piece of a column. */
  const slab = (c: number, a: number, b: number) => {
    const o = B / 2 - 2.500, e = Math.min((b - a) / 2, 2.500 / R);
    return `M${P(spot(c, a + e, -o))}L${P(spot(c, a + e, o))}A${f(R - o)} ${f(R - o)} 0 0 0 ${P(spot(c, b - e, o))}L${P(spot(c, b - e, -o))}A${f(R + o)} ${f(R + o)} 0 0 1 ${P(spot(c, a + e, -o))}Z`;
  };
  /** From one column to the next: it leaves slowly and arrives quickly, always square to the curve. */
  const reach = (c: number, a: number, b: number, lift = 0): [Point, Point, Point, Point] => {
    const s = spot(c, a, B / 2 + lift), e = spot(c + 1, b, -B / 2 - lift), d = e[0] - s[0];
    return [s, [s[0] + d * 0.62 * Math.cos(a), s[1] - d * 0.62 * Math.sin(a)], [e[0] - d * 0.24 * Math.cos(b), e[1] + d * 0.24 * Math.sin(b)], e];
  };
  const there = (q: Point[]) => `C${P(q[1]!)} ${P(q[2]!)} ${P(q[3]!)}`, back = (q: Point[]) => `C${P(q[2]!)} ${P(q[1]!)} ${P(q[0]!)}`;

  // Where the chosen line lies in each column, and its two edges.
  const lane = pick.map((p, k) => {
    const before = sum(p.mine.filter((x) => rank(x.g, ORDER[k]!) < rank(sel, ORDER[k]!)).map((x) => live[x.i]!)) * p.unit;
    const size = live[at]! * p.unit, top = p.from + before + (size * (1 - grow)) / 2;
    return { top, size: size * grow, unit: p.unit };
  });
  const least = 3 / R, low = lane.map((l) => l.top + Math.max(least, l.size));
  /** All that is allowed: both edges are curves of their own. */
  const tops = [0, 1, 2].map((c) => reach(c, lane[c]!.top, lane[c + 1]!.top)), lows = [0, 1, 2].map((c) => reach(c, low[c]!, low[c + 1]!));
  const pale = `M${P(spot(0, lane[0]!.top, -B / 2))}${tops.map((q) => `L${P(q[0])}${there(q)}`).join("")}L${P(spot(3, lane[3]!.top, B / 2))}L${P(spot(3, low[3]!, B / 2))}${[...lows].reverse().map((q) => `L${P(q[3])}${back(q)}`).join("")}L${P(spot(0, low[0]!, -B / 2))}Z`;
  /** What is used: along the upper edge, as wide at a bend as anywhere else. */
  const strong = () => {
    const share = Math.min(1, dark1 / Math.max(0.01, live[at]!)), wide = (k: number) => Math.max(3, lane[k]!.size * R * share);
    const path = lane.flatMap((l, k): [number, number, number][] => {
      const here = [-B / 2, B / 2].map((o): [number, number, number] => [...spot(k, l.top, o), wide(k)]), q = tops[k];
      if (!q) return here;
      return [...here, ...Array.from({ length: 27 }, (_, i): [number, number, number] => {
        const t = (i + 1) / 28, u = 1 - t, on = (n: 0 | 1) => u * u * u * q[0][n] + 3 * u * u * t * q[1][n] + 3 * u * t * t * q[2][n] + t * t * t * q[3][n];
        return [on(0), on(1), wide(k) + (wide(k + 1) - wide(k)) * t];
      })];
    });
    const under = path.map(([x, y, o], i) => {
      const a = path[Math.max(0, i - 1)]!, b = path[Math.min(path.length - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return P([x - (dy / l) * o, y + (dx / l) * o]);
    });
    return `M${path.map(([x, y]) => P([x, y])).join("L")}L${under.reverse().join("L")}Z`;
  };
  // Where else the chosen ones lead.
  const others = [0, 1, 2].flatMap((c) => {
    const s = pick[c]!;
    return nodes[c + 1]!.filter((t) => t !== pick[c + 1]).flatMap((t) => {
      const both = s.mine.filter((x) => x.g[KEYS[c + 1]!] === t.n.id), size = sum(both.map((x) => live[x.i]!));
      if (size < 0.05) return [];
      const my = index[c + 1]!.get(t.n.id)!, mine = index[c]!.get(s.n.id)!;
      const a = s.from + sum(s.mine.filter((x) => index[c + 1]!.get(x.g[KEYS[c + 1]!])! < my).map((x) => live[x.i]!)) * s.unit;
      const b = t.from + sum(t.mine.filter((x) => index[c]!.get(x.g[KEYS[c]!])! < mine).map((x) => live[x.i]!)) * t.unit;
      const sa = size * s.unit, sb = size * t.unit, k = (1 - grow) / 2, u = reach(c, a + sa * k, b + sb * k, 3), l = reach(c, a + sa * (1 - k), b + sb * (1 - k), 3);
      return [<path key={`${c}-${t.n.id}`} d={`M${P(u[0])}${there(u)}L${P(l[3])}${back(l)}Z`} />];
    });
  });
  const wide = live[at]! > 0.02, grad = `rch-${sel.id.replace(/\W/g, "")}`;

  const idles = sel.items.filter((i) => !off.has(i.id) && !isUsed(i)), gone = sel.items.filter((i) => off.has(i.id)), every = grants.flatMap((g) => g.items), rest = every.filter((i) => !off.has(i.id) && !isUsed(i));
  const agent = node(1, sel.agent).name, app = node(2, sel.app).name, can = node(3, sel.can).name.toLowerCase();

  return (
    <div className={`rch${className ? ` ${className}` : ""}`} data-dark={dark ? "" : undefined} style={style}>
      <style href="aceternal-reach" precedence="medium">{CSS}</style>
      <section className="rch-b" aria-label={title}>
        <header className="rch-h">
          <div>
            <h3>{title}<span className="rch-n" data-clean={idle ? undefined : ""}><Roll of={idle} /> not used</span></h3>
            <p><span><b><Roll of={allowed} /></b> allowed</span><span><b><Roll of={used} /></b> used</span>{off.size ? <span><b><Roll of={off.size} /></b> turned off</span> : null}</p>
          </div>
          <div className="rch-p" role="radiogroup" aria-label="Used within">
            <i style={{ "--i": Math.max(0, periods.indexOf(days)) } as CSSProperties} />
            {periods.map((d, i) => <button key={d} type="button" role="radio" aria-checked={d === days} tabIndex={d === days ? 0 : -1} onClick={() => setDays(d)} onKeyDown={(e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const n = (i + s + periods.length) % periods.length; setDays(periods[n]!); (e.currentTarget.parentElement!.children[n + 1] as HTMLElement).focus(); }}>{d} days</button>)}
          </div>
        </header>

        <div className="rch-l">
          <div className="rch-t"><span>Worth a look</span><span>Not used</span></div>
          <ul>
            {list.map(({ g, idle: n }) => (
              <li key={g.id}>
                <button type="button" aria-pressed={g.id === sel.id} aria-label={`${node(1, g.agent).name}: ${node(3, g.can).name} in ${node(2, g.app).name}, ${n} not used`} onClick={() => setWho(g.id)}>
                  {node(1, g.agent).icon}{node(2, g.app).icon}<span>{node(3, g.can).name} in {node(2, g.app).name}</span><em>{n ? <Roll of={n} /> : <Tick />}</em>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="rch-x" disabled={!rest.length && !off.size} onClick={() => turn(rest.length ? rest : every, !rest.length)}>
            <span key={rest.length ? "a" : "b"}>{rest.length ? "Turn off all unused" : off.size ? `${off.size} turned off, undo` : "Nothing to turn off"}</span>
          </button>
        </div>

        <div className="rch-m" ref={map}>
          {heads.map((h, c) => <span key={h} className="rch-c" style={{ left: first + c * pitch + sag + (slim ? 0 : 4) }}>{h}</span>)}
          <svg width={w} height="462" aria-hidden>
            <defs><linearGradient id={grad} gradientUnits="userSpaceOnUse" x1={first} x2={first + 3 * pitch} y1="0" y2="0">{colors.map((c, i) => <stop key={i} offset={[0.06, 0.36, 0.7, 1][i]} stopColor={c} />)}</linearGradient></defs>
            <g fill="var(--flow)">{others}</g>
            {nodes.map((c, k) => c.map((x) => (
              <g key={`${k}-${x.n.id}`} data-n="" onClick={() => through(k, x.n.id)} strokeWidth="5" strokeLinejoin="round">
                <path d={slab(k, x.from, x.to)} fill="var(--gone)" stroke="var(--gone)" />
                {x.on - x.from > 0.002 ? <path d={slab(k, x.from, x.on)} style={{ transition: "fill .25s,stroke .25s", ...(x === pick[k] ? { fill: `color-mix(in oklab,${colors[k]} 40%,var(--bg))`, stroke: `color-mix(in oklab,${colors[k]} 40%,var(--bg))` } : { fill: "var(--band)", stroke: "var(--band)" }) }} /> : null}
              </g>
            )))}
            {wide ? (
              <g style={{ pointerEvents: "none" }}>
                <path d={pale} fill="none" stroke="var(--bg)" strokeWidth="4" />
                <path d={pale} fill={`url(#${grad})`} opacity=".4" />
                {dark1 > 0.02 ? <path d={strong()} fill={`url(#${grad})`} /> : null}
              </g>
            ) : null}
          </svg>
          {nodes.map((c, k) => c.map((x) => {
            // The chosen one stands clear of the line: above it, or below where it climbs.
            const mid = (x.from + x.to) / 2, clear = 16 / R, l = lane[k]!, covers = x === pick[k] && mid + clear > l.top && mid - clear < l.top + l.size;
            const a = covers ? (k < 3 && lane[k + 1]!.top < l.top - clear ? Math.min(phi, l.top + l.size + clear) : Math.max(-phi + clear, l.top - clear)) : mid, p = spot(k, a, B / 2 + 5), q = spot(k, mid);
            return (
              <button key={`${k}-${x.n.id}`} type="button" className="rch-g" aria-pressed={x === pick[k]} onClick={() => through(k, x.n.id)} style={{ "--x": `${f(p[0])}px`, "--y": `${f(p[1] + 1)}px`, "--dx": `${f(q[0] - p[0] - (slim ? 11.5 : 13.5))}px`, "--dy": `${f(q[1] - p[1] - 1)}px` } as CSSProperties}>
                <i>{x.n.icon}</i><span>{x.n.name}</span>
              </button>
            );
          }))}
        </div>

        <div className="rch-o">
          <h4>{agent} can {can} in {app}</h4>
          <p>{node(0, sel.by).name} gave this access</p>
          <dl><div><dt>Allowed</dt><dd><Roll of={one.on} /></dd></div><div><dt>Used</dt><dd><Roll of={one.used} /></dd></div></dl>
          <div className="rch-t"><span>{app}</span><span>Last used</span></div>
          <div className="rch-s" tabIndex={-1}>
            <ul key={sel.id}>
              {[...sel.items].sort((a, b) => (a.used ?? 1e9) - (b.used ?? 1e9)).map((i, n) => {
                const on = !off.has(i.id);
                return <li key={i.id}><button type="button" role="switch" aria-checked={on} aria-label={`${i.name}, last used ${ago(i.used)}`} data-used={on && isUsed(i) ? "" : undefined} style={{ "--d": `${Math.min(n, 12) * 0.018}s` } as CSSProperties} onClick={() => turn([i], !on)}><span>{i.name}</span><Fragment key={String(on)}><span>{on ? ago(i.used) : "Off"}</span></Fragment></button></li>;
              })}
            </ul>
          </div>
          <button type="button" className="rch-x" data-go={idles.length ? "" : undefined} disabled={!idles.length && !gone.length} onClick={() => (idles.length ? turn(idles, false) : turn(gone, true))}>
            <span key={idles.length ? "a" : "b"}>{idles.length ? `Turn off ${idles.length} unused` : gone.length ? `${gone.length} turned off, undo` : "All of it is used"}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

"use client";

/**
 * Wires: boxes you plug into each other. Pull a wire from one side to the next, it snaps in and begins to flow.
 *
 * The idea comes from the editor in n8n. This is an independent version of it.
 */

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type WireNode = { id: string; title: string; x: number; y: number; color: string; icon?: ReactNode; /** Names of the sockets on the left. */ in?: string[]; /** Names of the sockets on the right. */ out?: string[] };
export type WireLink = { /** Id of a node and number of its socket on the right. */ from: [string, number]; /** Id of a node and number of its socket on the left. */ to: [string, number] };

export type WiresProps = {
  nodes: WireNode[];
  onNodes: (n: WireNode[]) => void;
  links: WireLink[];
  onLinks: (l: WireLink[]) => void;
  /** Whether something runs along the wires. */
  running?: boolean;
  height?: number;
  /** Boxes snap to a grid of this many pixels. */
  grid?: number;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.wir{box-sizing:border-box;width:100%;color:var(--wir-i);background:var(--wir-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.wir *{box-sizing:border-box}
.wir p,.wir ul,.wir ol{margin:0;padding:0;list-style:none}
:where(.wir) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.wir :focus-visible{outline:3px solid var(--wir-i);outline-offset:2px}
.wir{position:relative;overflow:hidden;border-radius:26px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;outline-offset:-4px!important}.wir:active{cursor:grabbing}
.wir-w{position:absolute;left:0;top:0;width:0;height:0}.wir-w>svg{position:absolute;overflow:visible;width:1px;height:1px}
.wir-l{fill:none;stroke-width:4;stroke-linecap:round}.wir-f{fill:none;stroke-width:4;stroke-linecap:round;stroke-dasharray:.1 26;animation:wir-f 1.100s linear infinite}@keyframes wir-f{from{stroke-dashoffset:26.100}}.wir-k{fill:none;stroke:transparent;stroke-width:26;cursor:pointer;pointer-events:stroke}
.wir-n{position:absolute;width:196px;border-radius:18px;background:var(--wir-p);box-shadow:0 0 0 1.500px color-mix(in srgb,var(--wir-i) 16%,var(--wir-p)),0 3px 8px rgb(0 0 0/.08);cursor:grab;transition:box-shadow .2s}.wir-n[data-on]{cursor:grabbing;box-shadow:0 0 0 1.500px color-mix(in srgb,var(--wir-i) 22%,var(--wir-p)),0 16px 30px -8px rgb(0 0 0/.34)}
.wir-t{display:flex;align-items:center;gap:10px;height:52px;padding:0 12px;font-weight:650;letter-spacing:-.02em;white-space:nowrap;overflow:hidden}.wir-t i{flex:none;width:30px;height:30px;border-radius:9px;background:var(--c);color:#fff;display:grid;place-items:center;font-style:normal}
.wir-s{position:absolute;height:34px;border:0;padding:0;background:none;display:flex;align-items:center;font-size:15px!important;cursor:crosshair;white-space:nowrap;outline-offset:-2px!important;border-radius:10px;touch-action:none}.wir-s::before{content:"";position:absolute;top:8px;width:18px;height:18px;box-sizing:border-box;border-radius:50%;background:var(--wir-p);border:4px solid color-mix(in srgb,var(--wir-i) 38%,var(--wir-p));transition:transform .22s cubic-bezier(.3,1.8,.4,1),border-color .2s}.wir-s[data-l]{left:-22px;padding-left:36px}.wir-s[data-l]::before{left:13px}.wir-s[data-r]{right:-22px;padding-right:36px}.wir-s[data-r]::before{right:13px}
.wir-s[data-full]::before{border-color:var(--c)}.wir-s:hover::before{transform:scale(1.25)}.wir-s[data-hot]::before{transform:scale(1.6);border-color:var(--wir-a)}.wir-s[data-no]{opacity:.3}
.wir-x{position:absolute;width:44px;height:44px;margin:-22px;border:0;border-radius:50%;background:none;display:grid;place-items:center;cursor:pointer;z-index:4;animation:wir-x .25s cubic-bezier(.3,1.7,.4,1)}.wir-x::before{content:"";position:absolute;inset:6px;border-radius:50%;background:var(--wir-i)}.wir-x svg{position:relative;color:var(--wir-p)}@keyframes wir-x{from{transform:scale(0)}}
.wir-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.wir,.wir *{transition:none!important;animation:none!important}}
`;

const W = 196, TOP = 52, ROW = 34;
type Side = "in" | "out";
type Pull = { side: Side; node: string; port: number; x: number; y: number; hot: [string, number] | null };
const spot = (n: WireNode, side: Side, i: number) => ({ x: side === "in" ? n.x : n.x + W, y: n.y + TOP + ROW * i + ROW / 2 });
const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => { const d = Math.max(46, Math.min(170, Math.abs(b.x - a.x) * 0.5 + (b.x < a.x ? 50 : 0))); return `M${a.x} ${a.y}C${a.x + d} ${a.y} ${b.x - d} ${b.y} ${b.x} ${b.y}`; };

export function Wires({ nodes, onNodes, links, onLinks, running = true, height = 520, grid = 8, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: WiresProps) {
  const root = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [pull, setPull] = useState<Pull | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [first, setFirst] = useState<[string, number] | null>(null);
  const hand = useRef<{ k: "pan" | "node" | "wire"; x: number; y: number; ox: number; oy: number; id: string; far: boolean } | null>(null);
  const wire = useRef<Pull | null>(null);
  const node = (id: string) => nodes.find((n) => n.id === id);
  const name = (l: WireLink) => `${l.from.join(".")}-${l.to.join(".")}`;
  const world = (e: PointerEvent) => { const r = root.current!.getBoundingClientRect(); return { x: e.clientX - r.left - pan.x, y: e.clientY - r.top - pan.y }; };
  /** Whether you can get from one box to another along the wires. */
  const leads = (from: string, to: string, all: WireLink[], seen = new Set<string>()): boolean => from === to || all.some((l) => l.from[0] === from && !seen.has(l.to[0]) && (seen.add(l.to[0]), leads(l.to[0], to, all, seen)));
  const may = (a: [string, number], b: [string, number]) => !leads(b[0], a[0], links);
  const link = (a: [string, number], b: [string, number], all = links) => { if (may(a, b)) onLinks([...all.filter((l) => !(l.to[0] === b[0] && l.to[1] === b[1])), { from: a, to: b }]); };
  const show = (p: Pull | null) => { wire.current = p; setPull(p); };
  const down = (e: PointerEvent) => {
    if (e.button || (e.target as HTMLElement).closest(".wir-x")) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-port]"), box = (e.target as HTMLElement).closest<HTMLElement>("[data-node]"), p = world(e);
    if ((e.target as Element).classList.contains("wir-k")) return;
    root.current!.setPointerCapture(e.pointerId);
    setChosen(null);
    if (el) {
      const [side, id, i] = el.dataset.port!.split("|") as [Side, string, string], port = +i, old = side === "in" ? links.find((l) => l.to[0] === id && l.to[1] === port) : undefined;
      hand.current = { k: "wire", x: e.clientX, y: e.clientY, ox: 0, oy: 0, id, far: false };
      // Taking hold of a full socket pulls its wire out.
      if (old) { onLinks(links.filter((l) => l !== old)); show({ side: "out", node: old.from[0], port: old.from[1], ...p, hot: [id, port] }); } else show({ side, node: id, port, ...p, hot: null });
      return;
    }
    if (box) { const n = node(box.dataset.node!)!; hand.current = { k: "node", x: e.clientX, y: e.clientY, ox: n.x, oy: n.y, id: n.id, far: false }; setHeld(n.id); return; }
    hand.current = { k: "pan", x: e.clientX, y: e.clientY, ox: pan.x, oy: pan.y, id: "", far: false };
  };
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    const dx = e.clientX - h.x, dy = e.clientY - h.y;
    if (!h.far && Math.hypot(dx, dy) < 4) return;
    h.far = true;
    if (h.k === "pan") return setPan({ x: h.ox + dx, y: h.oy + dy });
    if (h.k === "node") { const x = Math.round((h.ox + dx) / grid) * grid, y = Math.round((h.oy + dy) / grid) * grid, n = node(h.id); if (n && (n.x !== x || n.y !== y)) onNodes(nodes.map((o) => (o.id === h.id ? { ...o, x, y } : o))); return; }
    const w = wire.current!, p = world(e), other: Side = w.side === "out" ? "in" : "out";
    let hot: Pull["hot"] = null, near = 42;
    for (const n of nodes) (n[other] ?? []).forEach((_, i) => { const s = spot(n, other, i), d = Math.hypot(s.x - p.x, s.y - p.y), ok = w.side === "out" ? may([w.node, w.port], [n.id, i]) : may([n.id, i], [w.node, w.port]); if (d < near && ok) { near = d; hot = [n.id, i]; } });
    show({ ...w, ...p, hot });
  };
  const up = () => {
    const h = hand.current, w = wire.current;
    hand.current = null;
    setHeld(null);
    if (h?.k === "wire" && w) { if (w.hot) { if (w.side === "out") link([w.node, w.port], w.hot); else link(w.hot, [w.node, w.port]); } }
    show(null);
  };
  const keys = (e: KeyboardEvent, n: WireNode) => { if (e.target !== e.currentTarget) return; const s = e.shiftKey ? grid * 6 : grid, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (!d) return; e.preventDefault(); onNodes(nodes.map((o) => (o.id === n.id ? { ...o, x: o.x + d[0]!, y: o.y + d[1]! } : o))); };
  /** With the keyboard: choose a socket on the right, then one on the left. */
  const press = (side: Side, id: string, i: number) => { if (side === "out") return setFirst(first?.[0] === id && first[1] === i ? null : [id, i]); if (first) { link(first, [id, i]); setFirst(null); } };
  const line = (l: WireLink) => { const a = node(l.from[0]), b = node(l.to[0]); return a && b ? { a: spot(a, "out", l.from[1]), b: spot(b, "in", l.to[1]), c: a.color } : null; };
  const own = pull && node(pull.node), start = own && spot(own, pull.side, pull.port), far = pull?.hot && node(pull.hot[0]), end = pull && (far ? spot(far, pull.side === "out" ? "in" : "out", pull.hot![1]) : pull);
  const cut = links.find((l) => name(l) === chosen), mid = cut && line(cut);
  return (
    <div ref={root} className={`wir${className ? ` ${className}` : ""}`} role="group" aria-label="Boxes and wires" style={{ height, "--wir-i": ink, "--wir-p": paper, "--wir-a": accent, backgroundImage: "radial-gradient(color-mix(in srgb,var(--wir-i) 20%,var(--wir-p)) 1.300px,transparent 1.500px)", backgroundSize: "24px 24px", backgroundPosition: `${pan.x}px ${pan.y}px`, ...style } as CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => { if (e.key === "Escape") { setChosen(null); setFirst(null); } if ((e.key === "Delete" || e.key === "Backspace") && chosen) { onLinks(links.filter((l) => name(l) !== chosen)); setChosen(null); } }}>
      <style href="aceternal-wires" precedence="default">{CSS}</style>
      <div className="wir-w" style={{ transform: `translate(${pan.x}px,${pan.y}px)` }}>
        <svg aria-hidden>
          {links.map((l) => { const p = line(l); if (!p) return null; const d = curve(p.a, p.b), id = name(l); return <g key={id}><path className="wir-l" d={d} stroke={chosen === id ? ink : `color-mix(in srgb,${p.c} ${running ? 38 : 80}%,var(--wir-p))`} />{running && chosen !== id ? <path className="wir-f" d={d} stroke={p.c} /> : null}<path className="wir-k" d={d} onClick={() => setChosen(chosen === id ? null : id)} /></g>; })}
          {start && end ? <path className="wir-l" d={pull.side === "out" ? curve(start, end) : curve(end, start)} stroke={pull.hot ? accent : ink} strokeDasharray={pull.hot ? undefined : "1 10"} /> : null}
        </svg>
        {nodes.map((n) => (
          <div key={n.id} className="wir-n" data-node={n.id} data-on={held === n.id ? "" : undefined} role="group" tabIndex={0} aria-label={`${n.title}, move it with the arrow keys`} onKeyDown={(e) => keys(e, n)} style={{ left: n.x, top: n.y, height: TOP + ROW * Math.max(n.in?.length ?? 0, n.out?.length ?? 0) + 8, zIndex: held === n.id ? 3 : 1, "--c": n.color } as CSSProperties}>
            <div className="wir-t"><i>{n.icon}</i>{n.title}</div>
            {(["in", "out"] as const).flatMap((side) => (n[side] ?? []).map((t, i) => {
              const full = side === "in" ? links.find((l) => l.to[0] === n.id && l.to[1] === i) : links.find((l) => l.from[0] === n.id && l.from[1] === i), other = pull && pull.side !== side, ok = !pull || (pull.node === n.id && pull.side === side && pull.port === i) || (other && (side === "in" ? may([pull.node, pull.port], [n.id, i]) : may([n.id, i], [pull.node, pull.port])));
              return <button key={`${side}${i}`} type="button" className="wir-s" data-port={`${side}|${n.id}|${i}`} data-l={side === "in" ? "" : undefined} data-r={side === "out" ? "" : undefined} data-full={full ? "" : undefined} data-no={ok ? undefined : ""} data-hot={(pull?.hot && other && pull.hot[0] === n.id && pull.hot[1] === i) || (side === "out" && first?.[0] === n.id && first[1] === i) ? "" : undefined} aria-label={`${n.title}, ${t}, ${side === "in" ? "goes in" : "comes out"}${full ? ", connected" : ""}`} style={{ top: TOP + ROW * i, "--c": side === "in" ? (full && node(full.from[0])?.color) ?? n.color : n.color } as CSSProperties} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(side, n.id, i); } }}>{t}</button>;
            }))}
          </div>
        ))}
        {mid ? <button type="button" className="wir-x" aria-label="Take the wire out" style={{ left: (mid.a.x + mid.b.x) / 2, top: (mid.a.y + mid.b.y) / 2 }} onClick={() => { onLinks(links.filter((l) => l !== cut)); setChosen(null); }}><svg width="14" height="14" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg></button> : null}
      </div>
      <span className="wir-sr" role="status">{first ? `From ${node(first[0])?.title}. Now choose a socket on the left of another box.` : `${links.length} wires`}</span>
    </div>
  );
}

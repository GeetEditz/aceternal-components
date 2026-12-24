"use client";

/*
  Tree: folders and files that you can move. A tint glides along to show exactly what you are about to drop into, a
  closed folder opens when you wait above it, and swallows what you let go. Self-contained: React only.
*/

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type TreeNode = { id: string; name: string; /** With children, also an empty list, it is a folder. */ children?: TreeNode[] };

export type TreeProps = {
  nodes: TreeNode[];
  label: string;
  defaultOpen?: string[];
  /** Runs when a file or folder has moved. `folder` is null for the top level. */
  onMove?: (id: string, folder: string | null, nodes: TreeNode[]) => void;
  /** Runs when a file is chosen. */
  onSelect?: (node: TreeNode) => void;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.08,.3,1)";
const HIGH = 44;
const CSS = `
.tre{position:relative;width:100%;font-size:16px;line-height:1.3;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.tre ul{position:relative;margin:0;padding:0;list-style:none}
.tre-row{position:relative;display:flex;align-items:center;gap:9px;height:${HIGH}px;box-sizing:border-box;padding-right:14px;border-radius:13px;cursor:default;outline:0;-webkit-tap-highlight-color:transparent}
.tre-row:focus-visible{box-shadow:inset 0 0 0 2.5px var(--tre-ring)}
.tre-row>span:nth-of-type(1){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tre-row small{margin-left:auto;font-size:14px;font-variant-numeric:tabular-nums}
.tre-row svg{flex:none;overflow:visible}
.tre-arrow{transition:rotate .3s ${EASE}}
.tre-flap{transform-box:fill-box;transform-origin:50% 100%;transition:transform .34s ${EASE}}
.tre-row[aria-expanded=true] .tre-flap{transform:skewX(-14deg) scaleY(.76)}
.tre-row[data-held=true]>*{opacity:.28}
.tre-tint{position:absolute;left:0;right:0;top:0;border-radius:14px;pointer-events:none;transition:transform .26s ${EASE},height .26s ${EASE},opacity .16s}
.tre-fly{position:fixed;left:0;top:0;z-index:50;width:max-content;max-width:270px;padding:0 18px 0 12px!important;pointer-events:none;box-shadow:0 10px 30px rgb(0 0 0/.2)}
.tre-gone{position:absolute;inset:0;pointer-events:none;overflow:hidden}
@media(prefers-reduced-motion:reduce){.tre *{transition:none!important}}
`;

type Row = { node: TreeNode; depth: number; parent: string | null };
const order = (l: TreeNode[]) => [...l].sort((a, b) => +!!b.children - +!!a.children || a.name.localeCompare(b.name, undefined, { numeric: true }));
const flat = (l: TreeNode[], open: Set<string>, depth = 0, parent: string | null = null): Row[] => order(l).flatMap((n) => [{ node: n, depth, parent }, ...(n.children && open.has(n.id) ? flat(n.children, open, depth + 1, n.id) : [])]);
const find = (l: TreeNode[], id: string): TreeNode | undefined => l.reduce<TreeNode | undefined>((r, n) => r ?? (n.id === id ? n : n.children && find(n.children, id)), undefined);
const without = (l: TreeNode[], id: string): TreeNode[] => l.filter((n) => n.id !== id).map((n) => (n.children ? { ...n, children: without(n.children, id) } : n));
const into = (l: TreeNode[], folder: string, x: TreeNode): TreeNode[] => l.map((n) => (n.id === folder ? { ...n, children: [...(n.children ?? []), x] } : n.children ? { ...n, children: into(n.children, folder, x) } : n));

export function Tree({ nodes: given, label, defaultOpen = [], onMove, onSelect, ink = "#111113", paper = "#ffffff", accent = "#1d3bff", className, style }: TreeProps) {
  const [nodes, setNodes] = useState(given);
  const [open, setOpen] = useState(() => new Set(defaultOpen));
  const [focus, setFocus] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [held, setHeld] = useState<{ id: string; keys: boolean } | null>(null);
  const [aim, setAim] = useState<string | null | undefined>(undefined); // a folder, null for the top, undefined for nothing
  const [said, setSaid] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const gone = useRef<HTMLDivElement>(null);
  const fly = useRef<HTMLDivElement>(null);
  const old = useRef<{ box: Map<string, { r: DOMRect; n: HTMLElement; parent: string | null }>; high: number } | null>(null);
  const stop = useRef<() => void>(() => {});
  const passed = useRef(false);
  const rows = useMemo(() => flat(nodes, open), [nodes, open]);
  const live = useRef({ nodes, open, rows });
  useLayoutEffect(() => void (live.current = { nodes, open, rows }));
  useEffect(() => () => stop.current(), []);

  const [seen, setSeen] = useState(given);
  if (seen !== given) {
    setSeen(given);
    setNodes(given);
  }
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const row = (id: string) => [...(list.current?.querySelectorAll<HTMLElement>("[data-id]") ?? [])].find((n) => n.dataset.id === id);
  const look = () => {
    const up = new Map(live.current.rows.map((r) => [r.node.id, r.parent]));
    old.current = { box: new Map([...list.current!.querySelectorAll<HTMLElement>("[data-id]")].map((n) => [n.dataset.id!, { r: n.getBoundingClientRect(), n, parent: up.get(n.dataset.id!) ?? null }])), high: list.current!.offsetHeight };
  };
  useLayoutEffect(() => {
    const was = old.current;
    old.current = null;
    const l = list.current;
    if (!was || !l || calm()) return;
    const top = l.getBoundingClientRect().top;
    const now = new Map(rows.map((r, i) => [r.node.id, { y: i * HIGH, parent: r.parent }]));
    l.querySelectorAll<HTMLElement>("[data-id]").forEach((n) => {
      const id = n.dataset.id!;
      n.getAnimations().forEach((a) => a.cancel());
      const a = was.box.get(id);
      const me = now.get(id)!;
      if (a) {
        const by = a.r.top - top - me.y;
        if (Math.abs(by) > 0.5) n.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: 380, easing: EASE });
        return;
      }
      // Out of the folder that opened.
      let p = me.parent;
      while (p && !was.box.has(p)) p = now.get(p)?.parent ?? null;
      const from = p ? now.get(p)!.y : me.y;
      n.animate([{ transform: `translateY(${(from - me.y) * 0.6}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: EASE });
    });
    was.box.forEach(({ r, n, parent }, id) => {
      if (now.has(id) || !gone.current) return;
      const c = n.cloneNode(true) as HTMLElement;
      c.removeAttribute("data-id");
      Object.assign(c.style, { position: "absolute", left: "0", right: "0", top: `${r.top - top}px` });
      gone.current.append(c);
      let p = parent;
      while (p && !now.has(p)) p = was.box.get(p)?.parent ?? null;
      const to = p ? now.get(p)!.y - (r.top - top) : 0;
      c.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateY(${to * 0.6}px)` }], { duration: 200, easing: "ease-out", fill: "forwards" }).onfinish = () => c.remove();
    });
    if (was.high !== l.offsetHeight) l.animate([{ height: `${was.high}px` }, { height: `${l.offsetHeight}px` }], { duration: 380, easing: EASE });
  }, [rows]);

  const toggle = (id: string, to = !live.current.open.has(id)) => {
    look();
    const next = new Set(live.current.open);
    if (to) next.add(id);
    else next.delete(id);
    setOpen(next);
  };
  const home = (id: string) => live.current.rows.find((r) => r.node.id === id)?.parent ?? null;
  /* Where it would land from this row, or undefined when it cannot. */
  const target = (id: string, over: Row | undefined): string | null | undefined => {
    const to = over ? (over.node.children ? over.node.id : over.parent) : null;
    const me = find(live.current.nodes, id);
    if (to === id || (to && me?.children && find(me.children, to))) return undefined;
    return to;
  };
  const move = (id: string, to: string | null) => {
    if (to === home(id)) return false;
    const x = find(live.current.nodes, id)!;
    look();
    const rest = without(live.current.nodes, id);
    const next = to ? into(rest, to, x) : [...rest, x];
    setNodes(next);
    setSaid(`${x.name} is now in ${to ? find(next, to)!.name : label}`);
    onMove?.(id, to, next);
    return true;
  };

  const lift = (id: string, x0: number, y0: number, pointer: number) => {
    let [px, py] = [x0, y0];
    let [x, y] = [x0, y0];
    let turn = 0;
    let raf = 0;
    let wait: ReturnType<typeof setTimeout> | undefined;
    let at: string | null | undefined;
    let on: string | undefined;
    const run = () => {
      const k = calm() ? 1 : 0.38;
      const was = x;
      x += (px - x) * k;
      y += (py - y) * k;
      turn += ((calm() ? 0 : Math.max(-8, Math.min(8, (x - was) * 0.5))) - turn) * 0.2;
      if (fly.current) fly.current.style.transform = `translate(${x + 10}px, ${y - 22}px) rotate(${turn}deg)`;
      const box = list.current!.getBoundingClientRect();
      const i = Math.floor((py - box.top) / HIGH);
      const inside = px > box.left - 40 && px < box.right + 40 && py > box.top - 50 && py < box.bottom + 50;
      const over = live.current.rows[i];
      const next = inside ? target(id, i < 0 ? undefined : over) : undefined;
      if (next !== at) setAim((at = next));
      // Waiting above a closed folder opens it.
      const door = inside && over?.node.children && over.node.id !== id && !live.current.open.has(over.node.id) ? over.node.id : undefined;
      if (door !== on) {
        clearTimeout(wait);
        on = door;
        if (door) wait = setTimeout(() => toggle(door, true), 620);
      }
      raf = requestAnimationFrame(run);
    };
    const go = (e: PointerEvent) => {
      if (e.pointerId === pointer) [px, py] = [e.clientX, e.clientY];
    };
    const noScroll = (e: TouchEvent) => e.preventDefault();
    const drop = (e?: PointerEvent) => {
      if (e && e.pointerId !== pointer) return;
      stop.current();
      passed.current = true;
      setTimeout(() => (passed.current = false));
      const f = fly.current;
      const cancel = e?.type === "pointercancel";
      const to = cancel ? undefined : at;
      const shut = to && !live.current.open.has(to) && to !== home(id);
      const went = to !== undefined && move(id, to);
      const end = () => {
        setHeld(null);
        setAim(undefined);
      };
      if (!f || calm()) return end();
      requestAnimationFrame(() => {
        const goal = (shut && row(to)) || row(id);
        if (!goal || !f.isConnected) return end();
        const i = live.current.rows.findIndex((r) => r.node.id === (shut ? to : id));
        const [b, r] = [list.current!.getBoundingClientRect(), live.current.rows[i]];
        const [gx, gy] = [b.left + (r?.depth ?? 0) * 22 + 22, b.top + i * HIGH];
        f.animate([{ transform: f.style.transform, opacity: 1 }, { transform: `translate(${gx}px, ${gy}px) ${went && shut ? "scale(.25)" : "none"}`, opacity: went && shut ? 0 : 1 }], { duration: 270, easing: went && shut ? "cubic-bezier(.4,0,.6,1)" : EASE, fill: "forwards" }).onfinish = () => {
          if (went && shut) goal.querySelector(".tre-icon")?.animate([{ transform: "none" }, { transform: "scale(1.3,.8)" }, { transform: "scale(.94,1.1)" }, { transform: "none" }], { duration: 360, easing: "ease-out" });
          end();
        };
      });
    };
    const quit = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      at = undefined;
      drop();
    };
    stop.current = () => {
      cancelAnimationFrame(raf);
      clearTimeout(wait);
      removeEventListener("pointermove", go);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
      removeEventListener("touchmove", noScroll);
      removeEventListener("keydown", quit);
    };
    addEventListener("pointermove", go);
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
    addEventListener("touchmove", noScroll, { passive: false });
    addEventListener("keydown", quit);
    setHeld({ id, keys: false });
    raf = requestAnimationFrame(run);
  };
  const down = (e: React.PointerEvent, id: string) => {
    if (e.button || held) return;
    const { clientX: x, clientY: y, pointerId } = e;
    stop.current();
    let [cx, cy] = [x, y];
    const go = () => {
      off();
      lift(id, cx, cy, pointerId);
    };
    // A mouse lifts by moving, a finger by staying.
    const wait = e.pointerType === "mouse" ? undefined : setTimeout(go, 240);
    const see = (m: PointerEvent) => {
      [cx, cy] = [m.clientX, m.clientY];
      if (Math.hypot(cx - x, cy - y) < (wait ? 9 : 5)) return;
      if (wait) off();
      else go();
    };
    const off = () => {
      clearTimeout(wait);
      removeEventListener("pointermove", see);
      removeEventListener("pointerup", off);
      removeEventListener("pointercancel", off);
    };
    stop.current = off;
    addEventListener("pointermove", see);
    addEventListener("pointerup", off);
    addEventListener("pointercancel", off);
  };

  const here = focus && rows.some((r) => r.node.id === focus) ? focus : rows[0]?.node.id;
  const press = (n: TreeNode) => {
    setFocus(n.id);
    if (n.children) return toggle(n.id);
    setPicked(n.id);
    onSelect?.(n);
  };
  const keys = (e: React.KeyboardEvent, i: number) => {
    const r = rows[i]!;
    const to = (j: number) => {
      const t = rows[Math.max(0, Math.min(rows.length - 1, j))]!;
      setFocus(t.node.id);
      row(t.node.id)?.focus();
      if (held) setAim(target(held.id, t));
    };
    const { node: n } = r;
    if (e.key === "ArrowDown") to(i + 1);
    else if (e.key === "ArrowUp") to(i - 1);
    else if (e.key === "Home") to(0);
    else if (e.key === "End") to(rows.length - 1);
    else if (e.key === "ArrowRight" && n.children) {
      if (open.has(n.id)) to(i + 1);
      else toggle(n.id, true);
    }
    else if (e.key === "ArrowLeft") {
      if (n.children && open.has(n.id)) toggle(n.id, false);
      else if (r.parent) to(rows.findIndex((x) => x.node.id === r.parent));
    } else if (e.key === "Escape" && held) {
      setHeld(null);
      setAim(undefined);
      setSaid("Put back");
    } else if (e.key === " ") {
      if (!held) {
        setHeld({ id: n.id, keys: true });
        setAim(target(n.id, r));
        setSaid(`Picked up ${n.name}. Go to a folder and press space`);
      } else {
        const t = target(held.id, r);
        if (t !== undefined) move(held.id, t);
        setHeld(null);
        setAim(undefined);
      }
    } else if (e.key === "Enter") press(n);
    else return;
    e.preventDefault();
  };

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const from = aim ? rows.findIndex((r) => r.node.id === aim) : 0;
  let size = aim === null ? rows.length : 1;
  if (aim) while (rows[from + size] && rows[from + size]!.depth > rows[from]!.depth) size++;
  const icon = (n: TreeNode) =>
    n.children ? (
      <svg className="tre-icon" width="22" height="20" viewBox="0 0 22 20" aria-hidden>
        <path d="M1 4.500A2.5 2.5 0 013.5 2h4.300l2.4 2.500h8.300A2.5 2.5 0 0121 7v9a2.5 2.5 0 01-2.5 2.500h-15A2.5 2.5 0 011 16z" fill={`color-mix(in oklab, ${accent} 72%, ${ink})`} />
        <rect className="tre-flap" x="1" y="7.5" width="20" height="11" rx="2.5" fill={accent} />
      </svg>
    ) : (
      <svg className="tre-icon" width="22" height="20" viewBox="0 0 22 20" fill="none" stroke={soft(58)} strokeWidth="1.7" strokeLinejoin="round" aria-hidden><path d="M5 1.500h7.500l4.5 4.500v12.500H5zM12.5 1.500V6H17" /></svg>
    );
  const face = held && find(nodes, held.id);
  return (
    <div className={`tre ${className ?? ""}`} style={{ color: ink, "--tre-ring": accent, ...style } as CSSProperties}>
      <div className="tre-tint" aria-hidden style={{ background: `color-mix(in oklab, ${accent} 13%, ${paper})`, transform: `translateY(${Math.max(0, from) * HIGH}px)`, height: size * HIGH, opacity: aim === undefined ? 0 : 1 }} />
      <ul ref={list} role="tree" aria-label={label}>
        {rows.map(({ node: n, depth }, i) => {
          const is = open.has(n.id);
          return (
            <li
              key={n.id}
              data-id={n.id}
              data-held={held?.id === n.id}
              role="treeitem"
              aria-level={depth + 1}
              aria-expanded={n.children ? is : undefined}
              aria-selected={picked === n.id}
              tabIndex={here === n.id ? 0 : -1}
              className="tre-row"
              onPointerDown={(e) => down(e, n.id)}
              onClick={() => !passed.current && press(n)}
              onKeyDown={(e) => keys(e, i)}
              onFocus={() => setFocus(n.id)}
              onContextMenu={(e) => held && e.preventDefault()}
              style={{ paddingLeft: 10 + depth * 22, background: picked === n.id ? soft(8) : undefined }}
            >
              <svg className="tre-arrow" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={soft(62)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ rotate: is ? "90deg" : "0deg", visibility: n.children ? undefined : "hidden" }}><path d="M4 2l4 4-4 4" /></svg>
              {icon(n)}
              <span style={{ fontWeight: n.children ? 550 : 400 }}>{n.name}</span>
              {n.children ? <small style={{ color: soft(66) }}>{n.children.length}</small> : null}
            </li>
          );
        })}
      </ul>
      <div ref={gone} className="tre-gone" aria-hidden />
      {face && !held.keys ? <div ref={fly} className="tre-row tre-fly" aria-hidden style={{ background: paper, transform: "translate(-999px, 0)" }}>{icon(face)}<span style={{ fontWeight: 550 }}>{face.name}</span></div> : null}
      <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{said}</span>
      <style href="aceternal-tree" precedence="default">{CSS}</style>
    </div>
  );
}

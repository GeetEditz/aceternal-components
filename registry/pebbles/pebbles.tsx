"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointer } from "react";

/*
  Pebbles: everything you have on one screen, as pebbles that fit together. What is in the middle is large, and towards
  the edges it all gets smaller, but never leaves: push the map far enough and it comes round again. Search, and what
  matches rolls to the middle. Hold a pebble, and it can be carried to another group. React only.
*/

export type Pebble = {
  id: string;
  title: string;
  /** The id of its group. */
  group: string;
  /** Small words under the title. They are searched too. */
  note?: string;
  /** A picture instead of the large title: the path of a 24 by 24 icon, filled. */
  icon?: string;
};

export type PebbleGroup = { id: string; title: string; color: string };

export type PebblesProps = {
  items: Pebble[];
  groups: PebbleGroup[];
  /** The pebble in the middle of it all. */
  home?: { title: string; note?: string; color?: string };
  /** Words under the name of a group. */
  count?: (n: number) => string;
  /** One was brought to the middle and opened. */
  onOpen?: (item: Pebble) => void;
  /** One was carried to another group. */
  onMove?: (id: string, group: string) => void;
  placeholder?: string;
  /** Colour between the pebbles. */
  ground?: string;
  /** Font of the large titles. The one around it if left out. */
  font?: string;
  /** What it is, for screen readers. */
  label?: string;
  className?: string;
  /** Give it a height. */
  style?: CSSProperties;
};

type RGB = [number, number, number];
type Cell = {
  key: string; title: string; plain: string; note: string; icon?: Path2D; group: string; kind: "home" | "hub" | "item"; shade: number;
  /** Where it belongs on the map, where it is going, and where it is. */
  hx: number; hy: number; tx: number; ty: number; x: number; y: number; vx: number; vy: number; k: number;
  /** Size, and how far it is in the dark: now and wanted. */
  s: number; ts: number; dim: number; td: number; rgb: RGB;
  /** How its title is set. */
  cut: number; tall: number;
  /** On the screen: its corners and its sides. */
  px: number; py: number; poly: number[]; sides: number[]; near: number;
};

const CSS = `
.pbb{position:relative;width:100%;height:100%;min-height:320px;overflow:hidden;color:#0c0c0e;-webkit-user-select:none;user-select:none}
.pbb canvas{display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:none;outline:none;cursor:grab}
.pbb canvas[data-on]{cursor:pointer}
.pbb canvas[data-pull]{cursor:grabbing}
.pbb canvas:focus-visible{box-shadow:inset 0 0 0 3px #fff}
.pbb-q{position:absolute;left:50%;bottom:10px;width:min(360px,max(52%,190px));height:54px;translate:-50% 0;box-sizing:border-box;padding:0 22px;border:0;border-radius:50%;background:#f7faec;color:inherit;font:inherit;font-size:16px;font-weight:600;letter-spacing:-.01em;text-align:center;outline:none;caret-color:#d3121b;box-shadow:0 0 0 6px var(--ground);-webkit-user-select:text;user-select:text}
.pbb-q::placeholder{color:#62655a;opacity:1}
.pbb-q:focus-visible{box-shadow:0 0 0 6px var(--ground),0 0 0 9px #fff}
.pbb-q::-webkit-search-cancel-button{display:none}
.pbb-b,.pbb-m{position:absolute;bottom:14px;border:0;font:inherit;font-size:14px;line-height:1.3;font-weight:650;letter-spacing:-.01em;transition:opacity .25s,translate .45s cubic-bezier(.2,.9,.25,1),visibility .25s}
.pbb-b{right:14px;height:44px;padding:0 20px;border-radius:50%;background:#0c0c0e;color:#fff;cursor:pointer;outline-offset:-4px;outline-color:#fff}
.pbb-m{left:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;width:190px;height:92px;box-sizing:border-box;padding:0 24px;border-radius:50%;background:#d3121b;color:#fff;text-align:center;box-shadow:0 0 0 6px var(--ground)}
.pbb-m button{padding:2px 8px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;outline-color:#fff}
.pbb [data-off]{opacity:0;visibility:hidden;translate:0 130%}
.pbb-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (max-width:640px){.pbb-m{bottom:76px}.pbb-b{padding:0 14px}}
@media (prefers-reduced-motion:reduce){.pbb-b,.pbb-m{transition:none}}
`;

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;
const hex = (c: string): RGB => { const h = c.replace("#", ""), f = h.length === 3 ? [...h].map((x) => x + x).join("") : h; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)) as RGB; };
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * t) as RGB;
const css = (c: RGB) => `rgb(${c.map(Math.round).join()})`;
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
/** The short way round: the map has no edge, and is P wide. */
const wrap = (d: number, P: number) => d - Math.round(d / P) * P;
/** Every way to set a title in up to three lines. */
function cuts(title: string) {
  const w = title.split(" "), out: string[][] = [[title]];
  for (let i = 1; i < w.length; i++) { out.push([w.slice(0, i).join(" "), w.slice(i).join(" ")]); for (let j = i + 1; j < w.length; j++) out.push([w.slice(0, i).join(" "), w.slice(i, j).join(" "), w.slice(j).join(" ")]); }
  return out;
}

/** Lets the pebbles push each other apart until they lie evenly. Some of them are held in their place. */
function settle(cells: Cell[], P: number, held: Set<Cell>, rounds: number) {
  const hub = new Map(cells.filter((c) => c.kind === "hub").map((c) => [c.group, c]));
  for (let r = 0; r < rounds; r++) {
    const give = 0.5 * (1 - r / rounds) + 0.08;
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
      const a = cells[i]!, b = cells[j]!, want = (0.62 + (rounds > 200 ? 0.2 * (1 - r / rounds) : 0)) * (a.ts + b.ts);
      let dx = wrap(b.tx - a.tx, P);
      const dy = wrap(b.ty - a.ty, P), d2 = dx * dx + dy * dy;
      if (d2 > want * want) continue;
      const d = Math.sqrt(d2) || ((dx = 0.01), 0.01), f = ((want - d) / d) * give * 0.5, ha = held.has(a), hb = held.has(b);
      if (ha && hb) continue;
      const m = ha || hb ? 2 : 1;
      if (!ha) { a.tx -= dx * f * m; a.ty -= dy * f * m; }
      if (!hb) { b.tx += dx * f * m; b.ty += dy * f * m; }
    }
    // Each stays with its own.
    for (const c of cells) {
      const h = hub.get(c.group);
      if (c.kind !== "item" || held.has(c) || !h) continue;
      c.tx += wrap(h.tx - c.tx, P) * 0.012 * (1 - r / rounds); c.ty += wrap(h.ty - c.ty, P) * 0.012 * (1 - r / rounds);
    }
  }
}

export function Pebbles({ items, groups, home = { title: "Home" }, count = (n) => `${n} things`, onOpen, onMove, placeholder = "Search", ground = "#0c0c0e", font, label = "Map", className, style }: PebblesProps) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [query, setQuery] = useState("");
  const [away, setAway] = useState(false);
  const [note, setNote] = useState<{ text: string; back?: () => void } | null>(null);
  const [said, setSaid] = useState("");
  const moved = useRef(new Map<string, string>());
  /** How it lay when the items changed, so that it goes on from there. */
  const kept = useRef<{ cells: Cell[]; given: Map<string, string>; cam: { x: number; y: number }; open: string | null; query: string } | null>(null);
  const say = useRef({ onOpen, onMove, count, items, groups, home });
  useBefore(() => { say.current = { onOpen, onMove, count, items, groups, home }; });
  const api = useRef<{ find: (q: string) => void; home: () => void; step: (x: number, y: number) => void; open: () => void; put: (key: string, group: string, x: number, y: number) => void; down: (e: RPointer<HTMLCanvasElement>) => void; over: (e: RPointer<HTMLCanvasElement>) => void; out: () => void } | null>(null);

  const what = JSON.stringify([items, groups, home, ground, font]);
  useEffect(() => {
    const el = canvas.current!, g = el.getContext("2d")!, still = matchMedia("(prefers-reduced-motion: reduce)");
    const { items, groups, home } = say.current;
    const color = new Map(groups.map((x) => [x.id, hex(x.color)])), name = new Map(groups.map((x) => [x.id, x.title]));
    const dark = hex(ground), INK: RGB = [12, 12, 14], WHITE: RGB = [255, 255, 255];
    const was = kept.current, given = new Map(items.map((i) => [i.id, i.group]));
    // A group that is given anew wins over where it was carried.
    for (const [id, gr] of given) if (was?.given.has(id) && was.given.get(id) !== gr) moved.current.delete(id);
    const where = (i: Pebble) => moved.current.get(i.id) ?? i.group;
    const P = Math.max(4, Math.sqrt(items.length + groups.length * 1.7 + 2.2)), Q = P * 0.355;
    const face = font ?? getComputedStyle(el).fontFamily, text = getComputedStyle(el).fontFamily;

    const make = (key: string, title: string, kind: Cell["kind"], group: string, x: number, y: number, n: number, note = "", icon?: string): Cell => ({ key, title: title.toUpperCase(), plain: title, note, icon: icon ? new Path2D(icon) : undefined, group, kind, shade: n, hx: x, hy: y, tx: x, ty: y, x, y, vx: 0, vy: 0, k: 95 + ((n * 37) % 11) * 7, s: 1, ts: kind === "item" ? 0.94 : kind === "hub" ? 1.24 : 1.42, dim: 0, td: 0, rgb: [0, 0, 0], cut: 0, tall: 1, px: 0, py: 0, poly: [], sides: [], near: 0 });
    const cells: Cell[] = [make("", home.title, "home", "", 0, 0, 0, home.note ?? "")];
    groups.forEach((gr, i) => {
      const a = (i / groups.length) * Math.PI * 2 - Math.PI * 0.82, hx = Math.cos(a) * P * 0.27, hy = Math.sin(a) * P * 0.27, own = items.filter((t) => where(t) === gr.id);
      cells.push(make(`#${gr.id}`, gr.title, "hub", gr.id, hx, hy, 0, say.current.count(own.length)));
      own.forEach((t, n) => { const b = n * 2.39996, r = 0.72 * Math.sqrt(n + 1); cells.push(make(t.id, t.title, "item", gr.id, hx * 1.22 + Math.cos(b) * r, hy * 1.22 + Math.sin(b) * r, n + 1, t.note, t.icon)); });
    });
    const keep = () => { for (const c of cells) { c.hx = c.tx; c.hy = c.ty; } };
    settle(cells, P, new Set([cells[0]!]), 260);
    keep();
    for (const c of cells) {
      const o = was?.cells.find((k) => k.key === c.key);
      if (o) Object.assign(c, { x: o.x, y: o.y, vx: o.vx, vy: o.vy, s: o.s, dim: o.dim, cut: o.cut, tall: o.tall }, o.group === c.group ? { hx: o.hx, hy: o.hy, tx: o.hx, ty: o.hy } : {});
      else { c.x = c.tx * 1.25; c.y = c.ty * 1.25; c.s = 0.5; }
    }
    if (was) { settle(cells, P, new Set([cells[0]!]), 40); keep(); }

    /** Light, middle and dark of a group, one after the other. */
    const tint = (c: Cell): RGB => {
      if (c.kind === "home") return hex(home.color ?? "#f4f8e9");
      const b = color.get(c.group) ?? WHITE;
      return c.kind === "hub" ? b : [mix(b, WHITE, 0.3), b, mix(b, INK, 0.14), mix(b, WHITE, 0.15)][c.shade % 4]!;
    };
    for (const c of cells) c.rgb = was?.cells.find((k) => k.key === c.key)?.rgb ?? tint(c);

    let W = 0, H = 0, ax = 1, ay = 1, raf = 0, last = 0, query = was?.query ?? "", open: Cell | null = cells.find((c) => c.key === was?.open) ?? null, hover: Cell | null = null, carried: Cell | null = null, goal = "", chip: { x: number; y: number } | null = null, middle: Cell | null = null;
    const cam = { x: was?.cam.x ?? 0, y: was?.cam.y ?? 0, vx: 0, vy: 0, to: (was ? null : { x: 0, y: 0 }) as { x: number; y: number } | null, held: false };

    // The lens: even in the middle, and the further out the closer together.
    const lens = (d: number, a: number) => (a * d) / Math.sqrt(1 + (d / Q) ** 2);
    const back = (s: number, a: number) => { const t = Math.max(-0.93, Math.min(0.93, s / (a * Q))); return (t * Q) / Math.sqrt(1 - t * t); };
    const small = (d: number) => (1 + (d / Q) ** 2) ** -1.5;

    const widths = new Map<string, number>();
    const wide = (s: string, big: boolean) => {
      const k = (big ? "b" : "s") + s;
      let w = widths.get(k);
      if (w === undefined) { g.font = big ? `900 100px ${face}` : `600 100px ${text}`; g.letterSpacing = big ? "-3px" : "-1px"; w = g.measureText(s).width / 100; widths.set(k, w); }
      return w;
    };
    const splits = new Map<string, string[][]>();
    const split = (t: string) => { let s = splits.get(t); if (!s) { s = cuts(t); splits.set(t, s); } return s; };
    /** The largest k for which a box of k·a by k·b around the point lies inside all sides. */
    const fit = (c: Cell, x: number, y: number, a: number, b: number) => { let k = 1e9; for (let i = 0; i < c.sides.length; i += 3) { const nx = c.sides[i]!, ny = c.sides[i + 1]!; k = Math.min(k, (c.sides[i + 2]! - nx * x - ny * y) / (Math.abs(nx) * a + Math.abs(ny) * b)); } return k; };

    const shape = () => {
      const unit = Math.sqrt(ax * ay), gap = Math.max(4, Math.min(7, W * 0.0055));
      for (const c of cells) {
        const dx = wrap(c.x - cam.x, P), dy = wrap(c.y - cam.y, P), sx = small(dx), sy = small(dy);
        c.px = W / 2 + lens(dx, ax); c.py = H / 2 + lens(dy, ay); c.near = Math.sqrt(sx * sy);
        // It begins as an egg, and its neighbours cut it into shape.
        const rx = 1.02 * ax * sx * c.s, ry = 1.02 * ay * sy * c.s;
        c.poly.length = c.sides.length = 0;
        if (c.px < -rx * 2 || c.px > W + rx * 2 || c.py < -ry * 2 || c.py > H + ry * 2) continue;
        for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; c.poly.push(c.px + Math.cos(a) * rx, c.py + Math.sin(a) * ry); }
      }
      for (const c of cells) {
        if (!c.poly.length) continue;
        const r = 0.56 * unit * c.near * c.s;
        for (const o of cells) {
          if (o === c) continue;
          const dx = o.px - c.px, dy = o.py - c.py, d = Math.hypot(dx, dy) || 0.01, q = 0.56 * unit * o.near * o.s, t = (d * d + r * r - q * q) / (2 * d) - gap / 2;
          const nx = dx / d, ny = dy / d, lim = nx * c.px + ny * c.py + t, p = c.poly, out: number[] = [];
          let hit = false;
          for (let i = 0; i < p.length; i += 2) {
            const x = p[i]!, y = p[i + 1]!, j = (i + 2) % p.length, x2 = p[j]!, y2 = p[j + 1]!, a = nx * x + ny * y - lim, b = nx * x2 + ny * y2 - lim;
            if (a <= 0) out.push(x, y); else hit = true;
            if (a * b < 0) { const f = a / (a - b); out.push(x + (x2 - x) * f, y + (y2 - y) * f); }
          }
          if (hit) c.poly = out;
          if (!c.poly.length) break;
        }
        const p = c.poly;
        for (let i = 0; i < p.length; i += 2) {
          const j = (i + 2) % p.length, ex = p[j]! - p[i]!, ey = p[j + 1]! - p[i + 1]!, l = Math.hypot(ex, ey);
          if (l > 0.01) c.sides.push(ey / l, -ex / l, (ey * p[i]! - ex * p[i + 1]!) / l);
        }
      }
    };

    const trace = (p: number[], round: number) => {
      // Corners that are nearly one become one, or they would leave a kink.
      const q: number[] = [];
      for (let i = 0; i < p.length; i += 2) if (!q.length || Math.hypot(p[i]! - q[q.length - 2]!, p[i + 1]! - q[q.length - 1]!) > 1.5) q.push(p[i]!, p[i + 1]!);
      const n = q.length / 2;
      g.beginPath();
      if (n < 3) return;
      for (let i = 0; i < n; i++) {
        const a = ((i + n - 1) % n) * 2, b = i * 2, c = ((i + 1) % n) * 2, x = q[b]!, y = q[b + 1]!;
        const l1 = Math.hypot(q[a]! - x, q[a + 1]! - y), l2 = Math.hypot(q[c]! - x, q[c + 1]! - y), t1 = Math.min(0.5, round / l1), t2 = Math.min(0.5, round / l2);
        const sx = x + (q[a]! - x) * t1, sy = y + (q[a + 1]! - y) * t1;
        if (i) g.lineTo(sx, sy); else g.moveTo(sx, sy);
        g.quadraticCurveTo(x, y, x + (q[c]! - x) * t2, y + (q[c + 1]! - y) * t2);
      }
      g.closePath();
    };

    const words = (s: string, max: number) => {
      // Small print in at most three lines.
      const out: string[] = [];
      let line = "";
      for (const w of s.split(" ")) { const next = line ? `${line} ${w}` : w; if (line && wide(next, false) > max) { out.push(line); line = w; } else line = next; }
      out.push(line);
      return out.length > 3 ? null : out;
    };

    const letter = (c: Cell, fast: boolean) => {
      const p = c.poly, n = p.length / 2;
      let A = 0, x = 0, y = 0;
      for (let i = 0; i < n; i++) { const a = i * 2, b = ((i + 1) % n) * 2, k = p[a]! * p[b + 1]! - p[b]! * p[a + 1]!; A += k; x += (p[a]! + p[b]!) * k; y += (p[a + 1]! + p[b + 1]!) * k; }
      if (Math.abs(A) < 500) return;
      x /= 3 * A; y /= 3 * A;
      const b = c.kind === "home" ? c.rgb : color.get(c.group) ?? c.rgb, light = b[0] * 0.3 + b[1] * 0.59 + b[2] * 0.11 > 100, ink = light ? "#0c0c0e" : "#ffffff";
      g.fillStyle = ink;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      const say = (lines: string[], top: number, size: number) => { g.font = `600 ${size.toFixed(2)}px ${text}`; g.letterSpacing = `${(-0.01 * size).toFixed(2)}px`; lines.forEach((l, i) => g.fillText(l, x, top + size * (0.86 + i * 1.22))); };

      if (c.icon) {
        const k = fit(c, x, y, 0.74, 0.8) * 0.86, side = Math.min(k, 96);
        if (side < 5) return;
        const size = Math.min(16, side * 0.34), title = words(c.key === open?.key && c.note ? `${c.plain}. ${c.note}` : c.plain, 9), lines = title?.map((l) => l), show = size >= 9.5 && lines && fit(c, x, y, Math.max(...lines.map((l) => wide(l, false))) * size * 0.5, side * 0.5 + lines.length * size * 0.66) > 0.96;
        const h = side + (show ? size * (0.55 + lines.length * 1.22) : 0), top = y - h / 2;
        g.save(); g.translate(x - side / 2, top); g.scale(side / 24, side / 24); g.fill(c.icon, "evenodd"); g.restore();
        if (show) say(lines, top + side + size * 0.45, size);
        return;
      }
      // Of all ways to set the title, the one that gets the largest letters. It only changes its mind for a good reason.
      const all = split(c.title), low = 0.2;
      let best = 0, at = 0, tall = 1;
      for (let i = 0; i < all.length; i++) {
        const w = Math.max(...all[i]!.map((l) => wide(l, true)));
        for (const t of [1, 1.18, 1.36, 1.54]) { const fs = fit(c, x, y, w / 2, (all[i]!.length * 0.79 * t + (c.note ? low * 1.5 : 0)) / 2), v = fs * fs * t * (i === c.cut ? 1.18 : 1); if (v > best) { best = v; at = i; tall = t; } }
      }
      c.cut = at;
      c.tall += (tall - c.tall) * (fast ? 1 : 0.16);
      const lines = all[at]!, w = Math.max(...lines.map((l) => wide(l, true))), t = c.tall;
      const fs = Math.min(150, 0.83 * fit(c, x, y, w / 2, (lines.length * 0.79 * t + (c.note ? low * 1.5 : 0)) / 2));
      if (fs < 4) return;
      const size = Math.max(0, Math.min(16, Math.max(fs * low, Math.min(11.5, fs * 0.42))));
      const under = c.note && size >= 9.5 ? words(c.note, Math.max((w * fs) / size, 11)) : null;
      const high = lines.length * 0.79 * t * fs, uh = under ? size * (0.5 + under.length * 1.22) : 0;
      const show = under && fit(c, x, y, Math.max(...under.map((l) => wide(l, false))) * size * 0.5, (high + uh) / 2) > 0.98;
      const top = y - (high + (show ? uh : 0)) / 2;
      g.font = `900 ${fs.toFixed(2)}px ${face}`;
      g.letterSpacing = `${(-0.03 * fs).toFixed(2)}px`;
      lines.forEach((l, i) => { g.save(); g.translate(x, top + (i * 0.79 + 0.745) * t * fs); g.scale(1, t); g.fillText(l, 0, 0); g.restore(); });
      if (show) say(under, top + high + size * 0.35, size);
    };

    const draw = (fast = false) => {
      shape();
      g.fillStyle = ground;
      g.fillRect(0, 0, W, H);
      const unit = Math.sqrt(ax * ay);
      const one = (c: Cell) => {
        if (c.poly.length < 6) return;
        trace(c.poly, Math.max(3, unit * 0.17 * c.near * c.s));
        g.fillStyle = css(mix(c.rgb, dark, c.dim * 0.66));
        g.fill();
        g.globalAlpha = 1 - c.dim * 0.5;
        letter(c, fast);
        g.globalAlpha = 1;
      };
      for (const c of cells) if (c !== carried) one(c);
      if (carried) one(carried);
      if (carried && chip && goal !== carried.group) {
        const s = `Move to ${name.get(goal) ?? ""}`, col = color.get(goal) ?? WHITE;
        g.font = `650 14px ${text}`; g.letterSpacing = "-.14px"; g.textAlign = "center"; g.textBaseline = "middle";
        const w = g.measureText(s).width + 30, x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, chip.x)), y = Math.max(28, chip.y - 62);
        g.beginPath(); g.ellipse(x, y, w / 2 + 6, 20, 0, 0, Math.PI * 2); g.fillStyle = ground; g.fill();
        g.beginPath(); g.ellipse(x, y, w / 2 + 2, 16, 0, 0, Math.PI * 2); g.fillStyle = css(col); g.fill();
        g.fillStyle = col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11 > 112 ? "#0c0c0e" : "#fff"; g.fillText(s, x, y + 1);
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      let busy = cam.held || !!carried;
      if (cam.to) {
        for (const a of ["x", "y"] as const) { const v = a === "x" ? "vx" : "vy"; for (let i = 0; i < 3; i++) { cam[v] += (wrap(cam.to[a] - cam[a], P) * 78 - cam[v] * 16.5) * (dt / 3); cam[a] += cam[v] * (dt / 3); } }
        if (Math.abs(wrap(cam.to.x - cam.x, P)) + Math.abs(wrap(cam.to.y - cam.y, P)) < 0.0015 && Math.hypot(cam.vx, cam.vy) < 0.006) { cam.x = cam.to.x; cam.y = cam.to.y; cam.vx = cam.vy = 0; cam.to = null; } else busy = true;
      } else if (!cam.held) {
        cam.x += cam.vx * dt; cam.y += cam.vy * dt;
        const f = Math.exp(-dt * 3.4);
        cam.vx *= f; cam.vy *= f;
        if (Math.hypot(cam.vx, cam.vy) > 0.02) busy = true; else cam.vx = cam.vy = 0;
      }
      for (const c of cells) {
        const k = c === carried ? 500 : c.k, damp = 2 * Math.sqrt(k) * 0.86;
        for (let i = 0; i < 3; i++) {
          c.vx += (wrap(c.tx - c.x, P) * k - c.vx * damp) * (dt / 3); c.x += c.vx * (dt / 3);
          c.vy += (wrap(c.ty - c.y, P) * k - c.vy * damp) * (dt / 3); c.y += c.vy * (dt / 3);
        }
        const size = c.ts * (c === hover && !cam.held ? 1.07 : 1), e = 1 - Math.exp(-dt * 11);
        c.s += (size - c.s) * e;
        c.dim += (c.td - c.dim) * (1 - Math.exp(-dt * 14));
        const to = tint(c);
        c.rgb = mix(c.rgb, to, e);
        if (Math.abs(c.vx) + Math.abs(c.vy) > 0.004 || Math.abs(size - c.s) > 0.001 || Math.abs(c.td - c.dim) > 0.004 || Math.abs(to[0] - c.rgb[0]) + Math.abs(to[1] - c.rgb[1]) > 0.6) busy = true;
      }
      if (still.matches && !cam.held && !carried) { if (cam.to) { cam.x = cam.to.x; cam.y = cam.to.y; cam.to = null; } cam.vx = cam.vy = 0; for (const c of cells) { c.x = c.tx; c.y = c.ty; c.vx = c.vy = 0; c.s = c.ts; c.dim = c.td; c.rgb = tint(c); } }
      draw(still.matches);
      let near = cells[0]!;
      for (const c of cells) if (Math.hypot(c.px - W / 2, c.py - H / 2) < Math.hypot(near.px - W / 2, near.py - H / 2)) near = c;
      middle = near;
      raf = busy ? requestAnimationFrame(step) : 0;
      if (!raf) setAway(Math.hypot(wrap(cam.x, P), wrap(cam.y, P)) > 0.4 || !!open);
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };

    /** Works out where everything goes: for what is searched, what is open, and where all belongs. */
    const arrange = () => {
      const words = plain(query).split(/\s+/).filter(Boolean), held = new Set<Cell>(), found: Cell[] = [];
      for (const c of cells) {
        c.tx = c.hx; c.ty = c.hy; c.td = 0;
        c.ts = (c.kind === "item" ? 0.94 : c.kind === "hub" ? 1.24 : 1.42) * (c === open ? (c.kind === "item" ? 2 : 1.35) : 1);
      }
      if (words.length) {
        for (const c of cells) {
          const t = plain(c.title), all = plain(`${c.title} ${c.kind === "item" ? c.note : ""} ${c.kind === "item" ? name.get(c.group) ?? "" : ""}`);
          const hit = c.kind !== "home" && words.every((w) => all.split(/[^\p{L}\p{N}]+/u).some((x) => x.startsWith(w)));
          c.td = hit ? 0 : 1;
          c.ts *= hit ? 1 : 0.8;
          if (hit) { found.push(c); c.near = (t.startsWith(words[0]!) ? 0 : words.some((w) => t.includes(w)) ? 1 : 2) + (c.kind === "hub" ? -0.5 : 0); }
        }
        found.sort((a, b) => a.near - b.near);
        // The best ones in the middle, the rest in a spiral around them.
        const at = cam.to ?? cam;
        found.slice(0, 19).forEach((c, i) => { const r = i ? 1.28 * Math.sqrt(i) : 0, a = i * 2.39996 + 0.5; c.ts = i ? (i < 7 ? 1.3 : 1.1) : 1.7; c.tx = at.x + Math.cos(a) * r * (found.length > 1 ? 1 : 0); c.ty = at.y - 0.12 + Math.sin(a) * r * 0.9; held.add(c); });
        settle(cells, P, held, 40);
      } else {
        if (open) held.add(open);
        held.add(cells[0]!);
        settle(cells, P, held, open ? 30 : 0);
      }
      wake();
      return found.length;
    };

    const name2 = (c: Cell) => c.plain;
    const show = (c: Cell, go = true) => {
      const again = open === c;
      open = again || c.kind === "home" ? null : c;
      const was = { x: c.hx, y: c.hy };
      if (query) { query = ""; setQuery(""); }
      cam.to = was;
      arrange();
      setSaid([c.kind === "item" ? name2(c) : c.title, c.note, c.kind === "item" ? name.get(c.group) : ""].filter(Boolean).join(", "));
      const item = say.current.items.find((i) => i.id === c.key);
      if (item && !again && go) say.current.onOpen?.(item);
    };
    const put = (id: string, to: string, px: number, py: number) => {
      const c = cells.find((o) => o.key === id);
      if (!c) return;
      c.group = to; moved.current.set(c.key, to);
      for (const o of cells) { o.tx = o.hx; o.ty = o.hy; if (o.kind === "hub") o.note = say.current.count(cells.filter((i) => i.kind === "item" && i.group === o.group).length); }
      c.tx = px; c.ty = py;
      settle(cells, P, new Set([cells[0]!]), 50);
      keep();
      arrange();
      say.current.onMove?.(c.key, to);
    };
    const give = (c: Cell, group: string, x: number, y: number) => {
      const from = c.group, old = { x: c.hx, y: c.hy };
      put(c.key, group, x, y);
      setNote({ text: `${name2(c)} moved to ${name.get(group)}`, back: () => { api.current?.put(c.key, from, old.x, old.y); setNote(null); } });
    };
    const at = (x: number, y: number, not?: Cell | null) => cells.find((c) => c !== not && c.sides.length && fit(c, x, y, 1, 1) > 0) ?? null;
    const world = (x: number, y: number) => ({ x: cam.x + back(x - W / 2, ax), y: cam.y + back(y - H / 2, ay) });
    const spot = (e: { clientX: number; clientY: number }) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
    let drop = () => {};

    api.current = {
      put,
      find: (q) => { query = q; open = null; const n = arrange(); setSaid(q.trim() ? `${n} found` : ""); },
      home: () => { open = null; query = ""; setQuery(""); cam.to = { x: 0, y: 0 }; arrange(); },
      open: () => { if (middle) show(middle); },
      step: (x, y) => {
        // The nearest one that way.
        const from = middle;
        if (!from) return;
        let best: Cell | null = null, min = 1e9;
        for (const c of cells) { const dx = (c.px - from.px) / ax, dy = (c.py - from.py) / ay, along = dx * x + dy * y, off = Math.abs(dx * y - dy * x); if (c !== from && along > 0.15 && along + off * 2.2 < min) { min = along + off * 2.2; best = c; } }
        if (!best) return;
        open = null; cam.to = { x: best.tx, y: best.ty }; middle = best;
        if (!query) arrange(); else wake();
        setSaid([best.kind === "item" ? name2(best) : best.title, best.note].filter(Boolean).join(", "));
      },
      over: (e) => {
        if (e.pointerType === "touch" || cam.held || carried) return;
        const c = at(...spot(e));
        if (c !== hover) { hover = c; el.toggleAttribute("data-on", !!c); wake(); }
      },
      out: () => { if (hover) { hover = null; el.removeAttribute("data-on"); wake(); } },
      down: (e) => {
        if (e.button) return;
        drop();
        const id = e.pointerId, [x0, y0] = spot(e), c = at(x0, y0), t0 = e.timeStamp;
        let grip = world(x0, y0), pulled = false, px = x0, py = y0, pt = t0, vx = 0, vy = 0;
        el.setPointerCapture(id);
        cam.vx = cam.vy = 0;
        // Held still for a moment, it comes along.
        const hold = window.setTimeout(() => {
          if (!c || c.kind !== "item" || pulled) return;
          carried = c; hover = null; goal = c.group; chip = { x: px, y: py }; cam.to = null;
          c.ts *= 1.16;
          el.dataset.pull = "";
          navigator.vibrate?.(8);
          carry();
        }, 260);
        const carry = () => {
          if (!carried) return;
          const w = world(px, py);
          carried.tx = carried.x + wrap(w.x - carried.x, P); carried.ty = carried.y + wrap(w.y - carried.y, P);
          chip = { x: px, y: py };
          const under = at(px, py, carried) ?? cells.filter((o) => o !== carried && o.group).reduce((a, b) => (Math.hypot(a.px - px, a.py - py) < Math.hypot(b.px - px, b.py - py) ? a : b));
          if (under.group) goal = under.group;
          // At the rim the map comes along.
          const ex = px < 60 ? px - 60 : px > W - 60 ? px - W + 60 : 0, ey = py < 50 ? py - 50 : py > H - 50 ? py - H + 50 : 0;
          cam.vx = ex * 0.03; cam.vy = ey * 0.03;
          wake();
        };
        const move = (m: PointerEvent) => {
          if (m.pointerId !== id) return;
          const [x, y] = spot(m), dt = Math.max(1, m.timeStamp - pt);
          if (carried) { px = x; py = y; carry(); return; }
          if (!pulled) { if (Math.hypot(x - x0, y - y0) < 6) return; pulled = true; clearTimeout(hold); cam.held = true; cam.to = null; hover = null; el.dataset.pull = ""; grip = world(x, y); }
          const was = { x: cam.x, y: cam.y }, w = world(x, y);
          cam.x += grip.x - w.x; cam.y += grip.y - w.y;
          vx = vx * 0.6 + ((cam.x - was.x) / dt) * 400; vy = vy * 0.6 + ((cam.y - was.y) / dt) * 400;
          px = x; py = y; pt = m.timeStamp;
          wake();
        };
        const end = (m?: PointerEvent) => {
          if (m && m.pointerId !== id) return;
          clearTimeout(hold);
          el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end);
          drop = () => {};
          delete el.dataset.pull;
          if (carried) {
            const it = carried, to = goal;
            carried = chip = null; cam.vx = cam.vy = 0;
            if (m?.type === "pointerup" && to !== it.group) give(it, to, it.tx, it.ty); else arrange();
          } else if (pulled) { cam.held = false; const fast = m && m.timeStamp - pt < 80; cam.vx = fast ? vx : 0; cam.vy = fast ? vy : 0; } else if (m?.type === "pointerup" && c) show(c);
          wake();
        };
        drop = end;
        el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
      },
    };

    const size = () => {
      const r = box.current!, dpr = Math.min(2, devicePixelRatio || 1);
      W = r.clientWidth; H = r.clientHeight;
      if (!W || !H) return;
      el.width = W * dpr; el.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      // The far side of the map lies just outside the frame. On a narrow screen there is more of it outside.
      ax = Math.max((1.95 * W) / P, 128); ay = Math.max((1.95 * H) / P, 104);
      wake();
      if (!raf) draw(true);
    };
    const o = new ResizeObserver(size);
    o.observe(box.current!);
    size();
    void document.fonts?.ready.then(() => { widths.clear(); wake(); });
    if (was) arrange();
    return () => { o.disconnect(); cancelAnimationFrame(raf); drop(); api.current = null; kept.current = { cells, given, cam, open: open?.key ?? null, query }; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [what]);

  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 5200); return () => clearTimeout(t); }, [note]);
  const [last, setLast] = useState(note);
  if (note && note !== last) setLast(note);

  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); api.current?.step(d[0]!, d[1]!); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.current?.open(); }
    else if (e.key === "Escape") api.current?.home();
  };
  return (
    <div ref={box} className={className ? `pbb ${className}` : "pbb"} style={{ background: ground, "--ground": ground, ...style } as CSSProperties}>
      <style href="pebbles" precedence="default">{CSS}</style>
      <canvas ref={canvas} tabIndex={0} role="application" aria-label={`${label}. Arrow keys move, Enter opens.`} onKeyDown={key} onPointerDown={(e) => api.current?.down(e)} onPointerMove={(e) => api.current?.over(e)} onPointerLeave={() => api.current?.out()} />
      <div className="pbb-m" data-off={note ? undefined : ""}><span>{last?.text}</span>{last?.back ? <button type="button" onClick={last.back}>Undo</button> : null}</div>
      <input className="pbb-q" type="search" aria-label={placeholder} placeholder={placeholder} value={query} autoComplete="off" spellCheck={false} onChange={(e) => { setQuery(e.target.value); api.current?.find(e.target.value); }} onKeyDown={(e) => { if (e.key === "Escape") { setQuery(""); api.current?.find(""); } else if (e.key === "Enter") api.current?.open(); }} />
      <button type="button" className="pbb-b" data-off={away ? undefined : ""} onClick={() => api.current?.home()}>Back</button>
      <span className="pbb-v" role="status">{said}</span>
    </div>
  );
}

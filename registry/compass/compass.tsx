"use client";

/**
 * Compass: a button that opens into a ring of tools. Press, pull towards one and let go. Keep pulling and its actions come out behind it.
 *
 * The idea comes from Volvelle on beUI (beui.dev). This is an independent version of it.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type CompassAction = { id: string; label: string; value?: string; note?: string };
export type CompassTool = {
  id: string;
  label: string;
  /** An svg, 24 by 24. Its parent gets data-on while the tool is chosen, and var(--cut) is the colour behind it. */
  icon: ReactNode;
  /** Colour of the highlight while this tool is chosen. White has to be readable on it. */
  color?: string;
  /** One letter that picks this tool while the ring is open. */
  hotkey?: string;
  /** The large text in the middle. */
  value?: string;
  /** The small text below it. */
  note?: string;
  /** Up to four, shown when you pull further out. */
  actions?: CompassAction[];
};
export type CompassProps = {
  /** Up to eight or so, with short names. */
  tools: CompassTool[];
  /** The id of the tool shown on the button. Leave it out and the button remembers the last one itself. */
  value?: string;
  /** The tool shown at first when value is left out. */
  defaultValue?: string;
  /** Called with the tool, and with the action if one was chosen. */
  onPick?: (tool: string, action?: string) => void;
  /** Shown in the middle before anything is chosen. */
  ask?: string;
  /** Name of the button, read out by screen readers. */
  label?: string;
  /** Lets the space bar open it from anywhere on the page, not only while it is focused or pointed at. */
  anywhere?: boolean;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const HUB = 89, IN = 96, OUT = 156, BULGE = 10, IN2 = 171, OUT2 = 201, EDGE = 220, PILL = 54, SWING = 46;
const CSS = `
.cps{position:relative;display:inline-block;height:54px;color:var(--cps-i);font-size:17px;line-height:1.2;letter-spacing:-.01em;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--fill:color-mix(in srgb,var(--cps-i) 11%,var(--cps-p));--cut:var(--fill)}
.cps *{box-sizing:border-box}.cps[data-open]{z-index:60}
.cps-n{display:flex;align-items:center;gap:10px;height:54px;padding:0 12px 0 18px;font-weight:650;white-space:nowrap}
.cps-n svg{width:24px;height:24px;display:block;flex:none}
.cps-n .cps-o{width:30px;height:30px;margin-left:4px}.cps-o circle{fill:var(--cps-p)}.cps-o path{fill:var(--cps-a)}.cps-o path+path{fill:color-mix(in srgb,var(--cps-i) 30%,var(--cps-p))}
.cps-z{visibility:hidden}
.cps-b{position:absolute;left:50%;top:50%;translate:-50% -50%;width:100%;height:54px;padding:0;border:0;border-radius:27px;background:var(--fill);color:inherit;font:inherit;letter-spacing:inherit;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent}
.cps-b:focus-visible{outline:2.500px solid var(--cps-i);outline-offset:3px}
.cps-h{position:absolute;inset:0;overflow:hidden;border-radius:inherit}
.cps-k{position:absolute;left:50%;top:50%;width:0;height:0}
.cps-c{position:absolute;left:0;top:0;translate:-50% -50%;transform-origin:50% calc(50% + 200px);white-space:nowrap;text-align:center;will-change:rotate}
.cps-c b{display:block;font-size:38px;line-height:1.05;font-weight:700;letter-spacing:-.045em}.cps-c i{display:block;font-style:normal;font-size:15px;font-weight:500;margin-top:5px;opacity:.72}
.cps-c strong{display:block;font-size:21px;font-weight:650;letter-spacing:-.03em}
.cps-w{position:absolute;left:50%;top:50%;width:1px;height:1px;overflow:visible;display:none;touch-action:none;cursor:pointer}
.cps-w text{font-weight:600;text-anchor:middle;fill:currentColor;pointer-events:none}.cps-w g{pointer-events:none}
.cps-1 .cps-p{fill:var(--fill)}.cps-p{transition:fill .28s}.cps-2{color:var(--cps-t);--cut:var(--cps-a)}.cps-2 .cps-p{fill:var(--cps-a)}
.cps-x{fill:none;stroke:var(--cps-i);stroke-width:1.300;stroke-linecap:round;opacity:.42}
.cps-s{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.cps *{transition:none!important;animation:none!important}}
`;

type Spring = { x: number; v: number };
type Slide = { slot: number; key: string; tool: number; act: number };
type Pos = { open: boolean; tool: number; act: number };
const spring = (x = 0): Spring => ({ x, v: 0 });
const RAD = Math.PI / 180;
const n2 = (v: number) => Math.round(v * 100) / 100;
const mod = (v: number, m = 360) => ((v % m) + m) % m;
const at = (r: number, a: number) => `${n2(r * Math.sin(a * RAD))} ${n2(-r * Math.cos(a * RAD))}`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };

/** A piece of a ring with round corners. The gap to its neighbours is as wide inside as outside. */
function piece(r0: number, r1: number, a0: number, a1: number, gap: number, corner: number) {
  const inset = (r: number) => gap / 2 / r / RAD, span = (r: number) => (a1 - a0 - 2 * inset(r)) * RAD * r;
  if (span(r0) < 1 || r1 - r0 < 1) return "";
  const c = Math.min(corner, (r1 - r0) / 2, span(r1) / 2), k = Math.min(corner * 0.75, (r1 - r0) / 2, span(r0) / 2);
  const co = c / r1 / RAD, ki = k / r0 / RAD, o0 = a0 + inset(r1), o1 = a1 - inset(r1), i0 = a0 + inset(r0), i1 = a1 - inset(r0), big = a1 - a0 > 180 ? 1 : 0;
  return `M${at(r1, o0 + co)}A${n2(r1)} ${n2(r1)} 0 ${big} 1 ${at(r1, o1 - co)}Q${at(r1, o1)} ${at(r1 - c, a1 - inset(r1 - c))}L${at(r0 + k, a1 - inset(r0 + k))}Q${at(r0, i1)} ${at(r0, i1 - ki)}A${n2(r0)} ${n2(r0)} 0 ${big} 0 ${at(r0, i0 + ki)}Q${at(r0, i0)} ${at(r0 + k, a0 + inset(r0 + k))}L${at(r1 - c, a0 + inset(r1 - c))}Q${at(r1, o0)} ${at(r1, o0 + co)}Z`;
}
const slice = (a: number, b: number) => (b - a < 0.3 ? "M0 0" : b - a >= 359 ? "M-300-300H300V300H-300Z" : `M0 0L${at(300, a)}A300 300 0 ${b - a > 180 ? 1 : 0} 1 ${at(300, b)}Z`);
/** The line a word stands on. In the lower half it runs the other way, so that no word is upside down. */
const line = (r: number, a: number, size: number, flip: boolean) => { const R = r + (flip ? 0.35 : -0.35) * size; return flip ? `M${at(R, a + 80)}A${n2(R)} ${n2(R)} 0 0 0 ${at(R, a - 80)}` : `M${at(R, a - 80)}A${n2(R)} ${n2(R)} 0 0 1 ${at(R, a + 80)}`; };

const WEIGHT = [1.9, 1.2, 0.85, 0.7, 0.65];
const away = (i: number, j: number, n: number) => Math.min(mod(i - j, n), mod(j - i, n));
/** How wide each tool should be, and where the first one starts. The chosen one grows around its own place. */
function plan(n: number, tool: number) {
  const w = Array.from({ length: n }, (_, i) => (tool < 0 ? 1 : WEIGHT[Math.min(4, away(i, tool, n))]!)), sum = w.reduce((a, b) => a + b, 0);
  let before = 0;
  for (let i = 0; i < tool; i++) before += w[i]!;
  return { w, sum, start: tool < 0 ? 0 : ((tool + 0.5) / n - (before + w[tool]! / 2) / sum) * 360 };
}
const home = (i: number, n: number) => ((i + 0.5) / n) * 360;
const flips = (i: number, n: number) => { const a = home(i, n); return a > 90.5 && a < 269.5; };

/** The front edge of the highlight runs ahead, the back edge follows. */
const pull = (d: number): [number, number] => (d > 0 ? [820, 49] : d < 0 ? [330, 33] : [620, 45]);

type Live = { tools: CompassTool[]; onPick: (tool: string, action?: string) => void; anywhere: boolean; now: number };

function engine(root: HTMLElement, live: { current: Live }, tell: (p: Pos) => void, slides: (s: Slide[]) => void) {
  const btn = root.querySelector<HTMLElement>(".cps-b")!, wheel = root.querySelector<SVGSVGElement>(".cps-w")!, k = root.querySelector<HTMLElement>(".cps-k")!, sizer = root.querySelector<HTMLElement>(".cps-z")!;
  const still = matchMedia("(prefers-reduced-motion:reduce)");
  let pos: Pos = { open: false, tool: -1, act: -1 }, list: Slide[] = [{ slot: 0, key: "pill", tool: -1, act: -1 }], slot = 0;
  let raf = 0, last = 0, busy = false, angle = 0, S = 1, spot = 0, spot2 = 0, dir = 1, dir2 = 1, size: { l: number; a: number[] }[] = [];
  let w: Spring[] = [], on: Spring[] = [], out: Spring[] = [];
  const open = spring(), sweep = spring(80), start = spring(), lo = spring(), hi = spring(), lo2 = spring(), hi2 = spring(), strip = spring(), dx = spring(), dy = spring(), to = { x: 0, y: 0 };
  const all = <E extends Element>(q: string) => [...wheel.querySelectorAll<E>(q)];

  const measure = () => {
    const c = document.createElement("canvas").getContext("2d")!, f = getComputedStyle(root).fontFamily;
    const wide = (t: string, s: number) => { c.font = `600 ${s}px ${f}`; return c.measureText(t).width; };
    size = live.current.tools.map((t) => ({ l: wide(t.label, 17), a: (t.actions ?? []).map((a) => wide(a.label, 16)) }));
  };
  /** Where the actions of a tool lie, around angle a. */
  const spans = (i: number, a: number) => {
    const n = live.current.tools.length, ws = size[i]!.a.map((v) => (Math.max(v, 26) + 36) / 186 / RAD), sum = ws.reduce((x, y) => x + y, 0), f = flips(i, n);
    let c = 0;
    return ws.map((v) => { const p = c; c += v; return f ? [a + sum / 2 - p - v, a + sum / 2 - p] as const : [a - sum / 2 + p, a - sum / 2 + p + v] as const; });
  };

  const step = (s: Spring, goal: number, stiff: number, damp: number, dt: number) => {
    if (still.matches) { s.x = goal; s.v = 0; return; }
    const m = Math.max(1, Math.ceil(dt / 0.004)), h = dt / m;
    for (let i = 0; i < m; i++) { s.v += (stiff * (goal - s.x) - damp * s.v) * h; s.x += s.v * h; }
    if (Math.abs(goal - s.x) > 0.002 * Math.max(1, Math.abs(goal)) || Math.abs(s.v) > 0.02) busy = true; else { s.x = goal; s.v = 0; }
  };

  const frame = (now: number) => {
    const dt = clamp((now - last) / 1000, 0.001, 0.034), tools = live.current.tools, n = tools.length, P = plan(n, pos.tool), o = pos.open;
    last = now; busy = false;
    step(open, o ? 1 : 0, o ? 430 : 460, o ? 35 : 42, dt); step(sweep, o ? 360 : 80, o ? 185 : 420, o ? 25 : 41, dt); step(start, P.start, 420, 38, dt);
    step(dx, o ? to.x : 0, 430, 40, dt); step(dy, o ? to.y : 0, 430, 40, dt); step(strip, slot, 330, 30, dt);
    for (let i = 0; i < n; i++) { step(w[i]!, P.w[i]!, 420, 38, dt); step(on[i]!, i === pos.tool ? 1 : 0, 420, 36, dt); step(out[i]!, i === pos.tool && pos.act >= 0 ? 1 : 0, 520, 40, dt); }

    // The hub, and the words that swing through it.
    const q = open.x, s = 1 + (S - 1) * clamp(q, 0, 1), pw = sizer.offsetWidth, W = pw + (2 * HUB * S - pw) * q, H = PILL + (2 * HUB * S - PILL) * q;
    btn.style.width = `${n2(W)}px`; btn.style.height = `${n2(H)}px`; btn.style.borderRadius = `${n2(Math.min(W, H) / 2)}px`;
    btn.style.transform = `translate(${n2(dx.x)}px,${n2(dy.x)}px)`; k.style.scale = String(n2(s * 100) / 100);
    for (const e of k.children as unknown as HTMLElement[]) { const d = Number(e.dataset.slot) - strip.x; e.style.visibility = Math.abs(d) < 1.15 ? "visible" : "hidden"; e.style.rotate = `${n2(d * SWING)}deg`; }

    // The ring.
    const grow = 0.6 + 0.4 * q, F = sweep.x / 360, sum = w.reduce((a, b) => a + b.x, 0), r0 = IN * grow, bounds: number[] = [];
    let c = 0;
    for (let i = 0; i <= n; i++) { bounds.push((start.x + (c / sum) * 360) * F); c += w[i]?.x ?? 0; }
    const mid = (i: number) => (bounds[i]! + bounds[i + 1]!) / 2;
    if (pos.tool >= 0) { step(lo, bounds[pos.tool]! + spot * 360, ...pull(-dir), dt); step(hi, bounds[pos.tool + 1]! + spot * 360, ...pull(dir), dt); }
    else { const m = (lo.x + hi.x) / 2; step(lo, m, 420, 40, dt); step(hi, m, 420, 40, dt); }
    const act = pos.tool >= 0 && pos.act >= 0 ? spans(pos.tool, mid(pos.tool))[pos.act] : undefined;
    if (act) { step(lo2, act[0] + spot2 * 360, ...pull(-dir2), dt); step(hi2, act[1] + spot2 * 360, ...pull(dir2), dt); }
    else { const m = (lo2.x + hi2.x) / 2; step(lo2, m, 460, 42, dt); step(hi2, m, 460, 42, dt); }

    wheel.style.transform = `translate(${n2(dx.x)}px,${n2(dy.x)}px) scale(${n2(s * 1000) / 1000})`; wheel.style.opacity = String(n2(clamp(q * 3 - 0.25, 0, 1)));
    all<SVGPathElement>("[data-cut]").forEach((e, i) => e.setAttribute("d", i ? slice(lo2.x, hi2.x) : slice(lo.x, hi.x)));
    for (let i = 0; i < n; i++) {
      const g = on[i]!.x, a = mid(i), f = flips(i, n), sg = f ? -1 : 1, r1 = (OUT + BULGE * g) * grow, r = (r0 + r1) / 2, d = piece(r0, r1, bounds[i]!, bounds[i + 1]!, 5, 17), lab = size[i]!.l;
      const ia = a - (sg * g * (lab / 2 + 5)) / r / RAD, la = a + (sg * 17) / r / RAD, seen = g > 0.02;
      for (const e of all<SVGPathElement>(`[data-p="${i}"]`)) e.setAttribute("d", d);
      for (const e of all<SVGGElement>(`[data-i="${i}"]`)) { e.setAttribute("transform", `translate(${at(r, ia)}) scale(${n2(clamp(q * 1.3 - 0.3, 0, 1))})`); e.toggleAttribute("data-on", i === pos.tool); }
      if (seen) wheel.querySelector(`[data-l="${i}"]`)!.setAttribute("d", line(r, la, 17, f));
      for (const e of all<SVGTextElement>(`[data-t="${i}"]`)) { e.style.display = seen ? "" : "none"; if (seen) { e.style.letterSpacing = `${n2(Math.min(0, g - 1) * 9)}px`; e.style.opacity = String(n2(clamp(g * 1.7 - 0.6, 0, 1))); } }
      const u = out[i]!.x, outs = tools[i]!.actions?.length ? spans(i, a) : [], x0 = r1 + 5, x1 = x0 + (OUT2 - IN2) * u;
      outs.forEach(([b0, b1], j) => {
        const key = `${i}-${j}`, show = u > 0.04, path = show ? piece(x0, x1, b0, b1, 5, 13) : "";
        for (const e of all<SVGPathElement>(`[data-q="${key}"]`)) e.setAttribute("d", path);
        if (show) wheel.querySelector(`[data-m="${key}"]`)!.setAttribute("d", line((x0 + x1) / 2, (b0 + b1) / 2, 16, f));
        for (const e of all<SVGTextElement>(`[data-u="${key}"]`)) { e.style.display = show ? "" : "none"; if (show) { e.style.letterSpacing = `${n2(Math.min(0, u - 1) * 8)}px`; e.style.opacity = String(n2(clamp(u * 2 - 1, 0, 1))); } }
      });
    }

    // The marks around it lean out of the way.
    let ticks = "";
    for (let i = 0; i < n; i++) for (let j = 0; j < 10; j++) {
      const a = bounds[i]! + ((bounds[i + 1]! - bounds[i]!) * j) / 10;
      let push = 0, far = 0, near = 0;
      for (let m = 0; m < n; m++) {
        const g = on[m]!.x, u = out[m]!.x;
        if (g < 0.01 && u < 0.01) continue;
        const d = Math.abs(mod(a - mid(m) + 180) - 180), half = (bounds[m + 1]! - bounds[m]!) / 2, half2 = size[m]!.a.reduce((x, y) => x + (Math.max(y, 26) + 36) / 186 / RAD, 0) / 2;
        push = Math.max(push, g * smooth(1 - (d - half) / 16)); far = Math.max(far, u * smooth(1 - (d - half2 - 2) / 9)); near = Math.max(near, g * Math.exp(-((d / 42) ** 2)));
      }
      const r = (OUT + 9) * grow + push * 10 + far * 36;
      ticks += `M${at(r, a)}L${at(r + (j ? 4.5 : 8) + near * 4.5, a)}`;
    }
    wheel.querySelector("[data-x]")!.setAttribute("d", ticks);

    if (busy) { raf = requestAnimationFrame(frame); return; }
    raf = 0;
    if (list.length > 1) { list = list.filter((v) => v.slot === slot); slides(list); }
    if (!o) { wheel.style.display = "none"; btn.style.width = btn.style.height = btn.style.borderRadius = btn.style.transform = ""; }
  };
  const wake = () => { if (!raf) { last = performance.now() - 8; raf = requestAnimationFrame(frame); } };

  const go = (next: Pos, a?: number) => {
    const n = live.current.tools.length, was = pos;
    if (was.open === next.open && was.tool === next.tool && was.act === next.act) return;
    const turn = next.tool >= 0 && was.tool >= 0 && next.tool !== was.tool ? (mod(next.tool - was.tool, n) <= n / 2 ? 1 : -1) : 0;
    if (next.open && !was.open) {
      measure(); wheel.style.display = "block";
      if (w.length !== n || !raf) { w = Array.from({ length: n }, () => spring(1)); on = w.map(() => spring()); out = w.map(() => spring()); start.x = start.v = 0; lo.x = hi.x = lo2.x = hi2.x = lo.v = hi.v = lo2.v = hi2.v = 0; }
      const r = root.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = innerHeight, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      S = clamp(Math.min(vw, vh) / (2 * EDGE), 0.66, 1);
      const m = EDGE * S; to.x = 2 * m >= vw ? vw / 2 - cx : clamp(cx, m, vw - m) - cx; to.y = 2 * m >= vh ? vh / 2 - cy : clamp(cy, m, vh - m) - cy;
    }
    if (next.tool >= 0 && next.tool !== was.tool) {
      const h = home(next.tool, n), p = a ?? h;
      if (hi.x - lo.x < 1) { lo.x = hi.x = p; lo.v = hi.v = 0; dir = 0; spot = Math.round((p - h) / 360); } else { const c = (lo.x + hi.x) / 2; spot = Math.round((c - h) / 360); dir = h + spot * 360 > c ? 1 : -1; }
    }
    if (next.act >= 0 && (next.act !== was.act || next.tool !== was.tool)) {
      const h0 = home(next.tool, n), b = spans(next.tool, h0)[next.act]!, h = (b[0] + b[1]) / 2, p = a ?? h;
      if (hi2.x - lo2.x < 1) { lo2.x = hi2.x = h + (mod(p - h + 180) - 180) * 0.6; lo2.v = hi2.v = 0; dir2 = 0; spot2 = 0; } else { const c = (lo2.x + hi2.x) / 2; spot2 = Math.round((c - h) / 360); dir2 = h + spot2 * 360 > c ? 1 : -1; }
    }
    const key = !next.open ? "pill" : next.tool < 0 ? "ask" : `${next.tool}/${next.act}`;
    const ahead = next.open !== was.open ? next.open : turn ? turn > 0 : next.tool !== was.tool ? next.tool >= 0 : next.act > was.act;
    const seen = list.filter((v) => Math.abs(v.slot - strip.x) < 1), same = seen.find((v) => v.key === key);
    if (same) { slot = same.slot; list = seen; }
    else { slot = ahead ? Math.max(...seen.map((v) => v.slot)) + 1 : Math.min(...seen.map((v) => v.slot)) - 1; list = [...seen, { slot, key, tool: next.tool, act: next.act }]; }
    const hue = live.current.tools[next.tool]?.color;
    if (hue) { root.style.setProperty("--cps-a", hue); root.style.setProperty("--cps-t", "#ffffff"); }
    pos = next; slides(list); tell(next); wake();
  };

  /** What lies in the direction of the pointer. */
  const aim = (x: number, y: number, held: boolean) => {
    const r = root.getBoundingClientRect(), px = (x - r.left - r.width / 2 - to.x) / S, py = (y - r.top - r.height / 2 - to.y) / S, d = Math.hypot(px, py), n = live.current.tools.length;
    angle = mod(Math.atan2(px, -py) / RAD);
    if (d < (pos.tool < 0 ? IN - 2 : IN - 9) || (!held && d > OUT2 + 26)) return { d, tool: -1, act: -1 };
    const near = (i: number) => { const h = home(i, n), b = spans(i, h), p = h + mod(angle - h + 180) - 180; let best = -1, gap = 1e9; b.forEach(([u, v], j) => { const g = p < u ? u - p : p > v ? p - v : 0; if (g < gap) { gap = g; best = j; } }); return { best, gap }; };
    if (pos.act >= 0 && d > OUT + BULGE) { const m = near(pos.tool); if (m.gap < 7) return { d, tool: pos.tool, act: m.best }; }
    const P = plan(n, pos.tool); let left = mod(angle - P.start) / 360 * P.sum, tool = 0;
    while (tool < n - 1 && left >= P.w[tool]!) left -= P.w[tool++]!;
    return { d, tool, act: d > OUT + BULGE ? near(tool).best : -1 };
  };
  return {
    get pos() { return pos; }, go, aim, btn,
    move(x: number, y: number, held: boolean) { const m = aim(x, y, held); go({ open: true, tool: m.tool, act: m.act }, angle); return m; },
    pick() { const t = live.current.tools[pos.tool], a = t?.actions?.[pos.act]; go({ open: false, tool: -1, act: -1 }); if (t) live.current.onPick(t.id, a?.id); },
    close() { go({ open: false, tool: -1, act: -1 }); const hue = live.current.tools[live.current.now]?.color; if (hue) root.style.setProperty("--cps-a", hue); },
    stop() { cancelAnimationFrame(raf); },
  };
}

export function Compass({ tools, value, defaultValue, onPick, ask = "Where to?", label = "Tools", anywhere = false, ink = "#141416", paper = "#ffffff", accent, className, style }: CompassProps) {
  const root = useRef<HTMLDivElement>(null), eng = useRef<ReturnType<typeof engine> | null>(null), live = useRef<Live>({ tools, onPick: () => {}, anywhere, now: 0 });
  const [mine, setMine] = useState(defaultValue), found = tools.findIndex((t) => t.id === (value ?? mine)), nowAt = Math.max(0, found);
  const hand = useRef({ down: false, fresh: false, moved: false, over: false, space: 0 });
  const [pos, setPos] = useState<Pos>({ open: false, tool: -1, act: -1 });
  const [list, setList] = useState<Slide[]>([{ slot: 0, key: "pill", tool: -1, act: -1 }]);
  const id = useId().replace(/[^\w-]/g, "");
  useEffect(() => { live.current = { tools, onPick: (t, a) => { setMine(t); onPick?.(t, a); }, anywhere, now: nowAt }; }, [tools, onPick, anywhere, nowAt]);

  useEffect(() => {
    const e = engine(root.current!, live, setPos, setList), h = hand.current;
    eng.current = e;
    const own = (t: EventTarget | null) => t instanceof Node && e.btn.contains(t);
    const move = (v: globalThis.PointerEvent) => { if (!e.pos.open || !(h.down || h.space || v.pointerType === "mouse")) return; if (e.move(v.clientX, v.clientY, h.down || h.space > 0).tool >= 0) h.moved = true; };
    const down = (v: globalThis.PointerEvent) => { if (!e.pos.open || own(v.target)) return; if (e.aim(v.clientX, v.clientY, true).d > OUT2 + 26) return e.close(); h.down = true; h.fresh = false; e.move(v.clientX, v.clientY, true); };
    const up = () => { if (!h.down) return; h.down = false; if (!e.pos.open) return; if (e.pos.tool >= 0) e.pick(); else if (h.fresh && !h.moved) h.fresh = false; else e.close(); };
    const stop = () => { h.down = false; h.space = 0; e.close(); };
    const typing = () => { const a = document.activeElement; return a instanceof HTMLElement && a !== e.btn && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(a.tagName)); };
    const key = (v: globalThis.KeyboardEvent) => {
      if (v.key !== " " || v.ctrlKey || v.metaKey || v.altKey) return;
      const mine = document.activeElement === e.btn;
      if (!mine && !e.pos.open && (typing() || !(h.over || live.current.anywhere))) return;
      v.preventDefault();
      if (v.repeat) return;
      if (!e.pos.open) { h.space = performance.now(); h.moved = false; e.btn.focus({ preventScroll: true }); e.go({ open: true, tool: h.over ? -1 : live.current.now, act: -1 }); } else if (!h.space) { if (e.pos.tool >= 0) e.pick(); else e.close(); }
    };
    const let_ = (v: globalThis.KeyboardEvent) => { if (v.key !== " " || (!h.space && document.activeElement !== e.btn)) return; v.preventDefault(); const was = h.space; h.space = 0; if (was && e.pos.open && h.moved) { if (e.pos.tool >= 0) e.pick(); else e.close(); } };
    addEventListener("pointermove", move); addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", stop); addEventListener("blur", stop); addEventListener("keydown", key); addEventListener("keyup", let_);
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", stop); removeEventListener("blur", stop); removeEventListener("keydown", key); removeEventListener("keyup", let_); e.stop(); eng.current = null; };
  }, []);

  const press = (e: PointerEvent) => {
    const g = eng.current, h = hand.current;
    if (!g || e.button) return;
    h.down = true; h.fresh = !g.pos.open; h.moved = false;
    if (!g.pos.open) g.go({ open: true, tool: -1, act: -1 });
  };
  const keys = (e: KeyboardEvent) => {
    const g = eng.current;
    if (!g) return;
    const { open, tool, act } = g.pos, n = tools.length, acts = tools[tool]?.actions?.length ?? 0;
    if (e.key === "Enter") { e.preventDefault(); if (e.repeat) return; if (!open) g.go({ open: true, tool: nowAt, act: -1 }); else if (tool >= 0) g.pick(); else g.close(); return; }
    if (!open) return;
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); g.close(); } else if (e.key === "Tab") g.close();
    else if (by) { e.preventDefault(); g.go({ open, tool: tool < 0 ? (by > 0 ? 0 : n - 1) : (tool + by + n) % n, act: -1 }); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const m = acts + 1, d = e.key === "ArrowDown" ? 1 : -1; g.go(tool < 0 ? { open, tool: nowAt, act: -1 } : { open, tool, act: ((act + 1 + d + m) % m) - 1 }); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { const i = tools.findIndex((t) => t.hotkey?.toLowerCase() === e.key.toLowerCase()); if (i >= 0) { e.preventDefault(); g.go({ open, tool: i, act: -1 }); g.pick(); } }
  };

  const now = tools[nowAt]!, tool = tools[pos.tool], act = tool?.actions?.[pos.act];
  const pill = <>{now.icon}<span>{now.label}</span><svg className="cps-o" viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" /><g transform={`rotate(${n2(home(nowAt, tools.length))} 15 15)`}><path d="M15 4l4.500 11h-9z" /><path d="M15 26l4.500-11h-9z" /></g></svg></>;
  const layer = (top: boolean) => (
    <g className={top ? "cps-2" : "cps-1"}>
      <g clipPath={top ? `url(#${id}b)` : undefined}>{tools.map((t, i) => t.actions?.map((a, j) => <g key={t.id + a.id}><path className="cps-p" data-q={`${i}-${j}`} /><text data-u={`${i}-${j}`} fontSize="16"><textPath href={`#${id}m${i}-${j}`} startOffset="50%">{a.label}</textPath></text></g>))}</g>
      <g clipPath={top ? `url(#${id}a)` : undefined}>{tools.map((t, i) => <g key={t.id}><path className="cps-p" data-p={i} /><g data-i={i}><svg x="-12" y="-12" width="24" height="24" viewBox="0 0 24 24" overflow="visible">{t.icon}</svg></g><text data-t={i} fontSize="17"><textPath href={`#${id}l${i}`} startOffset="50%">{t.label}</textPath></text></g>)}</g>
    </g>
  );
  return (
    <div ref={root} className={`cps${className ? ` ${className}` : ""}`} data-open={pos.open || undefined} style={{ "--cps-i": ink, "--cps-p": paper, "--cps-a": now.color ?? accent ?? ink, "--cps-t": now.color ? "#ffffff" : paper, ...style } as CSSProperties}>
      <style href="aceternal-compass" precedence="default">{CSS}</style>
      <div className="cps-n cps-z" aria-hidden>{pill}</div>
      <svg className="cps-w" aria-hidden>
        <defs>
          <clipPath id={`${id}a`}><path data-cut="" /></clipPath><clipPath id={`${id}b`}><path data-cut="" /></clipPath>
          {tools.map((t, i) => <g key={t.id}><path id={`${id}l${i}`} data-l={i} />{t.actions?.map((a, j) => <path key={a.id} id={`${id}m${i}-${j}`} data-m={`${i}-${j}`} />)}</g>)}
        </defs>
        <circle r={OUT2 + 24} fill="transparent" /><path className="cps-x" data-x="" />
        {layer(false)}{layer(true)}
      </svg>
      <button type="button" className="cps-b" aria-label={`${label}: ${now.label}`} aria-haspopup="menu" aria-expanded={pos.open} onPointerDown={press} onKeyDown={keys} onPointerEnter={() => { hand.current.over = true; }} onPointerLeave={() => { hand.current.over = false; }} onClick={(e) => { const g = eng.current; if (e.detail === 0 && g) { if (g.pos.open) g.close(); else g.go({ open: true, tool: nowAt, act: -1 }); } }}>
        <span className="cps-h" aria-hidden><span className="cps-k">{list.map((s) => {
          const t = tools[s.tool], a = t?.actions?.[s.act], big = a ? a.value ?? a.label : t?.value ?? t?.label, small = a ? a.note : t?.note;
          return <span key={s.slot} data-slot={s.slot} className="cps-c" style={{ visibility: s.slot ? "hidden" : undefined }}>{s.key === "pill" ? <span className="cps-n">{pill}</span> : t ? <><b>{big}</b>{small && <i>{small}</i>}</> : <strong>{ask}</strong>}</span>;
        })}</span></span>
      </button>
      {pos.open && (
        <div className="cps-s" role="menu" aria-label={label}>
          {tools.map((t, i) => (
            <div key={t.id} role="group" aria-label={t.label}>
              {[-1, ...(t.actions ?? []).map((_, j) => j)].map((j) => { const a = t.actions?.[j]; return <button key={j} type="button" role="menuitem" tabIndex={-1} onClick={() => { const g = eng.current; if (g) { g.go({ open: true, tool: i, act: j }); g.pick(); g.btn.focus({ preventScroll: true }); } }}>{[a ? `${t.label}, ${a.label}` : t.label, (a ?? t).value, (a ?? t).note].filter(Boolean).join(" ")}</button>; })}
            </div>
          ))}
        </div>
      )}
      <span className="cps-s" role="status">{pos.open ? (tool ? `${tool.label}${act ? `, ${act.label}` : ""}. ${[act ? act.value : tool.value, act ? act.note : tool.note].filter(Boolean).join(" ")}` : ask) : ""}</span>
    </div>
  );
}

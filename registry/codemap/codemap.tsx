"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

/*
  CodeMap: a whole repository seen from above, with the agents at work in it. Every file is there, line by line.
  Follow an agent, or open a file, and the map comes closer until the code can be read. One canvas, React only.
*/

export type CodeFile = { path: string; code: string };
export type CodeAgent = { id: string; name: string; color?: string };
export type CodeTask =
  | { file: string; kind: "read" | "remove"; /** First line, from 0. */ line: number; lines: number }
  | { file: string; kind: "write" | "edit"; /** First line, from 0. */ line: number; code: string };

export type CodeMapProps = {
  /** Name of the repository. */
  name: string;
  /** Every file, as { path, code }. Read once. Give the map a new key to show another repository. */
  files: CodeFile[];
  /** Who is at work. A colour is optional. Read once. */
  agents: CodeAgent[];
  /** Asked whenever an agent is free. Return null and it is asked again a little later. */
  next: (agent: string) => CodeTask | null;
  /** Light or dark. It can change at any time. */
  theme?: "light" | "dark";
  /** Height of the map itself, in px. */
  height?: number;
  /** Stops the work. The map can still be moved. */
  paused?: boolean;
  /** Seconds of work already done when it appears. */
  warm?: number;
  className?: string;
  style?: CSSProperties;
};

type Kind = 0 | 1 | 2 | 3 | 4 | 5; // plain, keyword, string, call, number, quiet
type Token = { at: number; text: string; kind: Kind };
type Line = { text: string; tokens: Token[]; tall: number; to: number; born: number; hot: number };
type Sheet = { path: string; title: string; x: number; y: number; h: number; lines: Line[]; tops: number[]; hot: number; owner: string | null };
type Folder = { title: string; x: number; y: number; columns: Sheet[][] };
type Worker = CodeAgent & { ink: string; x: number; y: number; from: { x: number; y: number }; sheet: Sheet | null; line: number; task: CodeTask | null; mode: "idle" | "go" | "wait" | "work"; t: number; done: number; typed: number; text: string[]; count: number; sx: number; sy: number; side: number; blink: number };

const CHAR = 6, ROW = 17.6, WIDE = 40, PITCH = WIDE * CHAR + 72, HEAD = 80, TITLE = 92, GAP = 34, DEEP = 2350;
const FAR = 0.22, CLOSE = 1.12, FRESH = 32;
const INKS = ["#ff5b2e", "#7a5cff", "#0fa36b", "#e0399a", "#d99100"];
const THEMES = {
  light: { card: "#ffffff", ink: "#111113", soft: "#6f7178", line: "#c9cacf", hot: "#26272b", fresh: "#1769ff", band: "23,105,255,.105", hover: "#f1f1f3", edge: "#e4e4e8", code: ["#2a2b30", "#d3157f", "#b35b00", "#0b66d8", "#b35b00", "#7d8088"] },
  dark: { card: "#0c0c0e", ink: "#f5f5f6", soft: "#96979f", line: "#46474d", hot: "#f0f0f2", fresh: "#2f7dff", band: "38,104,255,.27", hover: "#1d1d20", edge: "#222226", code: ["#d8d9de", "#ff5fae", "#ffc246", "#4cc4f5", "#ffc246", "#85878f"] },
};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

const WORDS = /^(import|export|from|default|const|let|function|return|if|else|for|of|in|await|async|new|throw|type|interface|extends|null|true|false|try|catch|while|typeof)$/;
const split = /("[^"]*"?|'[^']*'?|`[^`]*`?|\/\/.*|[A-Za-z_$][\w$]*|\d[\d._]*|\s+|[^\sA-Za-z_$\d"'`]+)/g;

function read(text: string): Token[] {
  const out: Token[] = [];
  let at = 0;
  for (const part of text.match(split) ?? []) {
    if (at >= WIDE) break;
    if (part.trim()) {
      const after = text.slice(at + part.length);
      const kind: Kind = /^["'`]/.test(part) ? 2 : part.startsWith("//") ? 5 : /^\d/.test(part) ? 4 : WORDS.test(part) ? 1 : /^[A-Za-z_$]/.test(part) ? (/^\(/.test(after) || /<\/?$/.test(text.slice(0, at)) ? 3 : 0) : 5;
      out.push({ at, text: part.slice(0, WIDE - at), kind });
    }
    at += part.length;
  }
  return out;
}
const lineOf = (text: string, born = -1e4, tall = 1): Line => ({ text: text.slice(0, WIDE), tokens: read(text), tall, to: 1, born, hot: 0 });

/** Files by folder, folders in columns: tall ones on their own, short ones on top of each other. */
function plan(files: CodeFile[]) {
  const by = new Map<string, Sheet[]>();
  for (const f of files) {
    const cut = f.path.indexOf("/"), folder = cut < 0 ? "/" : f.path.slice(0, cut), lines = f.code.replace(/\n$/, "").split("\n").map((l) => lineOf(l));
    const s: Sheet = { path: f.path, title: f.path.slice(f.path.lastIndexOf("/") + 1), x: 0, y: 0, h: lines.length * ROW, lines, tops: [], hot: 0, owner: null };
    by.set(folder, [...(by.get(folder) ?? []), s]);
  }
  const stacks: Folder[][] = [];
  let x = 0, room = 0, wide = 0;
  const size = (s: Sheet) => HEAD + s.h + GAP;
  for (const [title, sheets] of by) {
    const all = sheets.reduce((a, s) => a + size(s), 0), big = all > DEEP * 1.5, limit = big ? DEEP : DEEP * 0.44;
    const columns: Sheet[][] = [[]];
    let h = 0, tall = 0;
    for (const s of sheets) {
      if (h && h + size(s) > limit) { columns.push([]); h = 0; }
      columns.at(-1)!.push(s);
      h += size(s);
      tall = Math.max(tall, h);
    }
    if (big || room < tall + TITLE || !stacks.length) { x += wide; wide = 0; room = DEEP + TITLE; stacks.push([]); }
    stacks.at(-1)!.push({ title, x, y: 0, columns });
    room -= tall + TITLE + 60;
    columns.forEach((c, i) => c.forEach((s) => (s.x = x + i * PITCH)));
    wide = Math.max(wide, columns.length * PITCH + 76);
  }
  return { stacks, width: x + wide - 76 };
}

/** The agents: a small face that looks where it is going. */
function Face({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden style={{ display: "block", flex: "none" }}>
      <rect width="20" height="20" rx="7" fill={color} />
      <rect x="5.4" y="6.600" width="3" height="6.400" rx="1.500" fill="#fff" />
      <rect x="11.600" y="6.600" width="3" height="6.400" rx="1.500" fill="#fff" />
    </svg>
  );
}

/** A number whose digits roll to their new place. */
function Rolling({ value }: { value: number }) {
  const digits = String(value).split("");
  return (
    <span style={{ display: "inline-flex", height: "1.2em", lineHeight: 1.2, overflow: "hidden", fontVariantNumeric: "tabular-nums" }}>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{value}</span>
      {digits.map((d, i) => (
        <span key={digits.length - i} aria-hidden style={{ display: "block", height: "1.2em", transform: `translateY(-${Number(d) * 1.2}em)`, transition: "transform .32s cubic-bezier(.2,.9,.2,1)" }}>
          {Array.from({ length: 10 }, (_, n) => <span key={n} style={{ display: "block", height: "1.2em" }}>{n}</span>)}
        </span>
      ))}
    </span>
  );
}

export function CodeMap({ name, files, agents, next, theme = "light", height = 500, paused = false, warm = 30, className, style }: CodeMapProps) {
  const look = THEMES[theme];
  const map = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null); // the agents, which do not fade at the edges
  const [start] = useState(() => ({ files, agents, warm }));
  const [counts, setCounts] = useState<number[]>(() => start.agents.map(() => 0));
  const [follow, setFollow] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const live = useRef({ look, next, paused, point: null as string | null });
  const act = useRef<{ follow: (id: string) => void; key: (k: string) => boolean }>({ follow: () => {}, key: () => false });
  const redraw = useRef(() => {});
  useEffect(() => {
    live.current.look = look;
    live.current.next = next;
    live.current.paused = paused;
    redraw.current();
  }, [look, next, paused]);

  useEffect(() => {
    const box = map.current!, cv = canvas.current!, g = cv.getContext("2d")!, fv = front.current!, a = fv.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { stacks, width } = plan(start.files);
    const sheets = stacks.flatMap((s) => s.flatMap((f) => f.columns.flat()));
    const find = new Map(sheets.map((s) => [s.path, s]));
    const crew: Worker[] = start.agents.map((a, i) => ({ ...a, ink: a.color ?? INKS[i % INKS.length]!, x: 0, y: 0, from: { x: 0, y: 0 }, sheet: null, line: 0, task: null, mode: "idle", t: i * 0.35, done: 0, typed: 0, text: [], count: 0, sx: 0, sy: 0, side: 0, blink: i * 1.7 }));
    const cam = { x: 0, y: 0, z: FAR }, goal = { x: 0, y: 0, z: FAR };
    let W = 0, H = 0, now = 0, raf = 0, last = 0, seen = true, deep = 0, font = 10, told = "", said: string | null = null;
    let mode: "home" | "free" | "file" | { id: string } = "home", over: Sheet | null = null, warming = true;
    const mono = "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace";
    const sans = getComputedStyle(box).fontFamily;
    g.font = `500 100px ${mono}`;
    font = (CHAR / g.measureText("M").width) * 100;

    /* ---------- where everything is ---------- */
    const arrange = (dt: number) => {
      deep = 0;
      for (const stack of stacks) {
        let y = 0;
        for (const f of stack) {
          f.y = y;
          let end = y;
          for (const c of f.columns) {
            let cy = y + TITLE;
            for (const s of c) {
              s.y = cy + HEAD;
              let h = 0;
              s.tops.length = s.lines.length;
              for (let i = 0; i < s.lines.length; i++) {
                const l = s.lines[i]!;
                if (l.tall !== l.to) l.tall = calm || warming ? l.to : Math.abs(l.to - l.tall) < 0.01 ? l.to : l.tall + (l.to - l.tall) * Math.min(1, dt * 12);
                l.hot = Math.max(0, l.hot - dt * 1.1);
                s.tops[i] = h;
                h += l.tall * ROW;
              }
              if (s.lines.some((l) => l.to === 0 && l.tall === 0)) s.lines = s.lines.filter((l) => l.to !== 0 || l.tall !== 0);
              s.h = h;
              s.hot += ((crew.some((w) => w.sheet === s && w.mode !== "go") ? 1 : 0) - s.hot) * Math.min(1, dt * 6);
              cy = s.y + h + GAP;
            }
            end = Math.max(end, cy);
          }
          y = end + 60;
        }
        deep = Math.max(deep, y);
      }
    };
    const rowY = (s: Sheet, i: number) => s.y + (s.tops[Math.min(i, s.tops.length - 1)] ?? 0) + (i >= s.lines.length ? ROW : 0) + ROW / 2;

    /* ---------- the work ---------- */
    const free = (w: Worker) => { if (w.sheet?.owner === w.id) w.sheet.owner = null; w.task = null; w.mode = "idle"; w.t = 0.25 + Math.random() * 0.5; };
    const work = (w: Worker, dt: number) => {
      w.blink -= dt;
      if (w.blink < -0.13) w.blink = 1.6 + Math.random() * 3.4;
      const slow = typeof mode === "object" && mode.id === w.id;
      if (w.mode === "idle") {
        if ((w.t -= dt) > 0) return;
        const task = live.current.next(w.id), s = task && find.get(task.file);
        if (!task || !s) { w.t = 0.6; return; }
        const same = w.sheet === s;
        w.from = { x: w.x, y: w.y };
        if (!w.sheet || warming) w.from = { x: s.x, y: s.y };
        w.task = task; w.sheet = s; w.line = clamp(task.line, 0, Math.max(0, s.lines.length - (task.kind === "write" ? 0 : 1)));
        w.done = 0; w.typed = 0;
        w.text = "code" in task ? task.code.replace(/\n$/, "").split("\n") : [];
        w.mode = "go"; w.t = calm || warming ? 1 : 0;
        w.side = same ? 1 : 0;
      }
      const s = w.sheet!, task = w.task!;
      if (w.mode === "go") {
        w.t += dt / (w.side ? 0.45 : 1.15);
        const k = smooth(clamp(w.t)), tx = s.x, ty = rowY(s, w.line), bow = w.side ? 0 : -Math.min(260, Math.hypot(tx - w.from.x, ty - w.from.y) * 0.13);
        w.x = w.from.x + (tx - w.from.x) * k;
        w.y = w.from.y + (ty - w.from.y) * k + Math.sin(k * Math.PI) * bow;
        if (w.t < 1) return;
        w.mode = "wait";
      }
      if (w.mode === "wait") {
        if (task.kind !== "read" && s.owner && s.owner !== w.id) { w.y += (rowY(s, w.line) + 60 - w.y) * Math.min(1, dt * 6); return; }
        if (task.kind !== "read") s.owner = w.id;
        w.line = Math.min(w.line, s.lines.length);
        w.mode = "work"; w.t = 0;
      }
      if (task.kind === "read") {
        w.t += dt * (slow ? 2.6 : 7);
        const at = Math.min(task.lines - 1, Math.floor(w.t));
        const i = Math.min(w.line + at, s.lines.length - 1);
        for (let k = w.line; k <= i; k++) if (s.lines[k]) s.lines[k]!.hot = Math.max(s.lines[k]!.hot, 1);
        w.y += (rowY(s, i) - w.y) * Math.min(1, dt * 14);
        if (w.t >= task.lines) free(w);
      } else if (task.kind === "remove") {
        w.t += dt * (slow ? 3 : 8);
        while (w.done < task.lines && w.t > w.done + 1) {
          const l = s.lines.slice(w.line).find((q) => q.to === 1);
          if (l && s.lines.filter((q) => q.to).length > 3) l.to = 0;
          w.done++;
        }
        w.y += (rowY(s, w.line) - w.y) * Math.min(1, dt * 14);
        if (w.done >= task.lines) free(w);
      } else {
        const text = w.text[w.done];
        if (text === undefined) { free(w); return; }
        const i = w.line + w.done;
        if (w.typed === 0) {
          if (task.kind === "write") s.lines.splice(i, 0, lineOf("", now, warming ? 1 : 0));
          else s.lines[i] = lineOf("", now);
          s.tops.splice(i, 0, s.tops[i] ?? s.h);
        }
        w.typed += dt * (slow ? 30 : 95);
        const l = s.lines[i];
        if (!l) { free(w); return; }
        const n = Math.min(text.length, Math.floor(w.typed));
        if (n !== l.text.length || !n) { l.text = text.slice(0, n); l.tokens = read(l.text); }
        l.born = now; l.hot = 1;
        w.y += (rowY(s, i) - w.y) * Math.min(1, dt * 16);
        if (w.typed >= Math.max(text.length, 3)) { w.done++; w.typed = 0; if (text.trim()) w.count++; }
      }
      w.x += (s.x - w.x) * Math.min(1, dt * 14);
    };

    const step = (dt: number) => { now += dt; arrange(dt); for (const w of crew) work(w, dt); };

    /* ---------- the view ---------- */
    const hold = (p: typeof goal) => {
      p.z = clamp(p.z, 0.13, 1.7);
      const hw = W / 2 / p.z, hh = H / 2 / p.z, m = 60 / p.z;
      p.x = width + 2 * m < 2 * hw ? width / 2 : clamp(p.x, hw - m, width - hw + m);
      p.y = deep + 2 * m < 2 * hh ? deep / 2 : clamp(p.y, hh - m * 0.4, deep - hh + m);
    };
    const home = () => {
      mode = "home";
      const n = crew.length || 1;
      goal.z = FAR; goal.x = crew.reduce((a, w) => a + w.x, 0) / n; goal.y = crew.reduce((a, w) => a + w.y, 0) / n;
      hold(goal);
      setFollow(null);
    };
    const chase = (id: string) => {
      if (typeof mode === "object" && mode.id === id) { home(); return; }
      mode = { id };
      setFollow(id);
    };
    const open = (s: Sheet, y: number) => { mode = "file"; setFollow(null); goal.z = CLOSE; goal.x = s.x + PITCH * 0.42; goal.y = y; hold(goal); };
    const look2 = (dt: number) => {
      if (typeof mode === "object") {
        const id = mode.id, w = crew.find((c) => c.id === id)!;
        goal.z = CLOSE; goal.x = w.x + Math.min(150, W * 0.2) / CLOSE; goal.y = w.y; hold(goal);
      }
      const k = calm ? 1 : 1 - Math.exp(-dt * 5.2);
      const z = Math.exp(Math.log(cam.z) + (Math.log(goal.z) - Math.log(cam.z)) * k);
      cam.x += (goal.x - cam.x) * k; cam.y += (goal.y - cam.y) * k; cam.z = z;
    };

    /* ---------- drawing ---------- */
    const mark = (w: Worker, size: number, side: number, dim: number) => {
      const r = size / 2;
      a.save();
      a.globalAlpha = dim;
      a.translate(w.sx, w.sy);
      a.fillStyle = w.ink;
      a.beginPath(); a.roundRect(-r, -r, size, size, size * 0.35); a.fill();
      if (side) { a.beginPath(); a.moveTo(side * (r - 1), -size * 0.17); a.lineTo(side * (r + size * 0.17), 0); a.lineTo(side * (r - 1), size * 0.17); a.fill(); }
      const shut = w.blink < 0 ? 0.15 : 1, turn = (side || 0) * size * 0.05, down = w.mode === "work" ? size * 0.035 : 0;
      a.fillStyle = "#fff";
      for (const d of [-1, 1]) { const eh = size * 0.31 * shut; a.beginPath(); a.roundRect(d * size * 0.155 - size * 0.075 + turn, -eh / 2 + down, size * 0.15, eh, size * 0.075); a.fill(); }
      a.restore();
    };

    const draw = () => {
      if (!W) return;
      const c = live.current.look, z = cam.z, near = smooth(clamp((z - 0.42) / 0.3)), point = live.current.point;
      const X = (x: number) => (x - cam.x) * z + W / 2, Y = (y: number) => (y - cam.y) * z + H / 2;
      g.clearRect(0, 0, W, H);
      a.clearRect(0, 0, W, H);
      const small = 10.8 + 3.4 * near;
      g.textBaseline = "alphabetic";
      for (const stack of stacks) for (const f of stack) {
        const x = X(f.x), y = Y(f.y + TITLE + HEAD) - 22 - 15 * near - small * 0.55;
        if (x > W || y > H + 20 || x + f.columns.length * PITCH * z < 0 || y < -20) continue;
        g.font = `650 ${small + 0.4}px ${sans}`; g.fillStyle = c.ink;
        g.fillText(f.title, x, y);
      }
      const bars = new Map<string, number[]>();
      const bar = (color: string, x: number, y: number, w: number) => { let b = bars.get(color); if (!b) bars.set(color, (b = [])); b.push(x, y, w); };
      for (const s of sheets) {
        const x = X(s.x), top = Y(s.y);
        if (x > W + 4 || x + WIDE * CHAR * z < -4 || top - 40 > H || top + s.h * z < -4) continue;
        const lit = s.hot > 0.4 || s === over;
        g.font = `${lit ? 650 : 550} ${small}px ${sans}`;
        g.fillStyle = lit ? c.ink : c.soft; g.globalAlpha = lit ? 1 : 0.88;
        g.fillText(s.title, x, top - 5.5 - 6 * near, PITCH * z - 4);
        g.globalAlpha = 1;
        const from = Math.max(0, s.tops.findIndex((t) => top + (t + ROW) * z > -4));
        for (let i = from; i < s.lines.length; i++) {
          const l = s.lines[i]!, y = top + s.tops[i]! * z;
          if (y > H + 4) break;
          const age = now - l.born, fresh = clamp((FRESH - age) / 2.5);
          if (near > 0.02 && fresh > 0) { g.fillStyle = `rgba(${c.band.replace(/[^,]*$/, (a) => String(Number(a) * fresh * near))})`; const y0 = Math.round(y), y1 = Math.round(y + l.tall * ROW * z); g.fillRect(x - 8 * z, y0, (WIDE * CHAR + 16) * z, y1 - y0); }
          if (near < 0.98 && l.tall > 0.3) {
            const color = fresh > 0.5 ? c.fresh : l.hot > 0.25 ? c.hot : c.line;
            for (const t of l.tokens) bar(color, x + t.at * CHAR * z, y + ROW * z * 0.5, Math.max(1, (t.text.length * CHAR - 2) * z));
          }
          if (near > 0.02 && l.tokens.length) {
            const strong = Math.max(l.hot, fresh, s === over ? 0.35 : 0);
            g.globalAlpha = near * (0.56 + 0.44 * clamp(strong * 1.4)) * clamp(l.tall * 1.6 - 0.6);
            g.font = `${strong > 0.3 ? 600 : 500} ${font * z}px ${mono}`;
            for (const t of l.tokens) { g.fillStyle = c.code[t.kind]!; g.fillText(t.text, x + t.at * CHAR * z, y + ROW * z * 0.69); }
            g.globalAlpha = 1;
          }
        }
      }
      g.globalAlpha = 1 - near;
      const thick = Math.max(1.35, ROW * z * 0.4);
      for (const [color, b] of bars) { g.fillStyle = color; g.beginPath(); for (let i = 0; i < b.length; i += 3) g.rect(b[i]!, b[i + 1]! - thick / 2, b[i + 2]!, thick); g.fill(); }
      g.globalAlpha = 1;

      const size = 19 + 13 * near;
      for (const w of crew) {
        const dim = point && point !== w.id ? 0.22 : 1, ax = X(w.x) - size * 0.86 - 4 * near, ay = Y(w.y);
        if (w.mode === "go" && !w.side && w.sheet) {
          // The rest of its way.
          const tx = X(w.sheet.x) - 3, ty = Y(rowY(w.sheet, w.line)), fx = X(w.from.x), fy = Y(w.from.y), k = smooth(clamp(w.t)), bow = -Math.min(260, Math.hypot(w.sheet.x - w.from.x, (ty - fy) / z) * 0.13) * z;
          a.strokeStyle = w.ink; a.lineWidth = 1.5 + near; a.lineCap = "round"; a.globalAlpha = dim * clamp((1 - w.t) * 6);
          a.beginPath();
          for (let i = 0; i <= 24; i++) { const q = k + (1 - k) * (i / 24); a.lineTo(fx + (tx - fx) * q, fy + (ty - fy) * q + Math.sin(q * Math.PI) * bow); }
          a.stroke();
          a.globalAlpha = 1;
        }
        const pad = size * 0.5 + 8;
        w.sx = clamp(ax, pad, W - pad); w.sy = clamp(ay, pad, H - pad);
        const out = Math.abs(w.sx - ax) > 2 || Math.abs(w.sy - ay) > 2;
        const task = w.task;
        if (!out && w.mode === "work" && task && "code" in task && w.sheet) {
          const i = w.line + w.done, l = w.sheet.lines[i];
          if (l) { a.fillStyle = near > 0.5 ? c.ink : w.ink; const h = Math.max(5, ROW * z * 0.86); a.fillRect(X(w.sheet.x + l.text.length * CHAR) + 1, Y(rowY(w.sheet, i)) - h / 2, 1.2 + 0.8 * near, h); }
        }
        mark(w, size, out ? (ax > W / 2 ? 1 : -1) : 1, dim);
      }
    };

    /* ---------- what is told outside the canvas ---------- */
    const doing = { read: "reads", write: "writes", edit: "edits", remove: "clears" };
    const tell = () => {
      const key = crew.map((w) => w.count).join();
      if (key !== told) { told = key; setCounts(crew.map((w) => w.count)); }
      let text: string | null = null;
      const id = typeof mode === "object" ? mode.id : live.current.point;
      const w = id ? crew.find((q) => q.id === id) : null;
      if (w) text = w.sheet ? `${w.name} ${w.mode === "go" ? "goes to" : w.mode === "wait" ? "waits at" : w.task ? doing[w.task.kind] : "is at"} ${w.sheet.path}` : null;
      else if (over) { const o = over, who = crew.filter((q) => q.sheet === o && q.mode !== "go").map((q) => q.name); text = `${o.path}, ${who.length ? who.join(" and ") : `${o.lines.length} lines`}`; }
      if (text !== said) { said = text; setNote(text); }
    };

    const loop = (t: number) => {
      raf = 0;
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      if (!live.current.paused) step(dt);
      look2(dt); draw(); tell();
      wake();
    };
    const wake = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(loop); };
    const nap = () => { last = 0; wake(); };
    redraw.current = draw;

    const resize = () => {
      const w = box.clientWidth, h = box.clientHeight, d = Math.min(3, devicePixelRatio || 1);
      if (!w || !h) return;
      const first = !W;
      W = w; H = h;
      for (const [v, c] of [[cv, g], [fv, a]] as const) { v.width = Math.round(w * d); v.height = Math.round(h * d); c.setTransform(d, 0, 0, d, 0, 0); }
      if (first) { home(); Object.assign(cam, goal); } else hold(goal);
      draw();
    };

    arrange(0);
    crew.forEach((w) => { w.x = width / 2; w.y = deep / 3; });
    for (let t = 0; t < start.warm; t += 0.04) step(0.04);
    warming = false;
    tell();

    /* ---------- hands ---------- */
    const fingers = new Map<number, { x: number; y: number }>();
    let moved = 0, gap = 0;
    const spot = (e: { clientX: number; clientY: number }) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const world = (p: { x: number; y: number }) => ({ x: (p.x - W / 2) / cam.z + cam.x, y: (p.y - H / 2) / cam.z + cam.y });
    const agentAt = (p: { x: number; y: number }) => [...crew].reverse().find((w) => Math.hypot(w.sx - p.x, w.sy - p.y) < 21);
    const sheetAt = (p: { x: number; y: number }) => { const q = world(p); return sheets.find((s) => q.x > s.x - 14 && q.x < s.x + WIDE * CHAR + 14 && q.y > s.y - 22 / cam.z && q.y < s.y + s.h + 8) ?? null; };
    const zoom = (p: { x: number; y: number }, by: number) => {
      const at = { x: (p.x - W / 2) / goal.z + goal.x, y: (p.y - H / 2) / goal.z + goal.y };
      if (mode !== "free") { Object.assign(goal, cam); Object.assign(at, world(p)); mode = "free"; setFollow(null); }
      goal.z = clamp(goal.z * by, 0.13, 1.7);
      goal.x = at.x - (p.x - W / 2) / goal.z; goal.y = at.y - (p.y - H / 2) / goal.z;
      hold(goal);
    };
    const pan = (dx: number, dy: number, now2 = false) => {
      if (mode !== "free") { Object.assign(goal, cam); mode = "free"; setFollow(null); }
      goal.x -= dx / goal.z; goal.y -= dy / goal.z; hold(goal);
      if (now2) { cam.x = goal.x; cam.y = goal.y; }
    };
    const down = (e: PointerEvent) => { if (e.button) return; if (!fingers.size) moved = 0; fingers.set(e.pointerId, spot(e)); gap = 0; };
    const move = (e: PointerEvent) => {
      const p = spot(e), was = fingers.get(e.pointerId);
      if (!was) {
        if (e.pointerType !== "touch") { const w = agentAt(p); over = w ? null : sheetAt(p); box.style.cursor = w || over ? "pointer" : "grab"; live.current.point = w?.id ?? null; }
        return;
      }
      if (fingers.size === 2) {
        fingers.set(e.pointerId, p);
        const [a, b] = [...fingers.values()] as [typeof p, typeof p], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (gap) { zoom({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, d / gap); cam.x = goal.x; cam.y = goal.y; cam.z = goal.z; }
        gap = d; moved = 99;
        return;
      }
      const dx = p.x - was.x, dy = p.y - was.y;
      moved += Math.abs(dx) + Math.abs(dy);
      fingers.set(e.pointerId, p);
      if (moved > 5) { if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId); over = null; box.style.cursor = "grabbing"; pan(dx, dy, true); }
    };
    const up = (e: PointerEvent) => {
      const held = fingers.delete(e.pointerId);
      gap = 0; box.style.cursor = "";
      if (!held || moved > 5 || e.type !== "pointerup") return;
      const p = spot(e), w = agentAt(p), s = sheetAt(p);
      if (w) chase(w.id);
      else if (s && mode !== "file" && typeof mode !== "object") open(s, world(p).y);
      else if (mode !== "home") home();
    };
    const leave = () => { if (!fingers.size) { over = null; live.current.point = null; } };
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(spot(e), Math.exp(-clamp(e.deltaY, -90, 90) * 0.0065)); };
    act.current = {
      follow: chase,
      key: (k) => {
        const mid = { x: W / 2, y: H / 2 }, d = 90;
        if (k === "ArrowLeft") pan(d, 0); else if (k === "ArrowRight") pan(-d, 0); else if (k === "ArrowUp") pan(0, d); else if (k === "ArrowDown") pan(0, -d);
        else if (k === "+" || k === "=") zoom(mid, 1.4); else if (k === "-") zoom(mid, 1 / 1.4); else if (k === "Escape" && mode !== "home") home(); else return false;
        return true;
      },
    };
    const ro = new ResizeObserver(resize), io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; nap(); });
    ro.observe(box); io.observe(box);
    resize(); wake();
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("pointerleave", leave);
    box.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("visibilitychange", nap);
    return () => {
      cancelAnimationFrame(raf); raf = -1; ro.disconnect(); io.disconnect();
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("pointerleave", leave);
      box.removeEventListener("wheel", wheel);
      document.removeEventListener("visibilitychange", nap);
    };
  }, [start]);

  const keys = (e: KeyboardEvent) => { if (!e.ctrlKey && !e.metaKey && !e.altKey && act.current.key(e.key)) e.preventDefault(); };
  const total = counts.reduce((a, b) => a + b, 0);
  const fade = "linear-gradient(90deg, transparent, #000 34px, #000 calc(100% - 34px), transparent), linear-gradient(transparent, #000 26px, #000 calc(100% - 40px), transparent)";
  return (
    <div className={className} onKeyDown={keys} style={{ borderRadius: 28, overflow: "hidden", background: look.card, color: look.ink, fontSize: 15, letterSpacing: "-.01em", transition: "background-color .35s, color .35s", ...style }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", padding: "14px 16px 6px 26px", minHeight: 44 }}>
        <strong style={{ fontSize: 17, fontWeight: 650, letterSpacing: "-.025em" }}>{name}</strong>
        <span style={{ color: look.soft }}>{start.files.length} files</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2 }}>
          {start.agents.map((a, i) => {
            const on = follow === a.id;
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={on}
                aria-label={`${on ? "Stop following" : "Follow"} ${a.name}, ${counts[i]} lines written`}
                title={a.name}
                onClick={() => act.current.follow(a.id)}
                onPointerEnter={(e) => { live.current.point = a.id; if (!on) e.currentTarget.style.background = look.hover; }}
                onPointerLeave={(e) => { live.current.point = null; e.currentTarget.style.background = on ? look.hover : "transparent"; }}
                style={{ display: "flex", alignItems: "center", gap: 8, height: 44, padding: "0 11px", border: 0, borderRadius: 14, background: on ? look.hover : "transparent", color: "inherit", font: "inherit", fontWeight: 600, cursor: "pointer", outlineColor: look.fresh }}
              >
                <Face color={a.color ?? INKS[i % INKS.length]!} />
                <span style={{ display: "inline-flex", alignItems: "center", lineHeight: 1.2 }}>+<Rolling value={counts[i] ?? 0} /></span>
              </button>
            );
          })}
        </div>
      </div>
      <div ref={map} role="group" tabIndex={0} aria-label={`Map of ${start.files.length} files. ${start.agents.map((a) => a.name).join(", ")} at work. Arrow keys move it, plus and minus zoom, Escape goes back.`} style={{ position: "relative", height, touchAction: "pan-y", userSelect: "none", WebkitUserSelect: "none", outlineColor: look.fresh, outlineOffset: -3, cursor: "grab" }}>
        <canvas ref={canvas} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", maskImage: fade, maskComposite: "intersect" }} />
        <canvas ref={front} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 20, padding: "8px 26px 22px", color: look.soft }}>
        <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{note ?? <><span style={{ color: look.fresh, fontWeight: 600 }}>Blue</span> is just written</>}</span>
        <span style={{ display: "inline-flex", alignItems: "center", lineHeight: 1.2, gap: 5, flex: "none", color: look.ink }}><Rolling value={total} /> lines this run</span>
      </div>
    </div>
  );
}

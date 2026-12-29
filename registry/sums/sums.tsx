"use client";

/**
 * Sums: a note that does the maths. Write what things cost in your own words, and the answer stands beside every line.
 *
 * The idea comes from Soulver. This is an independent version of it.
 */

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";

export type SumsProps = {
  /** The whole note, one line after another. */
  value: string;
  onChange: (v: string) => void;
  label?: string;
  placeholder?: string;
  /** Called with an answer when it is pressed. Without it, the answer is copied. */
  onAnswer?: (answer: string) => void;
  words?: { copied: string };
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.sum{box-sizing:border-box;width:100%;color:var(--sum-i);background:var(--sum-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.sum *{box-sizing:border-box}
.sum p,.sum ul,.sum ol{margin:0;padding:0;list-style:none}
:where(.sum) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.sum :focus-visible{outline:3px solid var(--sum-i);outline-offset:2px}
.sum{position:relative;font-size:20px;line-height:36px;letter-spacing:-.02em}
.sum-l{display:grid;grid-template-columns:minmax(0,1fr) minmax(92px,32%);column-gap:18px;min-height:36px}.sum-l[data-t]{border-top:2px solid var(--sum-i);margin-top:-1px;margin-bottom:-1px}
.sum pre,.sum textarea{margin:0;padding:0;border:0;font:inherit;letter-spacing:inherit;line-height:36px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;tab-size:2}
.sum pre{min-height:36px;color:color-mix(in srgb,var(--sum-i) 72%,var(--sum-p))}.sum pre b{font-weight:inherit;color:var(--sum-i)}.sum pre i{font-style:normal;color:var(--sum-a)}.sum pre u{text-decoration:none;color:var(--sum-v)}.sum pre[data-h]{color:var(--sum-i);-webkit-text-stroke:.6px currentColor}
.sum textarea{position:absolute;left:0;top:0;width:calc(100% - max(92px,32%) - 18px);height:100%;resize:none;overflow:hidden;background:none;color:transparent;caret-color:var(--sum-a);outline:none}.sum textarea::placeholder{color:color-mix(in srgb,var(--sum-i) 60%,var(--sum-p))}.sum textarea::selection{background:color-mix(in srgb,var(--sum-a) 28%,transparent)}
.sum-r{position:relative;z-index:1;justify-self:end;align-self:start;max-width:100%;height:36px;padding:0 10px;margin-right:-10px;border:0;border-radius:10px;background:none;font-weight:600!important;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:copy;animation:sum-r .28s cubic-bezier(.2,.9,.3,1)}@keyframes sum-r{from{opacity:0;transform:translateY(7px)}}.sum-r:hover{background:color-mix(in srgb,var(--sum-a) 13%,var(--sum-p))}.sum-l[data-t] .sum-r{font-weight:750!important}
@media (max-width:480px){.sum{font-size:17px}}
@media (prefers-reduced-motion:reduce){.sum,.sum *{transition:none!important;animation:none!important}}
`;

type Val = { n: number; u: string };
type Tok = { k: "num"; v: Val } | { k: "op"; v: string } | { k: "to"; v: string };

const MONEY: Record<string, string> = { "€": "€", $: "$", "£": "£", "¥": "¥", eur: "€", euro: "€", euros: "€", usd: "$", dollar: "$", dollars: "$", gbp: "£", pounds: "£" };
// What it measures, and how many of the smallest it holds.
const UNITS: Record<string, [string, number]> = { mm: ["l", 0.001], cm: ["l", 0.01], m: ["l", 1], km: ["l", 1000], inch: ["l", 0.0254], inches: ["l", 0.0254], ft: ["l", 0.3048], feet: ["l", 0.3048], miles: ["l", 1609.344], mile: ["l", 1609.344], g: ["w", 1], kg: ["w", 1000], oz: ["w", 28.349523], lb: ["w", 453.59237], ml: ["v", 0.001], l: ["v", 1], cups: ["v", 0.2365882], s: ["t", 1], sec: ["t", 1], min: ["t", 60], mins: ["t", 60], h: ["t", 3600], hours: ["t", 3600], hour: ["t", 3600], days: ["t", 86400], day: ["t", 86400] };
const unit = (s: string) => MONEY[s] ?? (s in UNITS ? s : null);
const turn = (v: Val, to: string): Val | null => { if (v.u === to || !v.u) return { n: v.n, u: to }; const a = UNITS[v.u], b = UNITS[to]; return a && b && a[0] === b[0] ? { n: (v.n * a[1]) / b[1], u: to } : null; };

const PART = /(\d[\d,]*\.?\d*|\.\d+)|([€$£¥%])|(\*\*|[-+*/^()×÷−])|([\p{L}_][\p{L}\p{N}_']*)|(\s+)|(.)/gu;

/** The parts of a line, with what each one is, so it can be both read and coloured. */
function read(line: string, names: Map<string, Val>) {
  const out: { text: string; is: "" | "num" | "op" | "name" }[] = [], toks: Tok[] = [];
  const m = [...line.matchAll(PART)];
  const hasNum = (i: number, d: number) => { for (let j = i + d; m[j]; j += d) { if (m[j]![5]) continue; return !!(m[j]![1] || m[j]![2] || m[j]![3] === "(" || m[j]![3] === ")" || (m[j]![4] && (names.has(m[j]![4]!.toLowerCase()) || unit(m[j]![4]!.toLowerCase())))); } return false; };
  for (let i = 0; i < m.length; i++) {
    const [text, num, sign, op, word] = m[i]!;
    // A name may be several words long. The longest one wins.
    if (word) {
      let hit = "", len = 0, s = "";
      for (let j = i; m[j] && (m[j]![4] || m[j]![5]) && j < i + 9; j++) { s += m[j]![0].toLowerCase(); if (names.has(s)) { hit = s; len = j - i + 1; } }
      if (hit) { toks.push({ k: "num", v: names.get(hit)! }); out.push({ text: m.slice(i, i + len).map((x) => x[0]).join(""), is: "name" }); i += len - 1; continue; }
    }
    const low = word?.toLowerCase(), prev = toks.at(-1);
    if (num) { const n = Number(num.replace(/,/g, "")); if (prev?.k === "to") { toks.pop(); toks.push({ k: "num", v: { n, u: prev.v } }); } else toks.push({ k: "num", v: { n, u: "" } }); out.push({ text, is: "num" }); }
    else if (sign || (low && unit(low))) {
      const u = sign === "%" ? "%" : unit(sign ?? low!)!;
      const said = /\s(in|as|to)\s+$/i.test(line.slice(0, m[i]!.index));
      if (prev?.k === "num" && !prev.v.u && !said) { toks[toks.length - 1] = { k: "num", v: { n: prev.v.n, u } }; out.push({ text, is: "num" }); }
      else if (said && prev) { toks.push({ k: "to", v: u }); out.push({ text, is: "num" }); }
      else if (sign && u !== "%") { toks.push({ k: "to", v: u }); out.push({ text, is: "num" }); }
      else out.push({ text, is: "" });
    }
    else if (op) { const ok = op === "(" || op === ")" || hasNum(i, 1); if (ok && (op === "(" || op === ")" || op === "-" || op === "−" || prev)) { toks.push({ k: "op", v: op === "×" ? "*" : op === "÷" ? "/" : op === "−" ? "-" : op === "**" ? "^" : op }); out.push({ text, is: "op" }); } else out.push({ text, is: "" }); }
    else if (low === "x" && prev?.k === "num" && hasNum(i, 1)) { toks.push({ k: "op", v: "*" }); out.push({ text, is: "op" }); }
    else if (low === "of" && prev?.k === "num" && prev.v.u === "%") { toks.push({ k: "op", v: "of" }); out.push({ text, is: "op" }); }
    else out.push({ text, is: "" });
  }
  return { out, toks };
}

function solve(toks: Tok[]): Val | null {
  let i = 0;
  const op = (...s: string[]) => { const t = toks[i]; if (t?.k === "op" && s.includes(t.v)) { i++; return t.v; } return ""; };
  const share = (v: Val) => (v.u === "%" ? v.n / 100 : v.n);
  const one = (): Val | null => {
    if (op("-")) { const v = one(); return v && { ...v, n: -v.n }; }
    if (op("+")) return one();
    if (op("(")) { const v = add(); return op(")") ? v : null; }
    const t = toks[i];
    if (t?.k !== "num") return null;
    i++;
    let v = t.v;
    // "3 h 20 min" is one length of time.
    for (let n = toks[i]; n?.k === "num" && UNITS[v.u] && UNITS[n.v.u]?.[0] === UNITS[v.u]![0]; n = toks[i]) { v = { n: v.n + turn(n.v, v.u)!.n, u: v.u }; i++; }
    if (op("^")) { const p = one(); return p && { n: v.n ** p.n, u: v.u }; }
    return v;
  };
  const times = (): Val | null => {
    let a = one();
    for (let o = op("*", "/", "of"); a && o; o = op("*", "/", "of")) {
      const b = one();
      if (!b) return null;
      if (o === "/") a = a.u && a.u !== "%" && UNITS[a.u]?.[0] && UNITS[b.u]?.[0] === UNITS[a.u]![0] ? { n: a.n / turn(b, a.u)!.n, u: "" } : { n: share(a) / share(b), u: a.u === b.u ? "" : a.u === "%" ? "" : a.u };
      else a = { n: share(a) * share(b), u: a.u && a.u !== "%" ? a.u : b.u === "%" ? "" : b.u };
    }
    return a;
  };
  const add = (): Val | null => {
    let a = times();
    for (let o = op("+", "-"); a && o; o = op("+", "-")) {
      const b = times(), k = o === "+" ? 1 : -1;
      if (!b) return null;
      if (b.u === "%" && a.u !== "%") { a = { n: a.n * (1 + (k * b.n) / 100), u: a.u }; continue; }
      const c = a.u ? turn(b, a.u) : b;
      if (!c) return null;
      a = { n: a.n + k * c.n, u: a.u || b.u };
    }
    return a;
  };
  let v = add();
  const t = toks[i];
  if (v && t?.k === "to") { i++; v = turn(v, t.v); }
  return i === toks.length && v && Number.isFinite(v.n) ? v : null;
}

const show = (v: Val) => {
  const cash = "€$£¥".includes(v.u) && v.u, n = Math.abs(v.n), whole = Math.abs(n - Math.round(n)) < 1e-9;
  const s = n.toLocaleString("en-US", { minimumFractionDigits: cash && !whole ? 2 : 0, maximumFractionDigits: cash ? 2 : n < 1 ? 4 : 2 });
  return `${v.n < 0 && s !== "0" ? "−" : ""}${cash ? cash + s : v.u === "%" ? `${s}%` : v.u ? `${s} ${v.u}` : s}`;
};

/** Works out every line. A name before "=" or ":" can be used further down. */
function work(text: string) {
  const names = new Map<string, Val>();
  let above: Val[] = [];
  return text.split("\n").map((line) => {
    if (!line.trim()) { above = []; return { parts: [{ text: line, is: "" as const }], answer: "", total: false, head: false }; }
    if (/^\s*#/.test(line)) return { parts: [{ text: line, is: "" as const }], answer: "", total: false, head: true };
    if (/^\s*(total|sum)\s*$/i.test(line)) {
      const u = above.find((v) => v.u && v.u !== "%")?.u ?? "";
      const all = above.reduce<Val | null>((a, v) => { const c = a && (u ? turn(v, u) : v); return c ? { n: a.n + c.n, u } : null; }, { n: 0, u });
      if (all && above.length) { names.set("total", all); above = [all]; }
      return { parts: [{ text: line, is: "name" as const }], answer: all && above.length ? show(all) : "", total: true, head: false };
    }
    const cut = line.match(/^(\s*[\p{L}][\p{L}\p{N}_' ]*?)(\s*[=:]\s*)/u), rest = cut ? line.slice(cut[0].length) : line;
    const { out, toks } = read(rest, names), v = solve(toks);
    if (v && cut) names.set(cut[1]!.trim().toLowerCase(), v);
    if (v) above.push(v);
    const plain = toks.length === 1 && !cut && !toks.some((t) => t.k === "num" && "€$£¥%".includes(t.v.u) && t.v.u);
    return { parts: cut ? [{ text: cut[1]!, is: "name" as const }, { text: cut[2]!, is: "" as const }, ...out] : out, answer: v && !(plain && !out.some((p) => p.is === "name")) ? show(v) : v ? show(v) : "", total: false, head: false };
  });
}

export function Sums({ value, onChange, label = "Your sums", placeholder = "Dinner 64 € / 4", onAnswer, words = { copied: "Copied" }, ink = "#111113", paper = "#ffffff", accent = "#1f5bff", className, style }: SumsProps) {
  const [done, setDone] = useState(-1);
  const rows = useMemo(() => work(value), [value]);
  const press = async (a: string, i: number) => { if (onAnswer) return onAnswer(a); await navigator.clipboard.writeText(a.replace(/[€$£¥,]/g, "").replace("−", "-")); setDone(i); setTimeout(() => setDone(-1), 1100); };
  const paint = (p: { text: string; is: string }, i: number): ReactNode => (p.is === "num" ? <b key={i}>{p.text}</b> : p.is === "op" ? <i key={i}>{p.text}</i> : p.is === "name" ? <u key={i}>{p.text}</u> : p.text);
  return (
    <div className={`sum${className ? ` ${className}` : ""}`} style={{ "--sum-i": ink, "--sum-p": paper, "--sum-a": accent, "--sum-v": `color-mix(in srgb,${accent} 62%,${ink})`, ...style } as CSSProperties}>
      <style href="aceternal-sums" precedence="default">{CSS}</style>
      {rows.map((r, i) => (
        <div key={i} className="sum-l" data-t={r.total || undefined}>
          <pre aria-hidden data-h={r.head || undefined}>{value ? r.parts.map(paint) : null}{"\u200b"}</pre>
          {r.answer ? <button key={r.answer} type="button" className="sum-r" aria-label={`Line ${i + 1} is ${r.answer}. Copy`} onClick={() => press(r.answer, i)}>{done === i ? words.copied : r.answer}</button> : null}
        </div>
      ))}
      <textarea aria-label={label} placeholder={placeholder} value={value} spellCheck={false} autoCapitalize="off" autoCorrect="off" onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

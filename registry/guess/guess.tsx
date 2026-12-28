"use client";

/**
 * Guess: a word to find in six tries. Letters turn over one by one, and the keys remember what you know.
 *
 * The idea comes from Wordle. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type GuessProps = {
  /** The word to find, in letters from A to Z. */
  answer: string;
  /** How many tries there are. */
  tries?: number;
  /** Says whether a word may be tried. Without it everything goes. */
  allow?: (word: string) => boolean;
  /** Called once the last letter has turned, with the tries and whether the word was found. */
  onDone?: (r: { found: boolean; tries: string[] }) => void;
  /** Colour of a letter in the right place. */
  right?: string;
  /** Colour of a letter in another place. */
  near?: string;
  words?: { short: string; unknown: string; found: string[]; lost: string };
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.gss{box-sizing:border-box;width:100%;color:var(--gss-i);background:var(--gss-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.gss *{box-sizing:border-box}
.gss p,.gss ul,.gss ol{margin:0;padding:0;list-style:none}
:where(.gss) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.gss :focus-visible{outline:3px solid var(--gss-i);outline-offset:2px}
.gss{outline:none;user-select:none;-webkit-user-select:none;touch-action:manipulation}.gss-b{display:grid;gap:7px;justify-content:center}.gss-r{display:grid;grid-auto-flow:column;gap:7px}.gss-r[data-no]{animation:gss-no .5s}@keyframes gss-no{15%,55%{transform:translateX(-9px)}35%,75%{transform:translateX(9px)}90%{transform:translateX(-3px)}}
.gss-c{width:clamp(44px,14cqw,64px);aspect-ratio:1;perspective:340px}.gss{container-type:inline-size}.gss-c>div{width:100%;height:100%;display:grid;place-items:center;border-radius:12px;font-size:clamp(25px,8cqw,36px);font-weight:700;letter-spacing:-.02em;box-shadow:inset 0 0 0 2.500px color-mix(in srgb,var(--gss-i) 15%,var(--gss-p))}.gss-c>div[data-l]{box-shadow:inset 0 0 0 2.500px color-mix(in srgb,var(--gss-i) 46%,var(--gss-p));animation:gss-in .13s}@keyframes gss-in{50%{transform:scale(1.090)}}
.gss-c>div[data-s]{animation:gss-turn .5s calc(var(--n)*var(--w)) both cubic-bezier(.4,0,.5,1)}@keyframes gss-turn{0%{transform:none;background:transparent;color:var(--gss-i);box-shadow:inset 0 0 0 2.500px color-mix(in srgb,var(--gss-i) 46%,var(--gss-p))}49.900%{transform:rotateX(-90deg);background:transparent;color:var(--gss-i);box-shadow:inset 0 0 0 2.500px color-mix(in srgb,var(--gss-i) 46%,var(--gss-p))}50%{transform:rotateX(90deg);background:var(--c);color:var(--t);box-shadow:none}to{transform:none;background:var(--c);color:var(--t);box-shadow:none}}
.gss-r[data-yes] .gss-c{animation:gss-yes .6s calc(var(--n)*90ms) both cubic-bezier(.3,0,.3,1)}@keyframes gss-yes{35%{transform:translateY(-34%)}60%{transform:none}78%{transform:translateY(-10%)}}
.gss-m{height:54px;display:grid;place-items:center}.gss-m>span{padding:6px 15px;border-radius:14px;background:var(--gss-i);color:var(--gss-p);font-weight:600;animation:gss-m .25s cubic-bezier(.2,.9,.2,1)}@keyframes gss-m{from{opacity:0;transform:translateY(8px)}}
.gss-k{display:grid;gap:7px;max-width:520px;margin:0 auto}.gss-k>div{display:flex;gap:6px;justify-content:center}.gss-k button{flex:1 1 0;min-width:0;max-width:46px;height:56px;padding:0;border:0;border-radius:10px;background:color-mix(in srgb,var(--gss-i) 11%,var(--gss-p));font-size:18px;font-weight:600;cursor:pointer;transition:background .25s,color .25s,transform .12s}.gss-k button:active{transform:scale(.92)}.gss-k button[data-w]{flex-grow:1.600;max-width:74px;font-size:15px;display:grid;place-items:center}@container(max-width:440px){.gss-k>div{gap:5px}}
@media (prefers-reduced-motion:reduce){.gss,.gss *{transition:none!important;animation:none!important}}
@media (prefers-reduced-motion:reduce){.gss-c>div[data-s]{background:var(--c);color:var(--t);box-shadow:none}}
`;

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
/** 2 is in place, 1 is somewhere else, 0 is not in the word. */
const rate = (word: string, answer: string) => { const left = [...answer], out: number[] = [...word].map((c, i) => (c === answer[i] ? ((left[i] = ""), 2) : 0)); [...word].forEach((c, i) => { const k = left.indexOf(c); if (!out[i] && k >= 0) { out[i] = 1; left[k] = ""; } }); return out; };
const onto = (c: string) => { const m = c.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i); if (!m) return "#fff"; const [r, g, b] = m.slice(1).map((v) => (parseInt(v, 16) / 255) ** 2.2); return 0.21 * r! + 0.72 * g! + 0.07 * b! > 0.3 ? "#111113" : "#ffffff"; };

export function Guess({ answer, tries = 6, allow, onDone, right = "#0b8f4d", near = "#f2b500", words = { short: "Too short", unknown: "Not a word I know", found: ["First try", "Brilliant", "Very good", "Well done", "Got it", "Just in time"], lost: "It was" }, ink = "#111113", paper = "#ffffff", className, style }: GuessProps) {
  const goal = answer.toLowerCase(), N = goal.length;
  const [state, setState] = useState<{ done: string[]; now: string; no: number; say: string }>({ done: [], now: "", no: 0, say: "" });
  const [calm, setCalm] = useState(false);
  const [open, setOpen] = useState(0);
  const lock = useRef(false), clock = useRef<number[]>([]);
  useEffect(() => { const q = matchMedia("(prefers-reduced-motion: reduce)"), f = () => setCalm(q.matches), raf = requestAnimationFrame(f), list = clock.current; q.addEventListener("change", f); return () => { cancelAnimationFrame(raf); q.removeEventListener("change", f); list.forEach(clearTimeout); }; }, []);
  const { done, now, no, say } = state, won = done.at(-1) === goal, over = won || done.length >= tries, wait = calm ? 0 : 240;
  const later = (f: () => void, ms: number) => { clock.current.push(window.setTimeout(f, ms)); };
  const tell = (t: string, keep = false) => { setState((s) => ({ ...s, say: t })); if (!keep) later(() => setState((s) => (s.say === t ? { ...s, say: "" } : s)), 1500); };
  const press = (k: string) => {
    if (over || lock.current) return;
    if (k === "del") return setState((s) => ({ ...s, now: s.now.slice(0, -1) }));
    if (k !== "enter") return setState((s) => (s.now.length < N ? { ...s, now: s.now + k } : s));
    const bad = now.length < N ? words.short : allow && !allow(now) ? words.unknown : "";
    if (bad) { setState((s) => ({ ...s, no: s.no + 1 })); return tell(bad); }
    const all = [...done, now], found = now === goal;
    lock.current = true;
    setState((s) => ({ ...s, done: all, now: "", say: "" }));
    later(() => { lock.current = false; setOpen(all.length); if (found) tell(words.found[Math.min(all.length, words.found.length) - 1] ?? "", true); else if (all.length >= tries) tell(`${words.lost} ${goal.toUpperCase()}`, true); if (found || all.length >= tries) onDone?.({ found, tries: all }); }, wait * (N - 1) + (calm ? 0 : 520));
  };
  // The keys take their colour only once the letters have turned.
  const known = useMemo(() => { const m: Record<string, number> = {}; done.slice(0, open).forEach((w) => rate(w, goal).forEach((r, i) => { const c = w[i]!; m[c] = Math.max(m[c] ?? 0, r); })); return m; }, [done, open, goal]);
  const tone = (r: number) => [`color-mix(in srgb,${ink} 62%,${paper})`, near, right][r]!, text = (r: number) => (r ? onto([near, right][r - 1]!) : paper);
  return (
    <div className={`gss${className ? ` ${className}` : ""}`} role="group" aria-label={`Find the word with ${N} letters`} tabIndex={0} style={{ "--gss-i": ink, "--gss-p": paper, "--w": `${wait}ms`, ...style } as CSSProperties}
      onKeyDown={(e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const onKey = (e.target as HTMLElement).tagName === "BUTTON"; if (e.key === "Enter" && !onKey) { e.preventDefault(); press("enter"); } else if (e.key === "Backspace") { e.preventDefault(); press("del"); } else if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase()); }}>
      <style href="aceternal-guess" precedence="default">{CSS}</style>
      <div className="gss-b" role="list" aria-label="Your tries">
        {Array.from({ length: tries }, (_, r) => {
          const w = done[r] ?? (r === done.length ? now : ""), past = r < done.length, marks = past ? rate(w, goal) : [], names = ["not in the word", "in another place", "right"];
          return <div key={`${r}-${r === done.length ? no : 0}`} className="gss-r" role="listitem" data-no={r === done.length && no ? "" : undefined} data-yes={past && won && r === done.length - 1 && open > r ? "" : undefined} aria-label={past ? [...w].map((c, i) => `${c.toUpperCase()} ${names[marks[i]!]}`).join(", ") : w ? w.toUpperCase() : "empty"}>
            {Array.from({ length: N }, (_, i) => <div key={i} className="gss-c" style={{ "--n": i } as CSSProperties}><div key={past ? "p" : "n"} aria-hidden data-l={!past && w[i] ? "" : undefined} data-s={past ? marks[i] : undefined} style={past ? ({ "--c": tone(marks[i]!), "--t": text(marks[i]!) } as CSSProperties) : undefined}>{w[i]?.toUpperCase()}</div></div>)}
          </div>;
        })}
      </div>
      <div className="gss-m" role="status">{say ? <span key={say}>{say}</span> : null}</div>
      <div className="gss-k">
        {ROWS.map((row, i) => <div key={row}>{i === 1 ? <i style={{ flex: 0.5 }} /> : null}{i === 2 ? <button type="button" data-w="" onClick={() => press("enter")}>Enter</button> : null}
          {[...row].map((c) => { const r = known[c]; return <button key={c} type="button" aria-label={c.toUpperCase()} onClick={() => press(c)} style={r === undefined ? undefined : r === 0 ? { background: `color-mix(in srgb,${ink} 62%,${paper})`, color: paper } : { background: tone(r), color: text(r) }}>{c.toUpperCase()}</button>; })}
          {i === 1 ? <i style={{ flex: 0.5 }} /> : null}{i === 2 ? <button type="button" data-w="" aria-label="Delete" onClick={() => press("del")}><svg width="25" height="20" viewBox="0 0 25 20" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8.500 2H21a2.500 2.500 0 0 1 2.500 2.500v11A2.500 2.500 0 0 1 21 18H8.500L1.500 10zM12 7l6 6M18 7l-6 6" /></svg></button> : null}</div>)}
      </div>
    </div>
  );
}

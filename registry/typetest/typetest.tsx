"use client";

/**
 * TypeTest: a typing test with a cursor that glides. Mistakes turn red as you go, and at the end you see how fast you were, second by second.
 *
 * The idea comes from Monkeytype. This is an independent version of it.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

export type TypeResult = { wpm: number; accuracy: number; seconds: number };
export type TypeTestProps = {
  /** What has to be typed. */
  text: string;
  onDone?: (r: TypeResult) => void;
  /** Called by the button at the end. Give a new text, or keep the old one. */
  onAgain?: () => void;
  words?: { start: string; wpm: string; right: string; time: string; again: string; focus: string };
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.typ{box-sizing:border-box;width:100%;color:var(--typ-i);background:var(--typ-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.typ *{box-sizing:border-box}
.typ p,.typ ul,.typ ol{margin:0;padding:0;list-style:none}
:where(.typ) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.typ :focus-visible{outline:3px solid var(--typ-i);outline-offset:2px}
.typ-h{height:52px;display:flex;align-items:baseline;gap:22px;font-size:18px;font-variant-numeric:tabular-nums}.typ-h b{font-size:40px;font-weight:700;letter-spacing:-.045em;line-height:52px;margin-right:7px}
.typ-x{position:relative;display:block;margin-top:14px;font-size:clamp(25px,4vw,36px);line-height:1.6;letter-spacing:-.01em;font-weight:550;cursor:text}.typ-x>span{display:inline}.typ-x>span>span{color:color-mix(in srgb,var(--typ-i) 46%,var(--typ-p));transition:color .08s}.typ-x span[data-s="ok"]{color:var(--typ-i)}.typ-x span[data-s="no"]{color:var(--typ-a);text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:6px}
.typ-x>span{display:inline-block;white-space:pre}
.typ-c{position:absolute;left:0;top:0;width:4px;margin-left:-2px;border-radius:2px;background:var(--typ-a);transition:transform .11s cubic-bezier(.2,.8,.3,1);pointer-events:none}.typ-c[data-rest]{animation:typ-c 1.100s steps(2,jump-none) infinite}@keyframes typ-c{0%{opacity:1}100%{opacity:0}}
.typ input{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;padding:0;font-size:16px;cursor:text}
.typ[data-away] .typ-x>span,.typ[data-away] .typ-c{opacity:.5}
.typ-e{animation:typ-e .5s cubic-bezier(.2,.9,.3,1)}@keyframes typ-e{from{opacity:0;transform:translateY(14px)}}
.typ-n{display:flex;flex-wrap:wrap;gap:8px 44px;align-items:flex-end}.typ-n>div{font-size:18px}.typ-n b{display:block;font-size:clamp(56px,11vw,104px);line-height:.95;letter-spacing:-.06em;font-weight:700;font-variant-numeric:tabular-nums}.typ-n>div+div b{font-size:clamp(34px,5vw,48px);line-height:1.1}
.typ-g{display:block;width:100%;height:150px;margin-top:26px;overflow:visible}.typ-g path{fill:none;stroke:var(--typ-i);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke;stroke-dasharray:1;animation:typ-g 1.100s .15s cubic-bezier(.3,.6,.3,1) backwards}@keyframes typ-g{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}.typ-g line{stroke:color-mix(in srgb,var(--typ-i) 14%,var(--typ-p));stroke-width:2;vector-effect:non-scaling-stroke}
.typ-e button{height:54px;padding:0 28px;margin-top:26px;border:0;border-radius:27px;background:var(--typ-i);color:var(--typ-p)!important;font-size:18px;font-weight:650!important;cursor:pointer}
@media (prefers-reduced-motion:reduce){.typ,.typ *{transition:none!important;animation:none!important}}
`;

type Hit = { t: number; ok: boolean };
const WORDS = { start: "Start typing", wpm: "words a minute", right: "right", time: "seconds", again: "Again", focus: "Press here to go on" };
const right = (typed: string, text: string) => [...typed].filter((c, i) => c === text[i]).length;

export function TypeTest({ text, onDone, onAgain, words = WORDS, ink = "#111113", paper = "#ffffff", accent = "#f0332b", className, style }: TypeTestProps) {
  const box = useRef<HTMLLabelElement>(null), caret = useRef<HTMLSpanElement>(null), field = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [now, setNow] = useState(0);
  const [away, setAway] = useState(true);
  const [seen, setSeen] = useState(text);
  if (seen !== text) { setSeen(text); setTyped(""); setHits([]); setNow(0); }
  const from = hits[0]?.t ?? 0, done = typed.length >= text.length, secs = Math.max(0, ((done ? hits.at(-1)?.t ?? 0 : now) - from) / 1000);
  const speed = (n: number, s: number) => (s > 0.4 ? Math.round(n / 5 / (s / 60)) : 0);
  const wpm = speed(right(typed, text), secs), good = hits.length ? Math.round((hits.filter((h) => h.ok).length / hits.length) * 100) : 100;
  const going = hits.length > 0 && !done;

  useEffect(() => { if (!going) return; const i = setInterval(() => setNow(performance.now()), 250); return () => clearInterval(i); }, [going]);
  useLayoutEffect(() => {
    const put = () => {
      const c = caret.current, b = box.current;
      if (!c || !b) return;
      const l = b.querySelectorAll<HTMLElement>("[data-i]"), el = l[Math.min(typed.length, l.length - 1)], end = typed.length >= l.length;
      if (!el) return;
      const r = el.getBoundingClientRect(), o = b.getBoundingClientRect();
      c.style.height = `${r.height * 0.86}px`; c.style.transform = `translate(${(end ? r.right : r.left) - o.left}px,${r.top - o.top + r.height * 0.07}px)`;
    };
    put();
    const o = new ResizeObserver(put);
    if (box.current) o.observe(box.current);
    document.fonts?.ready.then(put);
    return () => o.disconnect();
  }, [typed, text, done]);

  const write = (s: string) => {
    if (done) return;
    const v = s.slice(0, text.length), t = performance.now();
    if (v.length > typed.length) {
      const h = [...hits, ...[...v.slice(typed.length)].map((c, i) => ({ t, ok: c === text[typed.length + i] }))];
      setHits(h); setNow(t);
      if (v.length === text.length) { const sec = (t - h[0]!.t) / 1000; onDone?.({ wpm: speed(right(v, text), sec), accuracy: Math.round((h.filter((x) => x.ok).length / h.length) * 100), seconds: Math.round(sec) }); }
    }
    setTyped(v);
  };
  const again = () => { setTyped(""); setHits([]); setNow(0); onAgain?.(); requestAnimationFrame(() => field.current?.focus()); };

  let line = "";
  if (done) {
    // Speed over the three seconds around each moment.
    const n = Math.max(8, Math.min(40, Math.round(secs * 1.5))), pts = Array.from({ length: n }, (_, i) => { const m = (i / (n - 1)) * secs, a = Math.max(0, m - 1.5), b = Math.min(secs, m + 1.5); return hits.filter((h) => h.ok && (h.t - from) / 1000 >= a && (h.t - from) / 1000 <= b).length / 5 / (Math.max(0.5, b - a) / 60); });
    const top = Math.max(1, ...pts) * 1.08, xy = pts.map((p, i) => [+((i / (n - 1)) * 1000).toFixed(1), +(150 - (p / top) * 146).toFixed(1)] as const);
    line = xy.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = xy[i - 1]!, m = ((a + x) / 2).toFixed(1); return `C${m} ${b} ${m} ${y} ${x} ${y}`; }).join("");
  }
  // Every word with where it starts, so that a word is never split over two lines.
  const list = text.match(/\S+\s*/g) ?? [], starts = list.map((_, i) => list.slice(0, i).join("").length);
  return (
    <div data-away={(away && going) || undefined} className={`typ${className ? ` ${className}` : ""}`} style={{ "--typ-i": ink, "--typ-p": paper, "--typ-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-typetest" precedence="default">{CSS}</style>
      {done ? (
        <div className="typ-e">
          <div className="typ-n" role="status"><div><b>{wpm}</b>{words.wpm}</div><div><b>{good}%</b>{words.right}</div><div><b>{Math.round(secs)}</b>{words.time}</div></div>
          <svg className="typ-g" viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden><line x1="0" x2="1000" y1="150" y2="150" /><path d={line} pathLength={1} /></svg>
          <button type="button" onClick={again}>{words.again}</button>
        </div>
      ) : (
        <>
          <div className="typ-h">{going ? away ? words.focus : <><span><b>{wpm}</b>{words.wpm}</span><span><b>{good}%</b>{words.right}</span></> : words.start}</div>
          <label ref={box} className="typ-x">
            {list.map((w, i) => <span key={i} aria-hidden>{[...w].map((c, j) => { const at = starts[i]! + j; return <span key={j} data-i data-s={at < typed.length ? (typed[at] === c ? "ok" : "no") : undefined}>{at < typed.length && typed[at] !== c && c === " " ? "·" : c}</span>; })}</span>)}
            <span ref={caret} className="typ-c" data-rest={!going || undefined} aria-hidden />
            <input ref={field} value={typed} aria-label={`Type this: ${text}`} autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false} onFocus={() => setAway(false)} onBlur={() => setAway(true)} onPaste={(e) => e.preventDefault()} onChange={(e) => write(e.target.value)} />
          </label>
        </>
      )}
    </div>
  );
}

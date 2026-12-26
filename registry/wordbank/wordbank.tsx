"use client";

/**
 * WordBank: build a sentence out of loose words. Press one and it flies up into the line, press it again and it flies home.
 *
 * The idea comes from the exercises on Duolingo. This is an independent version of it.
 */

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type WordBankProps = {
  /** What to build, such as a sentence to translate. */
  prompt: ReactNode;
  words: string[];
  /** The right answer, as the words with spaces between them. Give several if there are several. */
  answer: string | string[];
  onDone?: (right: boolean, text: string) => void;
  /** Called by the button after a right answer. */
  onNext?: () => void;
  checkText?: string;
  nextText?: string;
  rightText?: string;
  wrongText?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.wbk{box-sizing:border-box;width:100%;color:var(--wbk-i);background:var(--wbk-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.wbk *{box-sizing:border-box}
.wbk p,.wbk ul,.wbk ol{margin:0;padding:0;list-style:none}
:where(.wbk) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.wbk :focus-visible{outline:3px solid var(--wbk-i);outline-offset:2px}
.wbk-ask{font-size:clamp(24px,5.500vw,34px);line-height:1.12;font-weight:650;letter-spacing:-.04em;margin-bottom:22px!important;text-wrap:balance}
.wbk-line{display:flex;flex-wrap:wrap;align-content:flex-start;gap:12px 8px;min-height:124px;padding:0 0 4px;background:repeating-linear-gradient(transparent 0 58px,color-mix(in srgb,var(--wbk-i) 18%,var(--wbk-p)) 58px 60px,transparent 60px 64px)}
.wbk-bank{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 8px;margin:30px 0 28px;min-height:52px}
.wbk-hole{border-radius:14px;background:color-mix(in srgb,var(--wbk-i) 9%,var(--wbk-p))}.wbk-hole:not([data-out])>span{visibility:hidden}
.wbk-w{display:block;height:52px;padding:0 16px;border:2px solid color-mix(in srgb,var(--wbk-i) 20%,var(--wbk-p));border-bottom-width:5px;border-radius:14px;background:var(--wbk-p);font-size:19px!important;font-weight:550!important;cursor:pointer;white-space:nowrap;position:relative}.wbk-w:active{border-bottom-width:2px;height:49px;margin-top:3px}
.wbk-hole>span{display:block;height:52px;padding:0 18px;font-size:19px;font-weight:550;white-space:nowrap}
.wbk-line[data-s="right"] .wbk-w{border-color:#0b7a50;color:#075c3b;background:#dff5e9;animation:wbk-hop .5s calc(var(--n)*55ms) cubic-bezier(.3,1.6,.5,1) both}@keyframes wbk-hop{40%{transform:translateY(-14px)}}
.wbk-line[data-s="wrong"]{animation:wbk-no .4s}.wbk-line[data-s="wrong"] .wbk-w[data-bad]{border-color:#c4201d;color:#a31512;background:#ffe5e3}@keyframes wbk-no{25%{transform:translateX(-9px)}50%{transform:translateX(7px)}75%{transform:translateX(-4px)}}
.wbk-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:56px}.wbk-foot p{font-weight:600;font-size:18px}.wbk-go{flex:none;height:56px;min-width:132px;padding:0 26px;border:0;border-radius:28px;background:var(--wbk-a);color:#fff!important;font-size:18px!important;font-weight:650!important;cursor:pointer;transition:background-color .25s,opacity .25s}.wbk-go:disabled{background:color-mix(in srgb,var(--wbk-i) 12%,var(--wbk-p));color:color-mix(in srgb,var(--wbk-i) 62%,var(--wbk-p))!important;cursor:default}
@media (prefers-reduced-motion:reduce){.wbk,.wbk *{transition:none!important;animation:none!important}}
`;

const plain = (s: string) => s.toLowerCase().replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();

export function WordBank({ prompt, words, answer, onDone, onNext, checkText = "Check", nextText = "Next", rightText = "That is right", wrongText = "Not yet. The red words are out of place", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: WordBankProps) {
  const [line, setLine] = useState<number[]>([]);
  const [state, setState] = useState<"" | "right" | "wrong">("");
  const root = useRef<HTMLDivElement>(null);
  const was = useRef<Map<string, DOMRect> | null>(null);
  const focus = useRef<string | null>(null);
  const tiles = () => [...root.current!.querySelectorAll<HTMLElement>("[data-w]")];
  const change = (next: number[]) => {
    was.current = new Map(tiles().map((el) => [el.dataset.w!, el.getBoundingClientRect()]));
    const a = document.activeElement as HTMLElement | null;
    focus.current = a && root.current!.contains(a) ? (a.dataset.w ?? null) : null;
    setState("");
    setLine(next);
  };
  useLayoutEffect(() => {
    const old = was.current;
    was.current = null;
    if (!old) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const el of tiles()) {
      if (el.dataset.w === focus.current) el.focus({ preventScroll: true });
      const a = old.get(el.dataset.w!);
      if (!a || calm) continue;
      const b = el.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top;
      if (Math.abs(x) + Math.abs(y) < 1) continue;
      const far = Math.abs(y) > 60;
      el.style.zIndex = far ? "3" : "1";
      el.animate([{ transform: `translate(${x}px,${y}px)` }, ...(far ? [{ transform: `translate(${x * 0.4}px,${y * 0.4}px) scale(1.08)`, offset: 0.45 }] : []), { transform: "none" }], { duration: far ? 380 : 260, easing: "cubic-bezier(.3,.9,.3,1)" }).onfinish = () => { el.style.zIndex = ""; };
    }
  }, [line]);
  const answers = [answer].flat();
  const text = line.map((i) => words[i]).join(" ");
  const check = () => {
    if (state === "right") return onNext?.();
    const right = answers.some((a) => plain(a) === plain(text));
    setState(right ? "right" : "wrong");
    onDone?.(right, text);
  };
  // Compared with the answer that agrees in the most places.
  const score = (a: string) => { const w = plain(a).split(" "); return line.filter((i, n) => plain(words[i]!) === w[n]).length; };
  const best = plain(answers.reduce((a, b) => (score(b) > score(a) ? b : a))).split(" ");
  return (
    <div ref={root} className={`wbk${className ? ` ${className}` : ""}`} style={{ "--wbk-i": ink, "--wbk-p": paper, "--wbk-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-wordbank" precedence="default">{CSS}</style>
      <div className="wbk-ask" role="heading" aria-level={3}>{prompt}</div>
      <div key={state === "wrong" ? "no" : "line"} className="wbk-line" role="group" aria-label="Your sentence" data-s={state || undefined}>
        {line.map((i, n) => <button key={i} type="button" className="wbk-w" data-w={i} data-bad={plain(words[i]!) !== best[n] ? "" : undefined} disabled={state === "right"} aria-label={`${words[i]}, take out`} style={{ "--n": n } as CSSProperties} onClick={() => change(line.filter((k) => k !== i))}>{words[i]}</button>)}
      </div>
      <div className="wbk-bank" role="group" aria-label="Words">
        {words.map((w, i) => line.includes(i) ? <div key={i} className="wbk-hole" aria-hidden><span>{w}</span></div> : <button key={i} type="button" className="wbk-w" data-w={i} disabled={state === "right"} onClick={() => change([...line, i])}>{w}</button>)}
      </div>
      <div className="wbk-foot"><p role="status" style={{ color: state === "right" ? "color-mix(in srgb,#0b9a62 65%,var(--wbk-i))" : state === "wrong" ? "color-mix(in srgb,#e5352f 70%,var(--wbk-i))" : undefined }}>{state === "right" ? rightText : state === "wrong" ? wrongText : ""}</p><button type="button" className="wbk-go" disabled={!line.length || (state === "right" && !onNext)} style={state === "right" && onNext ? { background: "#0b7a50" } : undefined} onClick={check}>{state === "right" ? nextText : checkText}</button></div>
    </div>
  );
}

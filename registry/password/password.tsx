"use client";

/*
  Password: a field for a new password. Every demand folds up into a tick once it is met, so what is left to read is
  what is left to do. The dots turn into letters one by one when you look. Self-contained: React only.
*/

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export type PasswordRule = { text: string; test: (value: string) => boolean };

export type PasswordProps = {
  label?: string;
  rules?: PasswordRule[];
  /** `ok` is true when every rule is met. */
  onChange?: (value: string, ok: boolean) => void;
  name?: string;
  /** Shown when all rules are met. */
  doneText?: string;
  /** Offers to make one. Pass false to leave it out. */
  makeText?: string | false;
  ink?: string;
  paper?: string;
  accent?: string;
  /** Colour of a rule that is met. */
  right?: string;
  className?: string;
  style?: CSSProperties;
};

const RULES: PasswordRule[] = [
  { text: "12 characters", test: (v) => v.length >= 12 },
  { text: "A capital", test: (v) => /\p{Lu}/u.test(v) },
  { text: "A number", test: (v) => /\d/.test(v) },
  { text: "A sign, like ! or ?", test: (v) => /[^\p{L}\d\s]/u.test(v) },
];
const EASE = "cubic-bezier(.25,1.1,.3,1)";
const CSS = `
.pwd{width:100%;font-size:16px;line-height:1.35}
.pwd-top{display:flex;justify-content:space-between;align-items:center;min-height:44px;margin:0 4px 2px;font-weight:550}
.pwd button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.pwd button:focus-visible{outline:2.5px solid var(--pwd-ring);outline-offset:-2px}
.pwd-box{position:relative;height:62px;border-radius:19px;overflow:hidden;transition:box-shadow .2s}
.pwd-box:focus-within{box-shadow:0 0 0 2.5px var(--pwd-ring)}
.pwd-box input,.pwd-play{position:absolute;inset:0 62px 0 0;box-sizing:border-box;padding:0 0 0 19px;border:0;outline:0;background:none;color:inherit;font:500 20px/62px ui-monospace,"Cascadia Mono",Consolas,Menlo,monospace;letter-spacing:0;white-space:pre;overflow:hidden}
.pwd-box input{width:calc(100% - 62px)}
.pwd-box input::-ms-reveal{display:none}
.pwd-play span{position:relative;display:inline-block;width:1ch;height:62px;text-align:center}
.pwd-play i,.pwd-play b{position:absolute;inset:0;font-weight:inherit;font-style:normal}
.pwd-play i::before{content:"";position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4.5px;border-radius:5px;background:currentColor}
.pwd-eye{position:absolute;right:6px;top:6px;width:50px;height:50px;border-radius:14px;display:grid;place-items:center;padding:0}
.pwd-eye path,.pwd-eye circle{transition:d .3s ${EASE},opacity .2s,r .3s ${EASE}}
.pwd-list{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0;padding:0;list-style:none}
.pwd-rule{display:inline-grid;grid-template-columns:20px 1fr;align-items:center;height:36px;box-sizing:border-box;padding:0 8px;border-radius:18px;transition:grid-template-columns .42s ${EASE},background-color .25s,color .25s}
.pwd-rule[data-met=true]{grid-template-columns:20px 0fr}
.pwd-rule>span{min-width:0;overflow:hidden;white-space:nowrap}
.pwd-rule>span>span{display:block;padding:0 6px 0 7px}
.pwd-rule svg path{stroke-dasharray:1;transition:stroke-dashoffset .28s .06s}
.pwd-say{min-height:24px;margin:10px 4px 0}
@media(prefers-reduced-motion:reduce){.pwd *{transition:none!important}}
`;

export function Password({ label = "New password", rules = RULES, onChange, name, doneText = "That is a strong one", makeText = "Make one for me", ink = "#111113", paper = "#ffffff", accent = "#1d3bff", right = "#12a150", className, style }: PasswordProps) {
  const field = useRef<HTMLInputElement>(null);
  const play = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  const [seen, setSeen] = useState(false);
  const [film, setFilm] = useState<{ to: boolean; text: string; roll: boolean; from: number } | null>(null);
  const [caps, setCaps] = useState(false);
  const id = useId();
  const met = rules.map((r) => r.test(value));
  const ok = value.length > 0 && met.every(Boolean);

  const save = (v: string) => {
    setValue(v);
    onChange?.(v, v.length > 0 && rules.every((r) => r.test(v)));
  };
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const show = (to: boolean, text = value, roll = false) => {
    setSeen(to);
    if (text && !calm()) setFilm({ to, text, roll, from: roll ? 0 : (field.current?.scrollLeft ?? 0) });
  };
  // While the dots turn, a picture of them lies where the real text is.
  useEffect(() => {
    const p = play.current;
    if (!film || !p) return;
    p.scrollLeft = film.from;
    const all = [...p.children] as HTMLElement[];
    const gap = Math.min(28, 380 / all.length);
    const moves = all.flatMap((c, i) => {
      const [dot, letter] = [c.firstElementChild!, c.lastElementChild!];
      const small = { transform: "scale(0)", opacity: 0 };
      const big = { transform: "none", opacity: 1 };
      const late = { duration: 230, delay: (film.roll ? i : all.length - 1 - i) * gap, easing: EASE, fill: "both" as const };
      if (film.roll) return [dot.animate([small, small], late), letter.animate([{ transform: "translateY(40px)", opacity: 0 }, big], { ...late, duration: 340 })];
      return [dot.animate(film.to ? [big, small] : [small, big], late), letter.animate(film.to ? [small, big] : [big, small], late)];
    });
    let off = false;
    void Promise.all(moves.map((m) => m.finished)).then(() => !off && setFilm(null)).catch(() => {});
    return () => {
      off = true;
      moves.forEach((m) => m.cancel());
    };
  }, [film]);

  const make = () => {
    // No letters that look alike.
    const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnpqrstuvwxyz", "23456789", "!?#%&*+-="];
    const any = sets.join("");
    const pick = (s: string) => {
      const n = new Uint32Array(1);
      const top = Math.floor(2 ** 32 / s.length) * s.length;
      do crypto.getRandomValues(n);
      while (n[0]! >= top);
      return s[n[0]! % s.length]!;
    };
    let out = "";
    do out = Array.from({ length: 16 }, () => pick(any)).join("");
    while (!sets.every((s) => [...out].some((c) => s.includes(c))));
    save(out);
    show(true, out, true);
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  return (
    <div className={`pwd ${className ?? ""}`} style={{ color: ink, "--pwd-ring": accent, ...style } as CSSProperties}>
      <div className="pwd-top">
        <label htmlFor={id}>{label}</label>
        {makeText ? <button type="button" onClick={make} style={{ height: 44, padding: "0 8px", margin: "0 -8px 0 0", borderRadius: 11, color: accent, fontWeight: 550 }}>{makeText}</button> : null}
      </div>
      <div className="pwd-box" style={{ background: soft(6) }}>
        <input
          ref={field}
          id={id}
          name={name}
          type={seen ? "text" : "password"}
          autoComplete="new-password"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby={`${id}r`}
          value={value}
          onChange={(e) => (setFilm(null), save(e.target.value))}
          onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
          onBlur={() => setCaps(false)}
          style={{ opacity: film ? 0 : 1 }}
        />
        {film ? <div ref={play} className="pwd-play" aria-hidden style={{ pointerEvents: "none" }}>{[...film.text].map((c, i) => <span key={i}><i style={{ opacity: film.roll || !film.to ? 0 : 1 }} /><b style={{ opacity: film.roll || film.to ? 0 : 1 }}>{c}</b></span>)}</div> : null}
        <button type="button" className="pwd-eye" aria-label="Show the password" aria-pressed={seen} onClick={() => show(!seen)}>
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path style={{ d: `path("${seen ? "M3 13Q13 2 23 13" : "M3 12Q13 18 23 12"}")` } as CSSProperties} d={seen ? "M3 13Q13 2 23 13" : "M3 12Q13 18 23 12"} />
            <path style={{ opacity: seen ? 1 : 0 }} d="M3 13Q13 24 23 13" />
            <path style={{ opacity: seen ? 0 : 1 }} d="M7 15.500l-1.5 3M13 16.500v3.500M19 15.500l1.5 3" />
            <circle cx="13" cy="13" r={seen ? 3.2 : 0} fill="currentColor" stroke="none" />
          </svg>
        </button>
      </div>
      <ul id={`${id}r`} className="pwd-list">
        {rules.map((r, i) => (
          <li key={r.text} className="pwd-rule" data-met={met[i]} style={{ background: met[i] ? right : soft(6), color: met[i] ? paper : soft(78) }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="10" cy="10" r="5.5" strokeWidth="1.8" style={{ opacity: met[i] ? 0 : 0.7, transition: "opacity .2s" }} />
              <path pathLength={1} d="M5 10.500l3.4 3.400L15.2 6.5" style={{ strokeDashoffset: met[i] ? 0 : 1, opacity: met[i] ? 1 : 0 }} />
            </svg>
            <span><span>{r.text}<span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{met[i] ? ", done" : ", still needed"}</span></span></span>
          </li>
        ))}
      </ul>
      <p className="pwd-say" role="status" style={{ color: caps ? ink : `color-mix(in oklab, ${right} 80%, ${ink})`, fontWeight: 550 }}>{caps ? "Caps Lock is on" : ok ? doneText : ""}</p>
      <style href="aceternal-password" precedence="default">{CSS}</style>
    </div>
  );
}

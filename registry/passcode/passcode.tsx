"use client";

/*
  Passcode: the field for a code from a message or an app. A pasted code runs in digit by digit, a wrong one falls
  out, and a right one closes up into a single tick. One real input does the work. Self-contained: React only.
*/

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

export type PasscodeProps = {
  length?: number;
  /** Runs when the last digit is in. Say whether the code is right. */
  onComplete: (code: string) => boolean | Promise<boolean>;
  /** Shows a button for a new code. */
  onResend?: () => void;
  /** Seconds before a new code can be asked for. */
  wait?: number;
  label?: string;
  rightText?: string;
  wrongText?: string;
  resendText?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  /** Colour of the tick. */
  right?: string;
  wrong?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.1,.3,1)";
const CSS = `
.psc{width:100%;font-size:16px;line-height:1.4}
.psc-row{position:relative;display:flex;justify-content:center;gap:clamp(5px,1.6vw,9px)}
.psc-cell{position:relative;flex:0 1 58px;min-width:0;height:70px;border-radius:17px;display:grid;place-items:center;overflow:hidden;font-size:30px;font-weight:550;font-variant-numeric:tabular-nums;transition:background-color .3s,color .2s}
.psc-cell[data-half=true]{margin-left:clamp(7px,2vw,14px)}
.psc-cell span{display:block;animation:psc-in .38s ${EASE} backwards}
@keyframes psc-in{from{transform:translateY(64px)}}
.psc-row[data-phase=busy] .psc-cell span{animation:psc-wave .9s ease-in-out infinite}
@keyframes psc-wave{0%,50%,100%{transform:none}25%{transform:translateY(-9px)}}
.psc-ring{position:absolute;top:0;left:0;height:70px;box-sizing:border-box;border-radius:17px;border:2.5px solid;pointer-events:none;transition:transform .3s ${EASE},width .2s,opacity .15s}
.psc-row input{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;outline:0;opacity:0;font-size:30px;cursor:text}
.psc-tick{position:absolute;left:50%;top:50%;margin:-22px 0 0 -22px;pointer-events:none}
.psc-tick path{stroke-dasharray:1;animation:psc-draw .34s .34s cubic-bezier(.4,0,.2,1) backwards}
@keyframes psc-draw{from{stroke-dashoffset:1;opacity:0}1%{opacity:1}}
.psc-say{min-height:48px;margin:14px 0 0;display:flex;align-items:center;justify-content:center;text-align:center}
.psc-say button{min-height:44px;padding:0 14px;border:0;border-radius:12px;background:none;color:inherit;font:inherit;font-weight:550;cursor:pointer;font-variant-numeric:tabular-nums}
.psc-say button:disabled{cursor:default;font-weight:400}
.psc-say button:focus-visible{outline:2px solid currentColor}
@media(prefers-reduced-motion:reduce){.psc *{animation:none!important;transition:none!important}}
`;

export function Passcode({ length = 6, onComplete, onResend, wait = 30, label = "Code", rightText = "That is the one", wrongText = "That code is not right. Try it again", resendText = "Send a new code", ink = "#111113", paper = "#ffffff", accent = "#1d3bff", right = "#12a150", wrong = "#d92d20", className, style }: PasscodeProps) {
  const row = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [code, setCode] = useState("");
  const [at, setAt] = useState(0);
  const [first, setFirst] = useState(0); // digits from here on came in together
  const [phase, setPhase] = useState<"idle" | "busy" | "right">("idle");
  const [failed, setFailed] = useState(false);
  const [focus, setFocus] = useState(false);
  const [left, setLeft] = useState(wait);
  const alive = useRef(true);
  const here = Math.min(at, length - 1);
  const cells = () => [...(row.current?.querySelectorAll<HTMLElement>(".psc-cell") ?? [])];
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);
  useEffect(() => {
    if (!onResend || left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left, onResend]);

  // The ring sits on the cell that is next, and the digit in it is selected, so typing replaces it.
  useLayoutEffect(() => {
    const f = field.current;
    const put = () => {
      const c = cells()[here];
      if (!c || !ring.current) return;
      ring.current.style.transform = `translateX(${c.offsetLeft}px)`;
      ring.current.style.width = `${c.offsetWidth}px`;
    };
    put();
    if (f && document.activeElement === f) f.setSelectionRange(at, Math.min(at + 1, code.length));
    const ro = new ResizeObserver(put);
    if (row.current) ro.observe(row.current);
    return () => ro.disconnect();
  }, [at, here, code, focus]);

  const check = async (v: string) => {
    setPhase("busy");
    let good = false;
    try {
      good = await onComplete(v);
    } catch {}
    if (!alive.current) return;
    const all = cells();
    if (good) {
      setPhase("right");
      if (calm()) return;
      // Every cell slides to the middle, the outer ones first.
      const mid = row.current!.clientWidth / 2;
      all.forEach((c, i) => {
        const dx = mid - c.offsetLeft - c.offsetWidth / 2;
        c.animate([{ transform: "none" }, { transform: `translateX(${dx}px)` }], { duration: 420, delay: Math.min(i, all.length - 1 - i) * 35, easing: "cubic-bezier(.5,0,.15,1)", fill: "both" });
      });
      return;
    }
    if (!calm()) {
      row.current!.animate([0, -9, 8, -6, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 380 });
      const falls = all.map((c, i) => c.firstElementChild?.animate([{ transform: "none" }, { transform: `translateY(66px) rotate(${i % 2 ? 14 : -14}deg)` }], { duration: 300, delay: 150 + i * 38, easing: "cubic-bezier(.5,0,.9,.6)", fill: "both" }).finished);
      await Promise.all(falls).catch(() => {});
      if (!alive.current) return;
    }
    setCode("");
    setAt(0);
    setFirst(0);
    setFailed(true);
    setPhase("idle");
  };
  const put = (raw: string, caret: number) => {
    if (phase !== "idle") return;
    const next = raw.replace(/\D/g, "").slice(0, length);
    let same = 0;
    while (same < next.length && next[same] === code[same]) same++;
    setFirst(same);
    setCode(next);
    setAt(Math.min(caret, next.length));
    if (next) setFailed(false);
    if (next.length === length && next !== code) void check(next);
  };

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const done = phase === "right";
  return (
    <div className={`psc ${className ?? ""}`} style={{ color: ink, ...style }}>
      <div ref={row} className="psc-row" data-phase={phase}>
        {Array.from({ length }, (_, i) => (
          <div key={i} className="psc-cell" aria-hidden data-half={length > 4 && length % 2 === 0 && i === length / 2} style={{ background: done ? right : failed ? `color-mix(in oklab, ${wrong} 11%, ${paper})` : soft(7), color: done ? "transparent" : ink }}>
            {code[i] ? <span key={code[i]} style={{ animationDelay: `${phase === "busy" ? i * 70 : Math.max(0, i - first) * 45}ms` }}>{code[i]}</span> : null}
          </div>
        ))}
        <div ref={ring} aria-hidden className="psc-ring" style={{ borderColor: accent, opacity: focus && phase === "idle" ? 1 : 0 }} />
        <input
          ref={field}
          aria-label={`${label}, ${length} digits`}
          aria-invalid={failed}
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          readOnly={phase !== "idle"}
          onFocus={() => {
            setFocus(true);
            setAt(code.length);
          }}
          onBlur={() => setFocus(false)}
          onChange={(e) => put(e.target.value, e.target.value.slice(0, e.target.selectionStart ?? length).replace(/\D/g, "").length)}
          onPaste={(e) => {
            const v = e.clipboardData.getData("text").replace(/\D/g, "");
            if (v.length < length) return;
            e.preventDefault();
            put(v, length);
          }}
          onClick={(e) => {
            const i = cells().findIndex((c) => e.clientX < c.getBoundingClientRect().right + 5);
            setAt(Math.min(i < 0 ? length : i, code.length));
          }}
          onKeyDown={(e) => {
            const to = { ArrowLeft: Math.max(0, here - 1), ArrowRight: Math.min(code.length, at + 1), Home: 0, End: code.length }[e.key];
            if (to === undefined || e.shiftKey) return;
            e.preventDefault();
            setAt(to);
          }}
        />
        {done ? <svg className="psc-tick" width="44" height="44" viewBox="0 0 44 44" fill="none" stroke={paper} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path pathLength={1} d="M11 23.5l7.5 7.5L33.5 14" /></svg> : null}
      </div>
      <div className="psc-say">
        <span role="status" style={{ color: failed ? wrong : ink, fontWeight: 500 }}>{done ? rightText : failed ? wrongText : ""}</span>
        {onResend && !done && !failed ? (
          <button
            type="button"
            disabled={left > 0 || phase === "busy"}
            onClick={() => {
              onResend();
              setLeft(wait);
              setCode("");
              setAt(0);
              field.current?.focus();
            }}
            style={{ color: left > 0 ? soft(64) : accent }}
          >
            {left > 0 ? `${resendText} in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : resendText}
          </button>
        ) : null}
      </div>
      <style href="aceternal-passcode" precedence="default">{CSS}</style>
    </div>
  );
}

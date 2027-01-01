"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/*
  CopyLink: a button that shows what it copied. Press it and it opens to the address, a selection runs over it from end
  to end, and it closes again with a tick. One press, and you have seen the link you are about to paste. React only.
*/

export type CopyLinkProps = {
  /** What goes to the clipboard. */
  value: string;
  /** What is shown of it. The address without https:// and www. if left out. */
  show?: string;
  children?: string;
  /** Word at the end. */
  done?: string;
  /** Word if the browser does not allow it. */
  failed?: string;
  /** Height of the button, in px. Everything else follows. */
  size?: number;
  paper?: string;
  ink?: string;
  /** Colour of the selection, and of the words in it. */
  accent?: string;
  accentInk?: string;
  onCopy?: (value: string) => void;
  className?: string;
  style?: CSSProperties;
};

type Step = "rest" | "show" | "done" | "failed";

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
const SHOW = 1150, HOLD = 1500;
const CSS = `
.cpl{position:relative;display:inline-block;height:var(--s);max-width:100%;padding:0;border:0;border-radius:calc(var(--s)/2);background:var(--paper);color:var(--ink);font-family:inherit;font-size:calc(var(--s)*.31);font-weight:560;letter-spacing:-.014em;cursor:pointer;overflow:hidden;vertical-align:top;outline-offset:3px;outline-color:var(--accent);transition:width .5s ${SPRING},scale .3s ${SPRING};-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.cpl:active{scale:.97}
.cpl>span{position:absolute;left:50%;top:0;display:flex;align-items:center;gap:.55em;height:100%;padding:0 1.5em;width:max-content;box-sizing:border-box;white-space:nowrap;translate:-50% 0;transition:transform .45s ${SPRING},opacity .2s}
.cpl>span[data-at=before]{transform:translateY(75%);opacity:0}
.cpl>span[data-at=after]{transform:translateY(-75%);opacity:0}
.cpl svg{width:1.25em;height:1.25em;flex:none}
.cpl em,.cpl em i{overflow:hidden;text-overflow:ellipsis}
.cpl em{position:relative;min-width:0;font-style:normal;font-weight:500;padding:.24em .2em;margin:0 -.2em}
.cpl em i{position:absolute;inset:0;padding:inherit;font-style:normal;border-radius:.18em;background:var(--accent);color:var(--accent-ink);clip-path:inset(0 100% 0 0)}
.cpl[data-step=show] em i{clip-path:inset(0);transition:clip-path .55s .32s cubic-bezier(.5,0,.15,1)}
.cpl [data-tick] path{stroke-dasharray:1;stroke-dashoffset:1}
.cpl[data-step=done] [data-tick] path{stroke-dashoffset:0;transition:stroke-dashoffset .4s .14s cubic-bezier(.3,0,.1,1)}
.cpl .cpl-h{transition:translate .35s ${SPRING}}
@media (hover:hover){.cpl:hover .cpl-a{translate:-1.200px 1.200px}.cpl:hover .cpl-b{translate:1.200px -1.200px}}
.cpl-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.cpl,.cpl *{transition-duration:.01s!important}}
`;
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24", "aria-hidden": true } as const;
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The new way first. Pages without https, and frames, only know the old one. */
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* below */ }
  const t = document.createElement("textarea"), was = document.activeElement as HTMLElement | null;
  t.value = text;
  t.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.append(t);
  t.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { /* not allowed */ }
  t.remove();
  was?.focus({ preventScroll: true });
  return ok;
}

export function CopyLink({ value, show, children = "Copy link", done = "Copied", failed = "Could not copy", size = 52, paper = "#17171a", ink = "#ffffff", accent = "#2f6bff", accentInk = "#ffffff", onCopy, className, style }: CopyLinkProps) {
  const el = useRef<HTMLButtonElement>(null), timer = useRef(0);
  const [step, setStep] = useState<Step>("rest");
  const [wide, setWide] = useState<number>();
  const [room, setRoom] = useState<number>();
  const text = show ?? value.replace(/^\w+:\/\/(www\.)?/, "").replace(/\/$/, "");

  useEffect(() => () => clearTimeout(timer.current), []);
  useBefore(() => {
    const fit = () => {
      const box = el.current?.parentElement;
      if (box) { const c = getComputedStyle(box); setRoom(box.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)); }
      setWide(el.current?.querySelector<HTMLElement>(`[data-is="${step === "failed" ? "done" : step}"]`)?.offsetWidth);
    };
    fit();
    document.fonts?.ready.then(fit);
  }, [step, text, children, done, failed, size, room]);

  const press = async () => {
    if (step === "show") return;
    clearTimeout(timer.current);
    const ok = await copy(value);
    if (ok) onCopy?.(value);
    setStep(ok ? "show" : "failed");
    const rest = () => { timer.current = window.setTimeout(() => setStep("rest"), HOLD); };
    if (ok) timer.current = window.setTimeout(() => { setStep("done"); rest(); }, SHOW); else rest();
  };

  const order = ["rest", "show", "done"], at = order.indexOf(step === "failed" ? "done" : step);
  const where = (i: number) => (i === at ? undefined : i < at ? "after" : "before");
  return (
    <button ref={el} type="button" data-step={step} onClick={press} className={className ? `cpl ${className}` : "cpl"} style={{ "--s": `${size}px`, "--paper": paper, "--ink": ink, "--accent": accent, "--accent-ink": accentInk, width: wide, ...style } as CSSProperties}>
      <style href="copylink" precedence="default">{CSS}</style>
      <span data-is="rest" data-at={where(0)}>
        <svg {...line}><path className="cpl-h cpl-b" d="M10.500 7.500 12.700 5.300a4.250 4.250 0 0 1 6 6L16.500 13.500" /><path className="cpl-h cpl-a" d="M13.500 16.500 11.300 18.700a4.250 4.250 0 0 1-6-6L7.500 10.500" /><path d="m9.500 14.500 5-5" /></svg>
        {children}
      </span>
      <span data-is="show" data-at={where(1)} style={{ maxWidth: room }} aria-hidden><em>{text}<i>{text}</i></em></span>
      <span data-is="done" data-at={where(2)} aria-hidden>
        {step === "failed" ? null : <svg {...line} strokeWidth={2.6} data-tick=""><path pathLength={1} d="m5 12.800 4.600 4.600L19 7" /></svg>}
        {step === "failed" ? failed : done}
      </span>
      <i className="cpl-v" role="status">{step === "done" ? done : step === "failed" ? failed : ""}</i>
    </button>
  );
}

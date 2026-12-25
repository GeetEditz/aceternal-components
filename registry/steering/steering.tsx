"use client";

/**
 * Steering: talk to an assistant while it works. A note waits for the next step and glides into the plan when it is picked up, or it goes in right now.
 *
 * The idea comes from Agent Steering by affectUI. This is an independent version of it.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

export type SteeringProps = {
  title: string;
  steps: string[];
  /** Seconds each step takes. */
  seconds?: number;
  placeholder?: string;
  words?: { next: string; now: string; waits: string; taken: string; done: string; step: (n: number, of: number) => string };
  onSteer?: (text: string, now: boolean) => void;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.stg{box-sizing:border-box;width:100%;color:var(--stg-i);background:var(--stg-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.stg *{box-sizing:border-box}
.stg p,.stg ul,.stg ol{margin:0;padding:0;list-style:none}
:where(.stg) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.stg :focus-visible{outline:3px solid var(--stg-i);outline-offset:2px}
.stg{max-width:560px}
.stg-top{display:flex;justify-content:space-between;gap:12px;align-items:baseline;margin-bottom:14px}.stg-top b{font-size:21px;font-weight:650;letter-spacing:-.03em}.stg-top span{white-space:nowrap;font-variant-numeric:tabular-nums}
.stg li{position:relative;padding:9px 0 9px 40px;font-weight:500}.stg li[data-s=later]{color:color-mix(in srgb,var(--stg-i) 66%,var(--stg-p))}.stg li[data-s=now]{font-weight:650}
.stg li>i{position:absolute;left:0;top:7px;width:26px;height:26px;border-radius:50%;box-shadow:inset 0 0 0 2.5px color-mix(in srgb,var(--stg-i) 12%,transparent);display:grid;place-items:center;transition:background .3s}
.stg li[data-s=done]>i{background:var(--stg-a);box-shadow:none}
.stg li[data-s=now]>i::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--stg-a) var(--turn),transparent 0);mask:radial-gradient(circle,transparent 9.5px,#000 10.5px);-webkit-mask:radial-gradient(circle,transparent 9.5px,#000 10.5px);animation:stg-go var(--s) linear both}
@property --turn{syntax:"<percentage>";inherits:false;initial-value:0%}@keyframes stg-go{from{--turn:0%}to{--turn:100%}}
.stg li>i path{stroke-dasharray:1;animation:stg-tick .35s .05s both}@keyframes stg-tick{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.stg-note{display:flex;gap:12px;justify-content:space-between;align-items:center;margin-top:9px;padding:10px 14px;border-radius:14px;background:var(--stg-a);color:#fff;font-weight:600;line-height:1.25;overflow-wrap:anywhere}.stg-note span{font-size:15px;white-space:nowrap}
.stg-wait{min-height:8px;padding-top:6px}
.stg form{margin-top:12px;padding:8px;border-radius:22px;background:color-mix(in srgb,var(--stg-i) 6%,var(--stg-p))}
.stg input{width:100%;height:46px;padding:0 12px;border:0;border-radius:14px;background:none;color:inherit;font:inherit;outline:none}.stg input::placeholder{color:color-mix(in srgb,var(--stg-i) 66%,var(--stg-p));opacity:1}.stg input:focus-visible{outline:none}.stg form:focus-within{box-shadow:0 0 0 3px var(--stg-i)}
.stg form div{display:flex;gap:7px;flex-wrap:wrap}
.stg-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--stg-i) 8%,transparent)}
.stg-btn[data-main]{background:var(--stg-i);color:var(--stg-p)}.stg-btn:disabled{opacity:.4;cursor:default}
@media (prefers-reduced-motion:reduce){.stg,.stg *{transition:none!important;animation:none!important}}
`;

type Note = { id: number; text: string; step: number | null };
export function Steering({ title, steps, seconds = 4, placeholder = "Tell it something", words = { next: "For the next step", now: "Do it now", waits: "Waiting", taken: "Taken in", done: "Finished", step: (n, of) => `Step ${n} of ${of}` }, onSteer, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: SteeringProps) {
  const root = useRef<HTMLElement>(null);
  const spots = useRef(new Map<string, { x: number; y: number }>());
  const [at, setAt] = useState(0);
  const [again, setAgain] = useState(0);
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const over = at >= steps.length;
  useEffect(() => {
    if (at >= steps.length) return;
    let t: ReturnType<typeof setTimeout>;
    const eye = new IntersectionObserver(([e]) => {
      clearTimeout(t);
      if (e!.isIntersecting)
        t = setTimeout(() => {
          setAt(at + 1);
          if (at + 1 < steps.length) setNotes((n) => n.map((q) => (q.step === null ? { ...q, step: at + 1 } : q)));
        }, seconds * 1000);
    });
    eye.observe(root.current!);
    return () => {
      eye.disconnect();
      clearTimeout(t);
    };
  }, [at, again, steps.length, seconds]);
  // A note that has moved glides there from where it was.
  useLayoutEffect(() => {
    const home = root.current!.getBoundingClientRect();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.current!.querySelectorAll<HTMLElement>("[data-note]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const now = { x: r.left - home.left, y: r.top - home.top };
      const old = spots.current.get(el.dataset.note!);
      if (!calm && old && Math.abs(old.y - now.y) > 2) el.animate([{ transform: `translate(${old.x - now.x}px,${old.y - now.y}px)` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.3,1.25,.4,1)" });
      if (!calm && !old) el.animate([{ transform: "translateY(26px) scale(.94)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.3,1.4,.4,1)" });
      spots.current.set(el.dataset.note!, now);
    });
  }, [notes, at]);
  const send = (now: boolean) => {
    const say = text.trim();
    if (!say || over) return;
    const direct = now || at === steps.length - 1;
    setNotes((n) => [...n, { id: n.length, text: say, step: direct ? at : null }]);
    if (direct) setAgain((a) => a + 1);
    setText("");
    onSteer?.(say, now);
  };
  const chip = (n: Note) => <div key={n.id} className="stg-note" data-note={n.id}>{n.text}<span>{n.step === null ? words.waits : words.taken}</span></div>;
  return (
    <section ref={root} aria-label={title} className={`stg${className ? ` ${className}` : ""}`} style={{ "--stg-i": ink, "--stg-p": paper, "--stg-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-steering" precedence="default">{CSS}</style>
      <div className="stg-top"><b>{title}</b><span role="status">{over ? words.done : words.step(at + 1, steps.length)}</span></div>
      <ol>{steps.map((s, i) => <li key={s} data-s={i < at ? "done" : i === at ? "now" : "later"}><i key={i === at ? again : "r"} style={{ "--s": `${seconds}s` } as CSSProperties}>{i < at ? <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M2.5 7.5l3 3 6-7" pathLength={1} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}</i>{s}{notes.filter((n) => n.step === i).map(chip)}</li>)}</ol>
      <div className="stg-wait">{notes.filter((n) => n.step === null).map(chip)}</div>
      <form onSubmit={(e) => { e.preventDefault(); send(false); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} disabled={over} />
        <div><button className="stg-btn" data-main="" disabled={over || !text.trim()}>{words.next}</button><button type="button" className="stg-btn" disabled={over || !text.trim()} onClick={() => send(true)}>{words.now}</button></div>
      </form>
    </section>
  );
}

"use client";

/**
 * CoCursors: several assistants writing in one text, each with its own pointer. What they change stays a suggestion until you keep it.
 *
 * The idea comes from Agent Cursors by affectUI. This is an independent version of it.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type CoEdit = { id: string; /** Who suggests it. */ by: string; old?: string; new?: string; /** Second it begins. */ at: number };
export type CoBlock = { title?: boolean; parts: (string | CoEdit)[] };
export type CoCursorsProps = {
  writers: { id: string; name: string; color: string }[];
  blocks: CoBlock[];
  words?: { keep: string; drop: string; keepAll: string; left: (n: number) => string; done: string };
  onChange?: (kept: Record<string, boolean>) => void;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ccs{box-sizing:border-box;width:100%;color:var(--ccs-i);background:var(--ccs-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.ccs *{box-sizing:border-box}
.ccs p,.ccs ul,.ccs ol{margin:0;padding:0;list-style:none}
:where(.ccs) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.ccs :focus-visible{outline:3px solid var(--ccs-i);outline-offset:2px}
.ccs{max-width:680px}
.ccs-page{position:relative;padding-bottom:34px}
.ccs p{font-size:19px;line-height:1.7;margin-bottom:16px}.ccs h3{margin:0 0 14px;font-size:clamp(27px,5vw,38px);font-weight:650;letter-spacing:-.045em;line-height:1.2}
.ccs-edit{border-radius:7px;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:2px 0}
.ccs-edit[data-live]{background:color-mix(in srgb,var(--c) 15%,transparent)}.ccs-edit[aria-pressed=true]{background:color-mix(in srgb,var(--c) 30%,transparent)}
.ccs-edit s{text-decoration-thickness:2px;opacity:.55}.ccs-edit ins{text-decoration:none;font-weight:600;color:var(--c)}.ccs-edit[data-kept] ins{color:inherit;font-weight:inherit}
.ccs-cur{position:absolute;left:0;top:0;z-index:3;pointer-events:none;transition:transform .55s cubic-bezier(.35,1,.35,1),opacity .4s}
.ccs-cur svg{display:block}.ccs-cur b{position:absolute;left:14px;top:17px;padding:4px 11px;border-radius:4px 13px 13px 13px;color:#fff;font-size:15px;font-weight:650;white-space:nowrap;line-height:1.3}
.ccs-low{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:44px;font-weight:600}.ccs-low>span{margin-right:auto;display:flex;align-items:center;gap:9px}.ccs-low>span i{width:12px;height:12px;border-radius:50%}
.ccs-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--ccs-i) 8%,transparent)}
.ccs-btn[data-main]{background:var(--ccs-i);color:var(--ccs-p)}
@media (prefers-reduced-motion:reduce){.ccs,.ccs *{transition:none!important;animation:none!important}}
`;

/** A clock in seconds that runs while the thing is on screen. With reduced motion it is at the end at once. */
function useClock(ref: RefObject<HTMLElement | null>, end: number, speed = 1, on = true) {
  const at = useRef(0);
  const [t, setT] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!on) return;
    let [last, frame] = [0, 0];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (n: number) => {
      at.current = calm ? end : Math.min(end, at.current + (last ? Math.min(0.05, (n - last) / 1000) * speed : 0));
      last = n;
      setT(at.current);
      frame = at.current < end ? requestAnimationFrame(tick) : 0;
    };
    const eye = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e!.isIntersecting && at.current < end) frame = requestAnimationFrame(tick);
    });
    eye.observe(ref.current!);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref, end, speed, on, run]);
  const seek = (s: number) => {
    at.current = s;
    setT(s);
    setRun((r) => r + 1);
  };
  return [t, seek] as const;
}

const MOVE = 0.7;
const KEY = 0.045;
export function CoCursors({ writers, blocks, words = { keep: "Keep", drop: "Leave out", keepAll: "Keep all", left: (n) => `${n} suggestions`, done: "All decided" }, onChange, label = "A text written together", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: CoCursorsProps) {
  const root = useRef<HTMLElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const edits = blocks.flatMap((b) => b.parts.filter((p): p is CoEdit => typeof p !== "string"));
  const long = (e: CoEdit) => MOVE + 0.25 + (e.new?.length ?? 0) * KEY;
  const [t] = useClock(root, Math.max(...edits.map((e) => e.at + long(e))) + 0.8);
  const [kept, setKept] = useState<Record<string, boolean>>({});
  const [pick, setPick] = useState<string | null>(null);
  const who = (id: string) => writers.find((q) => q.id === id)!;
  const begun = (e: CoEdit) => t >= e.at + MOVE;
  const open = edits.filter((e) => begun(e) && kept[e.id] === undefined);
  const chosen = open.find((e) => e.id === pick) ?? (t >= edits[edits.length - 1]!.at + long(edits[edits.length - 1]!) ? open[0] : undefined);
  const settle = (ids: string[], yes: boolean) => {
    const next = { ...kept, ...Object.fromEntries(ids.map((i) => [i, yes])) };
    setKept(next);
    setPick(null);
    onChange?.(next);
  };
  // The pointers follow the last letter of what each one is writing.
  useLayoutEffect(() => {
    const home = page.current!.getBoundingClientRect();
    writers.forEach((q, k) => {
      const el = page.current!.querySelector<HTMLElement>(`[data-cur="${k}"]`)!;
      const mine = edits.filter((e) => e.by === q.id);
      const now = [...mine].reverse().find((e) => t >= e.at) ?? mine[0];
      const spot = now && page.current!.querySelector<HTMLElement>(`[data-end="${edits.indexOf(now)}"]`);
      if (!spot) return;
      const r = spot.getBoundingClientRect();
      const early = t < now.at;
      el.style.transform = `translate(${Math.min(home.width - 90, r.left - home.left + (early ? 60 : 1))}px,${r.top - home.top + (early ? 50 : r.height * 0.55)}px)`;
      el.style.opacity = t > 0.15 && open.length + edits.filter((e) => !begun(e)).length ? "1" : "0";
    });
  });
  const part = (e: CoEdit) => {
    const k = edits.indexOf(e);
    const c = who(e.by).color;
    const n = Math.max(0, Math.floor((t - e.at - MOVE - 0.25) / KEY));
    const yes = kept[e.id];
    const end = <span data-end={k} />;
    if (yes !== undefined) return <span key={e.id} className="ccs-edit" data-kept="" style={{ cursor: "inherit" }}><ins>{yes ? e.new : e.old}</ins>{end}</span>;
    if (!begun(e)) return <span key={e.id}>{e.old}{end}</span>;
    return <span key={e.id} className="ccs-edit" data-live="" role="button" tabIndex={0} aria-pressed={chosen === e} aria-label={`${who(e.by).name} suggests ${e.new ? `"${e.new}"` : "to leave this out"}${e.old ? ` for "${e.old}"` : ""}`} onClick={() => setPick(e.id)} onKeyDown={(q) => { if (q.key === "Enter" || q.key === " ") { q.preventDefault(); setPick(e.id); } }} style={{ "--c": c } as CSSProperties}>{e.old ? <s>{e.old}</s> : null}{e.old && e.new ? " " : null}<ins>{e.new?.slice(0, n)}</ins>{end}</span>;
  };
  return (
    <section ref={root} aria-label={label} className={`ccs${className ? ` ${className}` : ""}`} style={{ "--ccs-i": ink, "--ccs-p": paper, "--ccs-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-cocursors" precedence="default">{CSS}</style>
      <div ref={page} className="ccs-page">
        {blocks.map((b, i) => (b.title ? <h3 key={i}>{b.parts.map((p) => (typeof p === "string" ? p : part(p)))}</h3> : <p key={i}>{b.parts.map((p) => (typeof p === "string" ? p : part(p)))}</p>))}
        {writers.map((q, k) => <span key={q.id} className="ccs-cur" data-cur={k} aria-hidden style={{ opacity: 0 }}><svg width="20" height="22" viewBox="0 0 20 22"><path d="M2 2l5.500 17 3.200-7.200L18 9z" fill={q.color} stroke={paper} strokeWidth="2.5" strokeLinejoin="round" /></svg><b style={{ background: q.color }}>{q.name}</b></span>)}
      </div>
      <div className="ccs-low"><span role="status">{chosen ? <><i style={{ background: who(chosen.by).color }} />{who(chosen.by).name}</> : open.length ? words.left(open.length) : edits.every((e) => kept[e.id] !== undefined) ? words.done : ""}</span>{chosen ? <><button type="button" className="ccs-btn" data-main="" onClick={() => settle([chosen.id], true)}>{words.keep}</button><button type="button" className="ccs-btn" onClick={() => settle([chosen.id], false)}>{words.drop}</button>{open.length > 1 ? <button type="button" className="ccs-btn" onClick={() => settle(open.map((e) => e.id), true)}>{words.keepAll}</button> : null}</> : null}</div>
    </section>
  );
}

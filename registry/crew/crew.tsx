"use client";

/**
 * Crew: a lead and its helpers as a small pill. Press it and it opens into the whole group: who has what, who is at work, and the last word between them.
 *
 * The idea comes from Agent Group by affectUI. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type CrewMember = { id: string; name: string; color: string; task: string; state: "waiting" | "working" | "done" };
export type CrewProps = {
  title: string;
  lead: { name: string; color: string };
  members: CrewMember[];
  /** The last message in the group. */
  message?: { from: string; to: string; text: string };
  defaultOpen?: boolean;
  closeText?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.crw{box-sizing:border-box;width:100%;color:var(--crw-i);background:var(--crw-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.crw *{box-sizing:border-box}
.crw p,.crw ul,.crw ol{margin:0;padding:0;list-style:none}
:where(.crw) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.crw :focus-visible{outline:3px solid var(--crw-i);outline-offset:2px}
.crw{position:relative;width:100%;contain:inline-size;display:grid;justify-items:center;background:none;overflow:visible}
.crw-box{position:relative;overflow:hidden;background:var(--crw-i);color:var(--crw-p);transition:width .55s cubic-bezier(.3,1.25,.35,1),height .55s cubic-bezier(.3,1.25,.35,1),border-radius .4s}
.crw :focus-visible{outline-offset:-5px;outline-color:var(--crw-p)}
.crw-pill{all:unset;box-sizing:border-box;position:absolute;left:0;top:0;height:64px;padding:0 24px 0 12px;display:flex;align-items:center;gap:14px;white-space:nowrap;width:max-content;cursor:pointer;font-weight:650;font-size:17px;transition:opacity .2s}
.crw-pill>span{display:flex}.crw-dot{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-style:normal;box-shadow:0 0 0 3px var(--crw-i)}.crw-pill .crw-dot+.crw-dot{margin-left:-13px}
.crw-pill em{font-style:normal;font-weight:500}
.crw-open{position:absolute;left:0;top:0;padding:16px;transition:opacity .3s .1s}
.crw-head{display:flex;align-items:center;gap:13px;line-height:1.2;margin-bottom:8px}.crw-head b{display:block;font-size:18px;font-weight:650;letter-spacing:-.02em}.crw-head button{margin-left:auto;width:44px;height:44px;border:0;border-radius:50%;background:color-mix(in srgb,var(--crw-p) 14%,transparent);display:grid;place-items:center;cursor:pointer}
.crw-open li{display:flex;align-items:center;gap:12px;min-height:52px;line-height:1.2;transition:opacity .3s}.crw-open li .crw-dot{width:34px;height:34px;font-size:15px;margin-left:3px}.crw-open li p{min-width:0}.crw-open li p b{font-weight:650}
.crw-open li>i:last-child{margin-left:auto;flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center}
.crw-spin{border:3px solid color-mix(in srgb,var(--crw-p) 25%,transparent);border-top-color:var(--crw-p);animation:crw-go .9s linear infinite}@keyframes crw-go{to{transform:rotate(1turn)}}
.crw-say{margin-top:8px;padding:13px 15px;border-radius:18px;background:color-mix(in srgb,var(--crw-p) 13%,transparent);line-height:1.3}.crw-say b{display:block;font-size:15px;font-weight:600;margin-bottom:2px}
@media (prefers-reduced-motion:reduce){.crw,.crw *{transition:none!important;animation:none!important}}
`;

export function Crew({ title, lead, members, message, defaultOpen = false, closeText = "Close", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: CrewProps) {
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState({ pill: [260, 64], card: [380, 420], room: 380 });
  useEffect(() => {
    const o = new ResizeObserver(() => setSize({ pill: [pill.current!.offsetWidth, 64], card: [card.current!.offsetWidth, card.current!.offsetHeight], room: root.current!.clientWidth }));
    [pill.current!, card.current!, root.current!].forEach((e) => o.observe(e));
    return () => o.disconnect();
  }, []);
  const [w, h] = open ? size.card : size.pill;
  const work = members.filter((m) => m.state === "working").length;
  const done = members.filter((m) => m.state === "done").length;
  const flip = (to: boolean) => {
    setOpen(to);
    requestAnimationFrame(() => (to ? close : pill).current?.focus({ preventScroll: true }));
  };
  const says = work ? `${work} at work` : done === members.length ? "All done" : `${done} done`;
  return (
    <div ref={root} className={`crw${className ? ` ${className}` : ""}`} style={{ "--crw-i": ink, "--crw-p": paper, "--crw-a": accent, ...style } as CSSProperties} onKeyDown={(e) => { if (e.key === "Escape" && open) flip(false); }}>
      <style href="aceternal-crew" precedence="default">{CSS}</style>
      <div className="crw-box" style={{ width: w, height: h, borderRadius: open ? 30 : 32 }}>
        <button ref={pill} type="button" className="crw-pill" inert={open} aria-expanded={open} onClick={() => flip(true)} style={{ opacity: open ? 0 : 1, maxWidth: size.room }}><span>{[lead, ...members].slice(0, size.room < 360 ? 2 : 4).map((m) => <i key={m.name} className="crw-dot" style={{ background: m.color }}>{m.name[0]}</i>)}</span>{title}<em>{says}</em></button>
        <div ref={card} className="crw-open" inert={!open} role="group" aria-label={title} style={{ width: Math.min(420, size.room), opacity: open ? 1 : 0 }}>
          <div className="crw-head"><i className="crw-dot" style={{ background: lead.color }}>{lead.name[0]}</i><div><b>{title}</b>{lead.name} leads {members.length}, {says.toLowerCase()}</div><button ref={close} type="button" aria-label={closeText} onClick={() => flip(false)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg></button></div>
          <ul>{members.map((m) => <li key={m.id} style={{ opacity: m.state === "waiting" ? 0.55 : 1 }}><i className="crw-dot" style={{ background: m.color }}>{m.name[0]}</i><p><b>{m.name}</b> {m.task}</p>{m.state === "working" ? <i className="crw-spin" role="img" aria-label="working" /> : m.state === "done" ? <i role="img" aria-label="done"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg></i> : <i role="img" aria-label="waiting" />}</li>)}</ul>
          {message ? <div className="crw-say"><b>{message.from} to {message.to}</b>{message.text}</div> : null}
        </div>
      </div>
    </div>
  );
}

"use client";

/**
 * GuardFunnel: what a set of checks lets through, as a funnel. Press a check to see what it stopped, and let something through after all.
 *
 * The idea comes from Guardrail Funnel by affectUI. This is an independent version of it.
 */

import { useState, type CSSProperties } from "react";

export type Held = { id: string; text: string; why: string };
export type Check = { id: string; label: string; /** How many are left after it. */ left: number; color: string; stoppedText?: string; held?: Held[] };
export type GuardFunnelProps = {
  checks: Check[];
  allowText?: string;
  onAllow?: (item: Held, check: Check) => void;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.gfn{box-sizing:border-box;width:100%;color:var(--gfn-i);background:var(--gfn-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.gfn *{box-sizing:border-box}
.gfn p,.gfn ul,.gfn ol{margin:0;padding:0;list-style:none}
:where(.gfn) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.gfn :focus-visible{outline:3px solid var(--gfn-i);outline-offset:2px}
.gfn-row{all:unset;position:relative;display:grid;grid-template-columns:minmax(130px,32%) 1fr;align-items:center;width:100%;height:66px;cursor:pointer;border-radius:16px;transition:background .2s}.gfn-row:is(div){cursor:default}
.gfn-row[aria-expanded=true]{background:color-mix(in srgb,var(--gfn-i) 6%,var(--gfn-p))}
.gfn-row>span{display:grid;line-height:1.25;padding-left:14px}.gfn-row>span b{font-weight:650}.gfn-row>span em{font-style:normal;font-size:15px;font-variant-numeric:tabular-nums}
.gfn-bar{position:relative;height:100%}.gfn-bar i{position:absolute;top:10px;height:46px;border-radius:12px;display:grid;place-items:center;font-style:normal;font-weight:650;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap;transition:left .6s cubic-bezier(.3,1.2,.3,1),width .6s cubic-bezier(.3,1.2,.3,1);animation:gfn-in .6s cubic-bezier(.3,1.2,.4,1) both}@keyframes gfn-in{from{transform:scaleX(.2);opacity:0}}
.gfn-bar svg{position:absolute;left:0;top:56px;width:100%;height:20px;z-index:1}
.gfn-held{margin:12px 0 0;display:grid;gap:8px}
.gfn-held li{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 16px;border-radius:16px;background:color-mix(in srgb,var(--gfn-i) 6%,var(--gfn-p));animation:gfn-up .4s cubic-bezier(.3,1.3,.4,1) both}@keyframes gfn-up{from{opacity:0;transform:translateY(12px)}}
.gfn-held p{min-width:0;line-height:1.3;overflow-wrap:anywhere}.gfn-held p b{display:block;font-weight:650}.gfn-held p span{font-size:15px}
.gfn-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--gfn-i) 8%,transparent)}
.gfn-held .gfn-btn{margin-left:auto;background:var(--gfn-i);color:var(--gfn-p)}
@media (prefers-reduced-motion:reduce){.gfn,.gfn *{transition:none!important;animation:none!important}}
`;

export function GuardFunnel({ checks, allowText = "Let through", onAllow, label = "Checks", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: GuardFunnelProps) {
  const [on, setOn] = useState<string | null>(checks.find((c) => c.held?.length)?.id ?? null);
  const [free, setFree] = useState<string[]>([]);
  // Something let through at one check goes on through all the later ones.
  const extra = (i: number) => checks.slice(0, i + 1).reduce((a, c) => a + (c.held ?? []).filter((h) => free.includes(h.id)).length, 0);
  const left = (i: number) => checks[i]!.left + extra(i);
  const most = checks[0]!.left;
  const open = checks.find((c) => c.id === on);
  const held = open?.held?.filter((h) => !free.includes(h.id)) ?? [];
  return (
    <section aria-label={label} className={`gfn${className ? ` ${className}` : ""}`} style={{ "--gfn-i": ink, "--gfn-p": paper, "--gfn-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-guardfunnel" precedence="default">{CSS}</style>
      {checks.map((c, i) => {
        const w = Math.max(9, (left(i) / most) * 100);
        const next = checks[i + 1] ? Math.max(9, (left(i + 1) / most) * 100) : 0;
        const inner = <><span><b>{c.label}</b><em>{i ? `${(left(i - 1) - left(i)).toLocaleString("en")} ${c.stoppedText ?? "stopped"}` : "came in"}</em></span><div className="gfn-bar"><i style={{ left: `${(100 - w) / 2}%`, width: `${w}%`, background: c.color, animationDelay: `${i * 70}ms` }}>{left(i).toLocaleString("en")}</i>{next ? <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden><path d={`M${50 - w / 2 + 1} 0H${50 + w / 2 - 1}L${50 + next / 2 - 1} 20H${50 - next / 2 + 1}Z`} fill={c.color} opacity=".2" /></svg> : null}</div></>;
        return c.held?.length ? <button key={c.id} type="button" className="gfn-row" aria-expanded={on === c.id} onClick={() => setOn(on === c.id ? null : c.id)}>{inner}</button> : <div key={c.id} className="gfn-row">{inner}</div>;
      })}
      {open ? <ul className="gfn-held" key={open.id}>{held.map((h, i) => <li key={h.id} style={{ animationDelay: `${i * 50}ms` }}><p><b>{h.text}</b><span>{h.why}</span></p><button type="button" className="gfn-btn" aria-label={`${allowText}: ${h.text}`} onClick={() => { setFree((f) => [...f, h.id]); onAllow?.(h, open); }}>{allowText}</button></li>)}{held.length ? null : <li><p>Nothing is waiting here</p></li>}</ul> : null}
    </section>
  );
}

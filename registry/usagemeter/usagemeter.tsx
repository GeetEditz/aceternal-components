"use client";

/**
 * UsageMeter: what a plan has used, by kind and by day, with its limits. The button speaks up when it is nearly full.
 *
 * The idea comes from Usage Meter by affectUI. This is an independent version of it.
 */

import { useState, type CSSProperties } from "react";

export type UsagePeriod = { id: string; label: string; total: number; parts: { id: string; label: string; amount: number; color: string }[]; days: number[] };
export type UsageMeterProps = {
  plan: string;
  note?: string;
  unit?: string;
  periods: UsagePeriod[];
  limits?: { id: string; label: string; used: number; of: number; unit?: string }[];
  words?: { button: string; full: string };
  onMore?: () => void;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ugm{box-sizing:border-box;width:100%;color:var(--ugm-i);background:var(--ugm-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.ugm *{box-sizing:border-box}
.ugm p,.ugm ul,.ugm ol{margin:0;padding:0;list-style:none}
:where(.ugm) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.ugm :focus-visible{outline:3px solid var(--ugm-i);outline-offset:2px}
.ugm{max-width:640px}
.ugm-top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:22px;line-height:1.25}.ugm-top p b{display:block;font-weight:650;font-size:19px;letter-spacing:-.025em}
.ugm-tabs{display:flex;background:color-mix(in srgb,var(--ugm-i) 6%,var(--ugm-p));border-radius:22px;padding:0}
.ugm-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--ugm-i) 8%,transparent)}
.ugm-tabs .ugm-btn{background:none}.ugm-tabs .ugm-btn[aria-pressed=true]{background:var(--ugm-i);color:var(--ugm-p)}
.ugm-sum{display:flex;align-items:baseline;gap:9px;margin-bottom:14px}.ugm-sum b{font-size:clamp(40px,9vw,64px);font-weight:650;letter-spacing:-.06em;line-height:.95;font-variant-numeric:tabular-nums}
.ugm-bar{display:flex;gap:3px;height:30px;border-radius:10px;overflow:hidden;background:color-mix(in srgb,var(--ugm-i) 6%,var(--ugm-p));margin-bottom:14px}.ugm-bar i{border-radius:4px;min-width:3px;transition:width .7s cubic-bezier(.3,1.15,.3,1),opacity .2s}
.ugm li{display:flex;align-items:center;gap:10px;height:40px;border-radius:10px;padding:0 8px;margin:0 -8px;font-weight:600;transition:background .2s}.ugm li:hover{background:color-mix(in srgb,var(--ugm-i) 6%,var(--ugm-p))}.ugm li i{width:13px;height:13px;border-radius:4px}.ugm li span{margin-left:auto;font-variant-numeric:tabular-nums}
.ugm-days{display:flex;align-items:flex-end;gap:3px;height:92px;margin:20px 0 6px}.ugm-days i{flex:1;border-radius:4px;background:var(--ugm-a);opacity:.85;transition:height .6s cubic-bezier(.3,1.3,.4,1)}
.ugm-lims{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:18px;margin:22px 0}.ugm-lims div{display:grid;gap:7px}.ugm-lims u{display:block;height:10px;border-radius:5px;background:color-mix(in srgb,var(--ugm-i) 6%,var(--ugm-p));overflow:hidden}.ugm-lims u i{display:block;height:100%;border-radius:5px;background:var(--ugm-i)}
.ugm-more{width:100%;height:54px;border-radius:27px;font-size:17px}.ugm-more[data-loud]{background:#d8330f;color:#fff}
@media (prefers-reduced-motion:reduce){.ugm,.ugm *{transition:none!important;animation:none!important}}
`;

export function UsageMeter({ plan, note, unit = "credits", periods, limits = [], words = { button: "Get more", full: "Almost full. Get more" }, onMore, ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: UsageMeterProps) {
  const [on, setOn] = useState(0);
  const [over, setOver] = useState<string | null>(null);
  const p = periods[on]!;
  const used = p.parts.reduce((a, q) => a + q.amount, 0);
  const most = Math.max(...p.days);
  const loud = used / p.total > 0.85;
  const part = p.parts.find((q) => q.id === over);
  return (
    <section aria-label={plan} className={`ugm${className ? ` ${className}` : ""}`} style={{ "--ugm-i": ink, "--ugm-p": paper, "--ugm-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-usagemeter" precedence="default">{CSS}</style>
      <div className="ugm-top"><p><b>{plan}</b>{note}</p>{periods.length > 1 ? <div className="ugm-tabs">{periods.map((q, i) => <button key={q.id} type="button" className="ugm-btn" aria-pressed={i === on} onClick={() => setOn(i)}>{q.label}</button>)}</div> : null}</div>
      <div className="ugm-sum"><b>{(part?.amount ?? used).toLocaleString("en")}</b><span>{part ? `${unit} for ${part.label}` : `of ${p.total.toLocaleString("en")} ${unit}`}</span></div>
      <div className="ugm-bar" role="img" aria-label={`${Math.round((used / p.total) * 100)}% used`}>{p.parts.map((q) => <i key={q.id} onPointerEnter={() => setOver(q.id)} onPointerLeave={() => setOver(null)} style={{ width: `${(q.amount / p.total) * 100}%`, background: q.color, opacity: over && over !== q.id ? 0.3 : 1 }} />)}</div>
      <ul>{p.parts.map((q) => <li key={q.id} onPointerEnter={() => setOver(q.id)} onPointerLeave={() => setOver(null)}><i style={{ background: q.color }} />{q.label}<span>{q.amount.toLocaleString("en")}</span></li>)}</ul>
      <div className="ugm-days" role="img" aria-label={`By day, at most ${most}`}>{p.days.map((d, i) => <i key={i} style={{ height: `${Math.max(3, (d / most) * 100)}%`, transitionDelay: `${i * 9}ms` }} />)}</div>
      <div className="ugm-lims">{limits.map((l) => <div key={l.id}><span><b>{l.used}</b> of {l.of} {l.unit ?? ""} {l.label}</span><u><i style={{ width: `${(l.used / l.of) * 100}%`, background: l.used / l.of >= 0.9 ? "#d8330f" : undefined }} /></u></div>)}</div>
      <button type="button" className="ugm-btn ugm-more" data-loud={loud ? "" : undefined} onClick={onMore}>{loud ? words.full : words.button}</button>
    </section>
  );
}

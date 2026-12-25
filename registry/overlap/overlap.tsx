"use client";

/**
 * Overlap: where the work of several people or agents meets. A row for every file and a column for everyone. Where two changed the same thing, pick one.
 *
 * The idea comes from Conflict Radar by affectUI. This is an independent version of it.
 */

import { useState, type CSSProperties } from "react";

export type OverlapFile = { id: string; name: string; /** Who changed it, and how, by the id of the person. */ changes: Record<string, string> };
export type OverlapProps = {
  people: { id: string; name: string; color: string }[];
  files: OverlapFile[];
  words?: { pick: (n: number) => string; ready: string; join: string; joined: string };
  onJoin?: (kept: Record<string, string>) => void;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ovp{box-sizing:border-box;width:100%;color:var(--ovp-i);background:var(--ovp-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.ovp *{box-sizing:border-box}
.ovp p,.ovp ul,.ovp ol{margin:0;padding:0;list-style:none}
:where(.ovp) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.ovp :focus-visible{outline:3px solid var(--ovp-i);outline-offset:2px}
.ovp-row{display:grid;grid-template-columns:minmax(120px,1.1fr) repeat(var(--n),1fr);align-items:center;gap:8px;min-height:56px;border-top:1px solid color-mix(in srgb,var(--ovp-i) 12%,transparent)}.ovp-row:first-of-type{border:0;font-weight:650}
.ovp-row>b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ovp-row>span{display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;height:100%}.ovp-row>span i{width:12px;height:12px;border-radius:4px}
.ovp-row>span .ovp-cell{height:26px;width:min(100%,96px);border-radius:9px;transition:opacity .3s,background .3s,transform .5s cubic-bezier(.3,1.8,.4,1)}.ovp-row>span .ovp-none{width:7px;height:7px;border-radius:50%;background:color-mix(in srgb,var(--ovp-i) 12%,transparent)}
.ovp-clash{border-radius:20px;background:color-mix(in srgb,var(--ovp-i) 6%,var(--ovp-p));border:0;padding:0 14px 14px;margin:6px -14px 12px}
.ovp-pick{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}
.ovp-pick button{border:0;text-align:left;cursor:pointer;padding:13px 16px;border-radius:15px;background:var(--ovp-p);line-height:1.3;transition:background .3s,color .3s,opacity .3s}.ovp-pick button b{display:flex;align-items:center;gap:8px;font-weight:650}.ovp-pick button b i{width:12px;height:12px;border-radius:4px;background:var(--c)}
.ovp-pick button[aria-pressed=true]{background:var(--c);color:#fff}.ovp-pick button[aria-pressed=true] b i{background:#fff}.ovp-pick[data-done] button[aria-pressed=false]{opacity:.55}
.ovp-low{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:18px;font-weight:600}
.ovp-btn{border:0;min-height:44px;padding:0 17px;border-radius:22px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap;background:color-mix(in srgb,var(--ovp-i) 8%,transparent)}
.ovp-btn{background:var(--ovp-i);color:var(--ovp-p)}.ovp-btn:disabled{opacity:.32;cursor:default}
@media (prefers-reduced-motion:reduce){.ovp,.ovp *{transition:none!important;animation:none!important}}
`;

export function Overlap({ people, files, words = { pick: (n) => `${n} left to decide`, ready: "Everything fits together", join: "Put together", joined: "Put together" }, onJoin, label = "Shared work", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: OverlapProps) {
  const [kept, setKept] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const clash = (f: OverlapFile) => Object.keys(f.changes).length > 1;
  const open = files.filter((f) => clash(f) && !kept[f.id]).length;
  return (
    <section aria-label={label} style={{ "--n": people.length, "--ovp-i": ink, "--ovp-p": paper, "--ovp-a": accent, ...style } as CSSProperties} className={`ovp${className ? ` ${className}` : ""}`}>
      <style href="aceternal-overlap" precedence="default">{CSS}</style>
      <div className="ovp-row"><b>{label}</b>{people.map((p) => <span key={p.id}><i style={{ background: p.color }} />{p.name}</span>)}</div>
      {files.map((f) => {
        const hot = clash(f);
        const row = (
          <div key={f.id} className="ovp-row" style={hot ? { border: 0 } : undefined}><b>{f.name}</b>{people.map((p) => {
            const lost = hot && kept[f.id] && kept[f.id] !== p.id;
            return <span key={p.id}>{f.changes[p.id] ? <i className="ovp-cell" role="img" aria-label={`changed by ${p.name}`} style={{ background: p.color, opacity: lost ? 0.18 : 1, transform: hot && kept[f.id] === p.id ? "scale(1.12)" : undefined }} /> : <i className="ovp-none" />}</span>;
          })}</div>
        );
        if (!hot) return row;
        return <div key={f.id} className="ovp-clash">{row}<div className="ovp-pick" role="group" aria-label={`Which one for ${f.name}?`} data-done={kept[f.id] ? "" : undefined}>{people.filter((p) => f.changes[p.id]).map((p) => <button key={p.id} type="button" disabled={done} aria-pressed={kept[f.id] === p.id} onClick={() => setKept((k) => ({ ...k, [f.id]: p.id }))} style={{ "--c": p.color } as CSSProperties}><b><i />{p.name}</b>{f.changes[p.id]}</button>)}</div></div>;
      })}
      <div className="ovp-low"><span role="status">{done ? words.joined : open ? words.pick(open) : words.ready}</span>{done ? null : <button type="button" className="ovp-btn" disabled={open > 0} onClick={() => { setDone(true); onJoin?.(kept); }}>{words.join}</button>}</div>
    </section>
  );
}

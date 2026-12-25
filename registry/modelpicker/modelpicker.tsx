"use client";

/**
 * ModelPicker: choose a model by what it is like. Point at one and its bars for speed, quality and price move to their place.
 *
 * The idea comes from Model Picker by affectUI. This is an independent version of it.
 */

import { useId, useState, type CSSProperties } from "react";

export type Model = { id: string; name: string; note: string; /** One value from 0 to 1 for each trait. */ values: number[]; color?: string };
export type ModelPickerProps = {
  models: Model[];
  traits?: string[];
  defaultValue?: string;
  onChange?: (id: string) => void;
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.mod{box-sizing:border-box;width:100%;color:var(--mod-i);background:var(--mod-p);font-size:16px;letter-spacing:-.01em}
.mod button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.mod :focus-visible{outline:3px solid var(--mod-i);outline-offset:2px}
.mod{max-width:560px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:20px 28px}
.mod-list{position:relative}
.mod-list>i{position:absolute;left:0;right:0;top:0;height:64px;border-radius:16px;background:var(--mod-c);transform:translateY(var(--y));transition:transform .45s cubic-bezier(.3,1.25,.4,1),background-color .3s}
.mod-list label{position:relative;height:64px;box-sizing:border-box;padding:0 18px;display:grid;align-content:center;cursor:pointer;transition:color .2s;font-weight:650;font-size:18px}
.mod-list label small{font-size:15px;font-weight:500;letter-spacing:0}
.mod-list label:has(:checked){color:#fff}.mod-list input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
.mod-list label:not(:has(:checked)):hover{background:color-mix(in srgb,var(--mod-i) 5%,transparent);border-radius:16px}
.mod-list label:has(:focus-visible){outline:3px solid var(--mod-i);outline-offset:2px;border-radius:16px}.mod-list input:focus-visible{outline:none}
.mod-bars{display:grid;align-content:center;gap:22px}
.mod-bars div{font-weight:550}
.mod-bars div>span{display:flex;gap:4px;margin-top:8px}
.mod-bars div>span i{flex:1;height:26px;border-radius:6px;background:color-mix(in srgb,var(--mod-i) 9%,transparent);transition:background-color .2s,scale .4s cubic-bezier(.3,1.8,.5,1);transition-delay:calc(var(--n)*16ms)}
.mod-bars i[data-on]{background:var(--mod-c)!important}
@media (prefers-reduced-motion:reduce){.mod,.mod *{transition:none!important;animation:none!important}}
`;

export function ModelPicker({ models, traits = ["Speed", "Quality", "Price"], defaultValue, onChange, label = "Model", ink = "#111113", paper = "#ffffff", accent = "#1f3bff", className, style }: ModelPickerProps) {
  const [on, setOn] = useState(defaultValue ?? models[0]!.id);
  const [over, setOver] = useState<string | null>(null);
  const name = useId();
  const show = models.find((m) => m.id === (over ?? on))!;
  const picked = models.find((m) => m.id === on)!;
  return (
    <div className={`mod${className ? ` ${className}` : ""}`} style={{ "--mod-i": ink, "--mod-p": paper, "--mod-a": accent, ...style } as CSSProperties}>
      <style href="aceternal-modelpicker" precedence="default">{CSS}</style>
      <div role="radiogroup" aria-label={label} className="mod-list" style={{ "--y": `${models.indexOf(picked) * 64}px`, "--mod-c": picked.color ?? accent } as CSSProperties} onPointerLeave={() => setOver(null)}>
        <i />
        {models.map((m) => <label key={m.id} onPointerEnter={(e) => e.pointerType !== "touch" && setOver(m.id)}><input type="radio" name={name} checked={on === m.id} onChange={() => { setOn(m.id); setOver(null); onChange?.(m.id); }} />{m.name}<small>{m.note}</small></label>)}
      </div>
      <div className="mod-bars" style={{ "--mod-c": show.color ?? accent } as CSSProperties}>
        {traits.map((t, k) => <div key={t} role="img" aria-label={`${t}: ${Math.round(show.values[k]! * 10)} of 10`}>{t}<span>{Array.from({ length: 10 }, (_, n) => <i key={n} data-on={n < Math.round(show.values[k]! * 10) || undefined} style={{ "--n": n } as CSSProperties} />)}</span></div>)}
      </div>
    </div>
  );
}

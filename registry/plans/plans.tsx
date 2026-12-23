"use client";

/*
  Plans: a pricing table that answers "which one is for us?". Pull the size of your team, all prices follow, and the
  dark card travels to the plan that fits. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type Plan = {
  id: string;
  name: string;
  text: string;
  /** Price per month for a number of people. */
  price: (people: number) => number;
  /** Most people on this plan. Leave out for no limit. */
  upTo?: number;
  features: string[];
};

export type PlansProps = {
  plans: Plan[];
  defaultPeople?: number;
  maxPeople?: number;
  /** Part that is taken off when paying by the year. 0 hides the switch. */
  yearlyOff?: number;
  currency?: string;
  locale?: string;
  onChoose?: (plan: string, people: number, yearly: boolean) => void;
  ink?: string;
  paper?: string;
  /** Colour of the button on the plan that fits. */
  accent?: string;
  accentInk?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.3,1.12,.3,1)";
const CSS = `
.pln{width:100%;container-type:inline-size;font-variant-numeric:tabular-nums}
.pln-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:20px 40px;margin-bottom:28px}
.pln-range{position:relative;flex:1 1 300px;height:44px}
.pln-range input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;z-index:2}
.pln-line{position:absolute;left:0;right:0;top:20px;height:4px;border-radius:2px}
.pln-knob{position:absolute;top:0;height:44px;min-width:64px;padding:0 14px;box-sizing:border-box;border-radius:22px;display:grid;place-items:center;font-weight:600;white-space:nowrap;transition:scale .25s ${EASE}}
.pln-range input:active~.pln-knob{scale:1.08}
.pln-range input:focus-visible~.pln-knob{outline:2px solid currentColor;outline-offset:3px}
.pln-year{position:relative;display:flex;height:44px;padding:4px;box-sizing:border-box;border-radius:22px}
.pln-year button{position:relative;z-index:1;border:0;padding:0 16px;background:none;color:inherit;font:inherit;font-size:15px;font-weight:500;cursor:pointer;border-radius:18px;transition:color .25s}
.pln-cards{position:relative;display:grid;gap:12px}
@container (min-width:720px){.pln-cards{grid-template-columns:repeat(var(--pln-n),1fr)}}
.pln-move{position:absolute;left:0;top:0;border-radius:26px;box-shadow:0 34px 60px -34px rgb(0 0 0/.6);transition:transform .6s ${EASE},width .6s ${EASE},height .6s ${EASE}}
.pln-card{position:relative;display:flex;flex-direction:column;padding:26px;border-radius:26px;transition:color .35s,opacity .35s}
.pln-pick{height:48px;border:0;border-radius:14px;font:inherit;font-weight:600;cursor:pointer;transition:background-color .35s,color .35s,transform .2s}
.pln-pick:active{transform:scale(.97)}
.pln-pick:disabled{cursor:default}
.pln :is(.pln-pick,.pln-year button):focus-visible{outline:2px solid currentColor;outline-offset:2px}
.pln-roll{display:inline-flex;height:1.1em;line-height:1.1em;overflow:hidden}
.pln-roll>span{transition:transform .5s cubic-bezier(.25,1,.3,1)}
.pln-roll i{display:block;height:1.1em;font-style:normal}
@media(prefers-reduced-motion:reduce){.pln *{transition:none!important}}
`;

function Roll({ text }: { text: string }) {
  const c = [...text];
  return (
    <>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{text}</span>
      <span className="pln-roll" aria-hidden>
        {/* Counted from the right, so the last digit stays the last digit. */}
        {c.map((x, i) =>
          /\d/.test(x) ? (
            <span key={c.length - i} style={{ transform: `translateY(${-x * 1.1}em)` }}>{Array.from({ length: 10 }, (_, d) => <i key={d}>{d}</i>)}</span>
          ) : (
            <span key={c.length - i}>{x}</span>
          ),
        )}
      </span>
    </>
  );
}

export function Plans({ plans, defaultPeople = 8, maxPeople = 100, yearlyOff = 0.2, currency = "USD", locale = "en-US", onChoose, ink = "#111113", paper = "#ffffff", accent = "#c9f24b", accentInk = "#111113", className, style }: PlansProps) {
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  // The way along the line is not even: small teams get the most room.
  const toWay = (n: number) => Math.log(n) / Math.log(maxPeople);
  const [way, setWay] = useState(() => toWay(defaultPeople) * 1000);
  const [yearly, setYearly] = useState(false);
  const [spot, setSpot] = useState({ x: 0, y: 0, w: 0, h: 0, ready: false });
  const people = Math.max(1, Math.round(maxPeople ** (way / 1000)));
  const fits = (p: Plan) => people <= (p.upTo ?? Infinity);
  const best = Math.max(0, plans.findIndex(fits));
  const money = (v: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(v);
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;

  useEffect(() => {
    const el = cards.current[best];
    if (!el) return;
    const read = () => setSpot((o) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, ready: o.w > 0 }));
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [best]);

  return (
    <div className={`pln ${className ?? ""}`} style={{ color: ink, "--pln-n": plans.length, ...style } as CSSProperties}>
      <div className="pln-top">
        <label style={{ flex: "1 1 300px" }}>
          <span style={{ display: "block", marginBottom: 10, fontSize: 16 }}>How many people?</span>
          <span className="pln-range" style={{ display: "block" }}>
            <input type="range" min={0} max={1000} value={way} aria-valuetext={`${people} people. ${plans[best]!.name} fits best`} onChange={(e) => setWay(+e.target.value)}
              onKeyDown={(e) => {
                const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
                if (!by) return;
                e.preventDefault();
                setWay(toWay(Math.max(1, Math.min(maxPeople, people + by))) * 1000);
              }}
            />
            <span className="pln-line" style={{ background: `linear-gradient(90deg, ${ink} ${way / 10}%, ${soft(15)} 0)` }} />
            <span className="pln-knob" aria-hidden style={{ left: `calc((100% - 64px) * ${way / 1000})`, background: ink, color: paper }}>{people}{people === maxPeople ? "+" : ""}</span>
          </span>
        </label>
        {yearlyOff ? (
          <div className="pln-year" role="group" aria-label="Payment" style={{ background: soft(8) }}>
            <span aria-hidden style={{ position: "absolute", top: 4, bottom: 4, left: 4, width: "calc(50% - 4px)", borderRadius: 18, background: paper, boxShadow: "0 1px 4px rgb(0 0 0 / .14)", transform: yearly ? "translateX(100%)" : "none", transition: `transform .4s ${EASE}` }} />
            {[false, true].map((y) => (
              <button key={String(y)} type="button" aria-pressed={yearly === y} onClick={() => setYearly(y)} style={{ flex: "1 1 50%", minWidth: 128, whiteSpace: "nowrap" }}>{y ? `Yearly, −${Math.round(yearlyOff * 100)}%` : "Monthly"}</button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="pln-cards">
        <span aria-hidden className="pln-move" style={{ width: spot.w, height: spot.h, background: ink, transform: `translate(${spot.x}px, ${spot.y}px)`, ...(spot.ready ? null : { transition: "none" }) }} />
        {plans.map((p, i) => {
          const on = i === best;
          const ok = fits(p);
          return (
            <div key={p.id} ref={(n) => void (cards.current[i] = n)} className="pln-card" style={{ color: on && spot.w ? paper : ink, background: on ? undefined : paper, zIndex: on ? 1 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 28 }}>
                <strong style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}>{p.name}</strong>
                <span style={{ fontSize: 14, opacity: on ? 1 : ok ? 0 : 0.75, transition: "opacity .3s" }}>{on ? "Fits your team" : `Up to ${p.upTo} people`}</span>
              </div>
              <p style={{ margin: "6px 0 22px", minHeight: 44, fontSize: 15, lineHeight: 1.45, opacity: 0.78 }}>{p.text}</p>
              <div style={{ opacity: ok ? 1 : 0.35, transition: "opacity .3s" }}>
                <span style={{ position: "relative", fontSize: 46, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1.1 }}><Roll text={money(p.price(people) * (yearly ? 1 - yearlyOff : 1))} /></span>
                <span style={{ marginLeft: 6, fontSize: 15 }}>a month</span>
              </div>
              <button type="button" className="pln-pick" disabled={!ok} onClick={() => onChoose?.(p.id, people, yearly)} style={{ margin: "22px 0", background: on ? accent : soft(ok ? 9 : 5), color: on ? accentInk : ok ? ink : soft(58) }}>{ok ? `Choose ${p.name}` : "Too small for you"}</button>
              <ul style={{ display: "grid", gap: 10, margin: 0, padding: 0, listStyle: "none", fontSize: 15 }}>
                {p.features.map((f) => (
                  <li key={f} style={{ display: "flex", gap: 10 }}>
                    <svg width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}><path d="M4 10.500l3.300 3.300L14 7" /></svg>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <style href="aceternal-plans" precedence="default">{CSS}</style>
    </div>
  );
}

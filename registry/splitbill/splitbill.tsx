"use client";

/**
 * SplitBill: one bill, several people. Choose a face and run over what they had, and everyone sees what they owe, down to the last cent.
 *
 * The idea comes from splitting a receipt in Splitwise. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

export type BillItem = { id: string; name: string; price: number };
export type BillPerson = { id: string; name: string; color: string; /** A picture. Without one it shows the first letter. */ face?: ReactNode };

export type SplitBillProps = {
  items: BillItem[];
  people: BillPerson[];
  /** Who had what: the ids of people for the id of every item. */
  value: Record<string, string[]>;
  onChange: (v: Record<string, string[]>) => void;
  /** Tips to choose from, in percent. */
  tips?: number[];
  tip?: number;
  onTip?: (percent: number) => void;
  format?: (amount: number) => string;
  title?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.spb{box-sizing:border-box;width:100%;color:var(--spb-i);background:var(--spb-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.spb *{box-sizing:border-box}
.spb p,.spb ul,.spb ol{margin:0;padding:0;list-style:none}
:where(.spb) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.spb :focus-visible{outline:3px solid var(--spb-i);outline-offset:2px}
.spb-who{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -6px 16px;padding:6px}.spb-who::-webkit-scrollbar{display:none}
.spb-p{position:relative;flex:1 0 66px;border:0;border-radius:22px;padding:12px 2px 10px;background:none;cursor:pointer;text-align:center;transition:background-color .2s}.spb-p[aria-checked="true"]{background:color-mix(in srgb,var(--c) 17%,var(--spb-p))}.spb-p b{display:block;margin-top:8px;font-weight:600;line-height:1.2}.spb-p strong{display:block;white-space:nowrap;font-size:17px;letter-spacing:-.03em;font-weight:650;line-height:1.25;font-variant-numeric:tabular-nums}
.spb-f{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--c);color:#fff;font-weight:700;font-size:15px;overflow:hidden;flex:none}.spb-f>svg{width:100%;height:100%;display:block}.spb-p .spb-f{width:50px;height:50px;margin:0 auto;font-size:22px;transition:transform .3s cubic-bezier(.3,1.7,.4,1)}.spb-p[aria-checked="true"] .spb-f{transform:scale(1.12)}
.spb-list{touch-action:pan-y;user-select:none;-webkit-user-select:none}
.spb-i{position:relative;display:flex;align-items:center;gap:10px;width:100%;min-height:58px;padding:8px 12px;border:0;border-radius:16px;background:none;text-align:left;cursor:pointer;transition:background-color .16s}.spb-i:hover{background:color-mix(in srgb,var(--spb-i) 5%,var(--spb-p))}.spb-i[aria-pressed="true"]{background:color-mix(in srgb,var(--c) 13%,var(--spb-p))}
.spb-n{flex:1;min-width:0;font-weight:600;font-size:17px}.spb-n span{display:block;font-weight:400;font-size:15px;opacity:.78}.spb-i>strong{font-weight:600;font-size:17px;font-variant-numeric:tabular-nums;white-space:nowrap;min-width:3.900em;text-align:right}
.spb-s{display:flex;padding-left:9px}.spb-s .spb-f{margin-left:-13px;border:2.500px solid var(--spb-p);box-sizing:content-box;animation:spb-in .38s cubic-bezier(.3,1.8,.4,1)}@keyframes spb-in{from{transform:translateY(-22px) scale(.3);opacity:0}}
.spb-foot{border-top:2px dashed color-mix(in srgb,var(--spb-i) 24%,var(--spb-p));margin-top:12px;padding:16px 14px 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px}
.spb-tip{display:flex;border-radius:22px;background:color-mix(in srgb,var(--spb-i) 7%,var(--spb-p));padding:3px}.spb-tip button{height:44px;white-space:nowrap;padding:0 12px;border:0;border-radius:19px;background:none;font-weight:600;cursor:pointer;transition:background-color .2s,color .2s}.spb-tip button[aria-checked="true"]{background:var(--spb-i);color:var(--spb-p)}
.spb-all{text-align:right;font-weight:600}.spb-all strong{display:block;font-size:30px;line-height:1.1;letter-spacing:-.045em;font-weight:650;font-variant-numeric:tabular-nums}
.spb-left{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;margin-top:14px;padding:0 14px;font-weight:600}.spb-left button{flex:none;white-space:nowrap;height:44px;padding:0 17px;border:0;border-radius:22px;background:color-mix(in srgb,var(--spb-i) 8%,var(--spb-p));font-weight:600;cursor:pointer}
@media (prefers-reduced-motion:reduce){.spb,.spb *{transition:none!important;animation:none!important}}
`;

/** A number that counts to its new value. */
function Count({ to, format }: { to: number; format: (n: number) => string }) {
  const [v, setV] = useState(to);
  const at = useRef(to);
  useEffect(() => {
    const from = at.current;
    if (from === to) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, t0 = 0;
    const tick = (n: number) => { t0 ||= n; const t = calm ? 1 : Math.min(1, (n - t0) / 420); at.current = t === 1 ? to : from + (to - from) * (1 - (1 - t) ** 3); setV(at.current); if (t < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{format(Math.round(v) / 100)}</>;
}

/** Splits cents so that the parts always add up. The first ones carry what is left over. */
const split = (cents: number, weights: number[]) => {
  const all = weights.reduce((a, b) => a + b, 0);
  if (!all) return weights.map(() => 0);
  const raw = weights.map((w) => (cents * w) / all), out = raw.map(Math.floor);
  const rest = cents - out.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - out[i]!, i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, rest).forEach(([, i]) => { out[i]!++; });
  return out;
};

const Face = ({ p }: { p: BillPerson }) => <span className="spb-f" style={{ "--c": p.color } as CSSProperties} aria-hidden>{p.face ?? p.name[0]}</span>;

export function SplitBill({ items, people, value, onChange, tips = [0, 5, 10, 15], tip = 0, onTip, format = (n) => `${n.toFixed(2)} €`, title = "Who had what?", ink = "#111113", paper = "#ffffff", className, style }: SplitBillProps) {
  const [who, setWho] = useState(people[0]!.id);
  const hand = useRef<{ add: boolean; done: Set<string>; y: number; far: boolean; now: Record<string, string[]> } | null>(null);
  const skip = useRef(false);
  const me = people.find((p) => p.id === who) ?? people[0]!;
  const had = (id: string) => people.filter((p) => value[id]?.includes(p.id));
  const owes = people.map(() => 0);
  let open = 0;
  // The first person changes from line to line, so nobody always pays the odd cent.
  items.forEach((it, k) => {
    const c = Math.round(it.price * 100), h = had(it.id);
    if (!h.length) { open += c; return; }
    const turn = h.map((_, i) => h[(i + k) % h.length]!);
    split(c, turn.map(() => 1)).forEach((v, i) => { owes[people.indexOf(turn[i]!)]! += v; });
  });
  const sum = items.reduce((a, i) => a + Math.round(i.price * 100), 0), extra = Math.round((sum * tip) / 100);
  const shares = split(open ? Math.round((extra * (sum - open)) / (sum || 1)) : extra, owes), pay = owes.map((o, i) => o + shares[i]!);
  const mark = (id: string, add: boolean, from = value) => { const h = from[id] ?? []; return { ...from, [id]: add ? [...h.filter((x) => x !== me.id), me.id] : h.filter((x) => x !== me.id) }; };
  const over = (e: PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-item]") as HTMLElement | null)?.dataset.item;
  const move = (e: PointerEvent) => {
    const h = hand.current;
    if (!h) return;
    if (!h.far) { if (Math.abs(e.clientY - h.y) < 8) return; h.far = skip.current = true; }
    const id = over(e);
    if (!id || h.done.has(id)) return;
    h.done.add(id);
    h.now = mark(id, h.add, h.now);
    onChange(h.now);
  };
  return (
    <div className={`spb${className ? ` ${className}` : ""}`} style={{ "--spb-i": ink, "--spb-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-splitbill" precedence="default">{CSS}</style>
      <div className="spb-who" role="radiogroup" aria-label={title} onKeyDown={(e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const n = (people.indexOf(me) + s + people.length) % people.length; setWho(people[n]!.id); (e.currentTarget.children[n] as HTMLElement).focus(); }}>
        {people.map((p, i) => <button key={p.id} type="button" role="radio" aria-checked={p.id === me.id} tabIndex={p.id === me.id ? 0 : -1} className="spb-p" style={{ "--c": p.color } as CSSProperties} onClick={() => setWho(p.id)}><Face p={p} /><b>{p.name}</b><strong><Count to={pay[i]!} format={format} /></strong></button>)}
      </div>
      <div className="spb-list" role="group" aria-label={`What ${me.name} had`}
        onPointerDown={(e) => { skip.current = false; const id = over(e); if (e.button || !id || e.pointerType !== "mouse") return; const add = !value[id]?.includes(me.id); hand.current = { add, done: new Set(), y: e.clientY, far: false, now: value }; }}
        onPointerMove={move} onPointerUp={() => { hand.current = null; }} onPointerLeave={() => { hand.current = null; }}>
        {items.map((it) => {
          const h = had(it.id), mine = h.includes(me);
          return <button key={it.id} type="button" className="spb-i" data-item={it.id} aria-pressed={mine} aria-label={`${it.name}, ${format(it.price)}, ${h.length ? h.map((p) => p.name).join(" and ") : "nobody yet"}`} style={{ "--c": me.color } as CSSProperties} onClick={() => { if (skip.current) { skip.current = false; return; } onChange(mark(it.id, !mine)); }}>
            <span className="spb-n">{it.name}{h.length > 1 ? <span>{format(Math.round((it.price * 100) / h.length) / 100)} each</span> : null}</span>
            <span className="spb-s">{h.map((p) => <Face key={p.id} p={p} />)}</span><strong>{format(it.price)}</strong>
          </button>;
        })}
      </div>
      <div className="spb-left"><span role="status">{open ? `${format(open / 100)} still to share` : "Everything is shared"}</span>{open ? <button type="button" onClick={() => onChange({ ...value, ...Object.fromEntries(items.filter((i) => !had(i.id).length).map((i) => [i.id, people.map((p) => p.id)])) })}>Share the rest</button> : null}</div>
      <div className="spb-foot">
        {onTip ? <div className="spb-tip" role="radiogroup" aria-label="Tip">{tips.map((t) => <button key={t} type="button" role="radio" aria-checked={t === tip} onClick={() => onTip(t)}>{t ? `${t}%` : "No tip"}</button>)}</div> : <span />}
        <div className="spb-all">Together<strong><Count to={sum + extra} format={format} /></strong></div>
      </div>
    </div>
  );
}

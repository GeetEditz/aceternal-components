"use client";

/**
 * Exchange: send money to another currency. Write what you send or what should arrive, and the other side, the fee and the rate follow at once.
 *
 * The idea comes from Wise. This is an independent version of it.
 */

import { useId, useState, type CSSProperties } from "react";

export type ExchangeMoney = {
  /** Three letters, such as EUR. */
  code: string;
  name: string;
  sign: string;
  /** How much of it one unit of your base currency buys. */
  rate: number;
  /** Colour of its coin. */
  color: string;
  /** Places after the point. */
  digits?: number;
};
export type ExchangeValue = { from: string; to: string; amount: number };
export type ExchangeProps = {
  money: ExchangeMoney[];
  /** The currencies, and the amount that is sent. */
  value: ExchangeValue;
  onChange: (v: ExchangeValue) => void;
  /** The fee, as a fixed amount in your base currency and a part of what is sent. */
  fee?: { fixed: number; share: number };
  /** Text under the numbers, such as when it arrives. */
  note?: string;
  onSend?: (v: ExchangeValue) => void;
  words?: { send: string; get: string; fee: string; change: string; rate: string; swap: string; button: string; currency: string; small: string };
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.exc{box-sizing:border-box;width:100%;color:var(--exc-i);background:var(--exc-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.exc *{box-sizing:border-box}
.exc p,.exc ul,.exc ol{margin:0;padding:0;list-style:none}
:where(.exc) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.exc :focus-visible{outline:3px solid var(--exc-i);outline-offset:2px}
.exc-f{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;height:112px;border-radius:22px;background:color-mix(in srgb,var(--exc-i) 6%,var(--exc-p));transition:box-shadow .15s}.exc-f:focus-within{box-shadow:inset 0 0 0 3px var(--exc-i)}
.exc-f label{position:absolute;left:22px;top:16px;font-size:16px;font-weight:550}.exc-f input{width:100%;height:100%;padding:38px 0 8px 22px;border:0;background:none;color:inherit;font:inherit;font-weight:650;letter-spacing:-.045em;font-variant-numeric:tabular-nums;outline:none}
.exc-c{position:relative;height:58px;margin:0 14px 16px 8px;display:flex;align-items:center;gap:10px;padding:0 14px 0 9px;border-radius:29px;background:var(--exc-p);box-shadow:0 1px 0 #0000001a,0 0 0 1px color-mix(in srgb,var(--exc-i) 10%,transparent);font-size:19px;font-weight:650}.exc-c select{position:absolute;inset:0;width:100%;opacity:0;cursor:pointer;font-size:16px}.exc-c:focus-within{outline:3px solid var(--exc-i);outline-offset:2px}.exc-f:has(select:focus){box-shadow:none}
.exc-o{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:19px;font-weight:700;letter-spacing:-.04em}
.exc-m{position:relative;margin:0 0 0 41px;padding:20px 0 20px 34px;border-left:3px solid color-mix(in srgb,var(--exc-i) 14%,var(--exc-p));display:grid;gap:14px;font-size:17px}.exc-m p{position:relative;display:flex;flex-wrap:wrap;gap:0 10px;min-height:24px;align-items:center}.exc-m p::before{content:"";position:absolute;left:-41.500px;width:12px;height:12px;border-radius:50%;background:var(--exc-i);box-shadow:0 0 0 4px var(--exc-p)}.exc-m b{font-weight:650;font-variant-numeric:tabular-nums;min-width:108px}
.exc-w{position:absolute;right:14px;top:50%;translate:0 -50%;width:58px;height:58px;padding:0;border:0;border-radius:50%;background:var(--exc-i);color:var(--exc-p)!important;display:grid;place-items:center;cursor:pointer}.exc-w svg{transition:rotate .5s cubic-bezier(.2,1.400,.4,1)}
.exc-n{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:18px;font-size:17px;flex-wrap:wrap}.exc-n button{height:58px;padding:0 34px;border:0;border-radius:29px;background:var(--exc-a);color:var(--exc-t)!important;font-size:18px;font-weight:650!important;cursor:pointer;transition:transform .3s cubic-bezier(.2,1.500,.4,1)}.exc-n button:active{transform:scale(.96)}.exc-n button:disabled{opacity:.4;cursor:default}
@media (max-width:480px){.exc-n button{width:100%}.exc-m{margin-left:28px;padding-left:26px}.exc-m p::before{left:-33.500px}.exc-m b{min-width:0}.exc-m p{padding-right:84px}}
@media (prefers-reduced-motion:reduce){.exc,.exc *{transition:none!important;animation:none!important}}
`;

const WORDS = { send: "You send", get: "They get", fee: "our fee", change: "that we change", rate: "the rate today", swap: "Swap the two currencies", button: "Send", currency: "Currency", small: "This is less than the fee." };
const parse = (s: string) => { const n = Number(s.replace(/[^\d.]/g, "")); return Number.isFinite(n) ? n : 0; };
/** Keeps what is typed, and only puts in the commas. */
const tidy = (s: string, digits: number) => { const [a = "", ...r] = s.replace(/[^\d.]/g, "").slice(0, 13).split("."); return (a.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",") || (r.length ? "0" : "")) + (r.length && digits ? `.${r.join("").slice(0, digits)}` : ""); };
const say = (n: number, digits = 2) => n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(+n.toFixed(digits)) ? 0 : digits, maximumFractionDigits: digits });

export function Exchange({ money, value, onChange, fee = { fixed: 0.4, share: 0.0045 }, note, onSend, words = WORDS, ink = "#13210c", paper = "#ffffff", accent = "#9fe870", className, style }: ExchangeProps) {
  const id = useId();
  const [typed, setTyped] = useState<{ side: "from" | "to"; text: string } | null>(null);
  const [turns, setTurns] = useState(0);
  const a = money.find((m) => m.code === value.from) ?? money[0]!, b = money.find((m) => m.code === value.to) ?? money[1]!;
  const cross = b.rate / a.rate, cost = (n: number) => (n > 0 ? fee.fixed * a.rate + n * fee.share : 0);
  const rest = Math.max(0, value.amount - cost(value.amount)), gets = rest * cross, da = a.digits ?? 2, db = b.digits ?? 2;
  const write = (side: "from" | "to", s: string) => {
    const text = tidy(s, side === "from" ? da : db), n = parse(text);
    setTyped({ side, text });
    // Going backwards: what has to be sent so that this much arrives.
    onChange({ ...value, amount: side === "from" ? n : n ? (n / cross + fee.fixed * a.rate) / (1 - fee.share) : 0 });
  };
  const choose = (side: "from" | "to", code: string) => { setTyped(null); if (code === (side === "from" ? value.to : value.from)) return swap(); onChange({ ...value, [side]: code }); };
  const swap = () => { setTyped(null); setTurns(turns + 1); onChange({ from: value.to, to: value.from, amount: value.amount }); };
  const field = (side: "from" | "to", m: ExchangeMoney, n: number, d: number) => {
    const text = typed?.side === side ? typed.text : n ? say(n, d) : "0";
    return (
      <div className="exc-f">
        <label htmlFor={id + side}>{side === "from" ? words.send : words.get}</label>
        <input id={id + side} inputMode="decimal" autoComplete="off" value={text} onFocus={(e) => e.target.select()} onChange={(e) => write(side, e.target.value)} onBlur={() => setTyped(null)} style={{ fontSize: `clamp(24px,${text.length > 9 ? 6.500 : 9}vw,${text.length > 11 ? 32 : 42}px)` }} />
        <div className="exc-c"><span className="exc-o" style={{ background: m.color }} aria-hidden>{m.sign}</span>{m.code}<svg width="13" height="13" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 4l4 4 4-4" /></svg><select aria-label={`${side === "from" ? words.send : words.get}: ${words.currency}`} value={m.code} onChange={(e) => choose(side, e.target.value)}>{money.map((x) => <option key={x.code} value={x.code}>{x.code}, {x.name}</option>)}</select></div>
      </div>
    );
  };
  const dark = /^#([0-9a-f]{6})$/i.test(accent) && [1, 3, 5].reduce((s, i, k) => s + parseInt(accent.slice(i, i + 2), 16) * [0.299, 0.587, 0.114][k]!, 0) < 140;
  return (
    <div className={`exc${className ? ` ${className}` : ""}`} style={{ "--exc-i": ink, "--exc-p": paper, "--exc-a": accent, "--exc-t": dark ? "#ffffff" : "#13210c", ...style } as CSSProperties}>
      <style href="aceternal-exchange" precedence="default">{CSS}</style>
      {field("from", a, value.amount, da)}
      <div className="exc-m">
        <p><b>− {say(cost(value.amount), da)} {a.code}</b>{words.fee}</p>
        <p><b>= {say(rest, da)} {a.code}</b>{words.change}</p>
        <p><b>× {cross.toLocaleString("en-US", { maximumFractionDigits: 4 })}</b>{words.rate}</p>
        <button type="button" className="exc-w" aria-label={words.swap} onClick={swap}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ rotate: `${turns * 180}deg` }}><path d="M8 4v16M4 16l4 4 4-4M16 20V4M12 8l4-4 4 4" /></svg></button>
      </div>
      {field("to", b, gets, db)}
      {note || onSend ? <div className="exc-n"><span aria-live="polite">{value.amount > 0 && rest === 0 ? words.small : note}</span>{onSend ? <button type="button" disabled={!rest} onClick={() => onSend(value)}>{words.button} {b.sign}{say(gets, db)}</button> : null}</div> : null}
    </div>
  );
}

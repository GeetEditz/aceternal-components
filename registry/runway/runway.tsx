"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";

export type RunwayLimit = {
  id: string;
  /** Such as "5-hour session". */
  label: string;
  /** How much is left, in percent. */
  left: number;
  /** Minutes until it is full again. */
  resets: number;
  /** Percent used per minute at the current pace. */
  pace?: number;
};

export type RunwayAgent = {
  id: string;
  name: string;
  plan?: string;
  icon: ReactNode;
  limits: RunwayLimit[];
  /** Paid usage after a limit, if the plan has it. */
  extra?: { on: boolean; spent: number; cap: number };
};

export type RunwayProps = {
  agents: RunwayAgent[];
  title?: string;
  /** The agent in use. */
  current?: string;
  defaultCurrent?: string;
  onSwitch?: (id: string) => void;
  /** Called after "Turn on", and when it is turned off. Return a promise to show that it is being saved. */
  onExtra?: (id: string, on: boolean) => void | Promise<unknown>;
  /** Agents that start open. */
  defaultOpen?: string[];
  /** The line at the bottom. */
  updated?: string;
  money?: (amount: number) => string;
  width?: number;
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
};

const css = `
.rnw{--rnw-card:#fff;--rnw-well:#f3f3f4;--rnw-row:#fff;--rnw-ink:#0e0e10;--rnw-mute:#6d6d74;--rnw-line:#e9e9eb;--rnw-off:#e3e3e5;--rnw-good:#12c35b;--rnw-mid:#fac710;--rnw-low:#ef3340;--rnw-good-t:#187a45;--rnw-mid-t:#8a6210;--rnw-low-t:#b42733;--rnw-on:#5f43b5;--rnw-sw:#666669;box-sizing:border-box;container-type:inline-size;width:100%;color:var(--rnw-ink);font-family:inherit;font-size:14px;line-height:20px;letter-spacing:-.006em;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}
.rnw[data-dark]{--rnw-card:#161618;--rnw-well:#1f1f22;--rnw-row:#29292d;--rnw-ink:#f4f4f5;--rnw-mute:#a0a0a8;--rnw-line:#2e2e33;--rnw-off:#45454b;--rnw-good:#2bd070;--rnw-good-t:#4fd888;--rnw-mid-t:#eab83c;--rnw-low:#ff5560;--rnw-low-t:#ff7d85;--rnw-on:#7d61d8;--rnw-sw:#606067}
.rnw *{box-sizing:border-box}
.rnw-c{border:1px solid var(--rnw-line);border-radius:22px;background:var(--rnw-card);box-shadow:0 1px 2px #0000000a,0 10px 24px -14px #0000001f;padding:0 7px}
.rnw button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.rnw button:focus-visible{outline:2px solid #3b82f6;outline-offset:2px}
.rnw-h{display:flex;align-items:center;gap:9px;height:42px;padding:0 8px;font-weight:450}
.rnw-h svg{width:16px;height:16px;flex:none}
.rnw-h>:last-child{margin-left:auto}
.rnw [data-t]{transition:color .25s}
.rnw [data-t=good]{color:var(--rnw-good-t)}
.rnw [data-t=mid]{color:var(--rnw-mid-t)}
.rnw [data-t=low]{color:var(--rnw-low-t)}
.rnw-w{border-radius:16px;background:var(--rnw-well);padding:15px}
.rnw-w h3{margin:0;font-size:15.500px;line-height:21px;font-weight:450;letter-spacing:-.012em;text-wrap:pretty}
.rnw-w p{margin:1px 0 14px;font-size:13.500px;color:var(--rnw-mute)}
.rnw-w ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:7px}
.rnw-a{border-radius:12px;background:var(--rnw-row);box-shadow:0 0 0 1px color-mix(in srgb,var(--rnw-line) 80%,transparent),0 1px 2px #00000008}
.rnw .rnw-b{display:flex;align-items:center;width:100%;height:34px;padding:0 9px;border-radius:12px}
.rnw-i{flex:none;width:21px;height:21px;margin-right:9px;border-radius:6px;display:grid;place-items:center;overflow:hidden}
.rnw-i svg{display:block;width:100%;height:100%}
.rnw-n{display:flex;min-width:0;flex:1;white-space:nowrap}
.rnw-n>span{color:var(--rnw-mute);overflow:hidden;text-overflow:ellipsis}
.rnw-n>span::before{content:"";display:inline-block;width:1px;height:11px;margin:0 6px;background:color-mix(in srgb,var(--rnw-mute) 45%,transparent)}
.rnw-n>span:first-of-type{flex:none}
.rnw-s{flex:none;margin-left:8px;white-space:nowrap}
.rnw-v{flex:none;width:14px;height:14px;margin-left:9px;color:var(--rnw-mute);transition:rotate .28s cubic-bezier(.3,.9,.3,1)}
.rnw-b[aria-expanded=true] .rnw-v{rotate:90deg}
.rnw-m{display:flex;height:16px;gap:2px;flex:1}
.rnw-m i{position:relative;flex:1;border-radius:1.500px;background:var(--rnw-off);overflow:hidden}
.rnw-m i::after{content:"";position:absolute;inset:0;background:var(--rnw-c);opacity:var(--o);transition:opacity .4s,background-color .3s}
.rnw-m[data-k=good]{--rnw-c:var(--rnw-good)}
.rnw-m[data-k=mid]{--rnw-c:var(--rnw-mid)}
.rnw-m[data-k=low]{--rnw-c:var(--rnw-low)}
.rnw-m[data-mini]{flex:none;width:44px;height:12px;margin:0 2px 0 8px;transition:opacity .2s,width .28s,margin .28s}
.rnw-b[aria-expanded=true] .rnw-m{width:0;margin-inline:0;opacity:0;overflow:hidden}
.rnw-o{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .3s cubic-bezier(.3,.9,.3,1),visibility 0s .3s}
.rnw-o[data-open]{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .3s cubic-bezier(.3,.9,.3,1)}
.rnw-o>div{overflow:hidden;min-height:0;opacity:0;transition:opacity .16s}
.rnw-o[data-open]>div{opacity:1;transition:opacity .25s .05s}
.rnw-d{padding:5px 9px 9px;display:grid;grid-template-columns:minmax(0,1fr);gap:13px}
.rnw-d>div>div,.rnw-e{display:flex;justify-content:space-between;align-items:center;gap:10px;color:var(--rnw-mute)}
.rnw-d>div>div>b{font-weight:400;color:var(--rnw-ink)}
.rnw-d .rnw-m{margin:5px 0 4px}
.rnw-d>div>div:last-child{font-size:13.500px}
.rnw-e>span:first-child{flex:1}
.rnw .rnw-k{position:relative;flex:none;width:36px;height:20px;border-radius:7px;background:var(--rnw-sw);transition:background-color .25s}
.rnw .rnw-k[aria-checked=true]{background:var(--rnw-on)}
.rnw .rnw-k[data-wait]{background:color-mix(in srgb,var(--rnw-on) 60%,var(--rnw-row))}
.rnw-k::after{content:"";position:absolute;inset:-12px -6px}
.rnw-k>span{position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:5px;background:#fff;display:flex;align-items:center;justify-content:center;gap:3px;transition:translate .32s cubic-bezier(.3,1.35,.5,1),width .2s}
.rnw-k:active>span{width:19px}
.rnw-k i{width:3px;height:1.500px;border-radius:2px;background:#26262a;transition:height .18s .1s,width .18s .1s}
.rnw-k:is([aria-checked=true],[data-wait])>span{translate:16px 0}
.rnw-k:is([aria-checked=true],[data-wait]):active>span{translate:13px 0}
.rnw-k:is([aria-checked=true],[data-wait]) i{width:2.500px;height:6px}
.rnw-q{padding:10px 9px 9px;margin-top:-9px;text-wrap:pretty}
.rnw-q>div{display:flex;justify-content:flex-end;gap:4px;margin-top:8px}
.rnw .rnw-p{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:30px;padding:0 11px;border-radius:15px;white-space:nowrap;transition:background-color .15s,scale .15s,opacity .15s}
.rnw .rnw-p[data-f]{background:var(--rnw-row);box-shadow:0 0 0 1px var(--rnw-line),0 1px 2px #0000000d}
.rnw .rnw-p:hover{background:var(--rnw-well)}
.rnw .rnw-p:active{scale:.96}
.rnw .rnw-p:disabled{opacity:.45;pointer-events:none}
.rnw .rnw-p[aria-busy=true]{pointer-events:none}
.rnw-p svg{width:13px;height:13px}
.rnw-p[aria-busy=true] svg{animation:rnw-spin .8s linear infinite}
.rnw-f{display:flex;align-items:center;justify-content:space-between;min-height:46px;padding:0 1px 0 8px;color:var(--rnw-mute)}
.rnw-f .rnw-p{color:var(--rnw-ink)}
.rnw-x{display:inline-block;animation:rnw-in .32s cubic-bezier(.2,.8,.3,1)}
.rnw h3 .rnw-x,.rnw p .rnw-x{display:block}
@keyframes rnw-in{from{opacity:0;filter:blur(4px)}}
@keyframes rnw-spin{to{rotate:360deg}}
@container (max-width:379px){.rnw-m[data-mini],.rnw-n>span:nth-of-type(2){display:none}.rnw-w{padding:13px 10px 10px}.rnw-w h3,.rnw-w p{padding:0 3px}.rnw-i{margin-right:7px}.rnw-n>span::before{margin:0 5px}.rnw-v{margin-left:6px}}
@media (prefers-reduced-motion:reduce){.rnw *,.rnw *::after{transition-duration:0s!important;transition-delay:0s!important}.rnw-x{animation:none}.rnw-p[aria-busy=true] svg{animation-duration:2s}}
`;

type Tone = "good" | "mid" | "low";
const tone = (left: number): Tone => (left >= 50 ? "good" : left >= 20 ? "mid" : "low");

/** Two units at most: 54m, 2h 10m, 3d 14h. */
function span(min: number) {
  const m = Math.max(1, Math.round(min)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), r = m % 60;
  const two = (a: string, b: number, c: string) => (b ? `${a} ${b}${c}` : a);
  return d ? two(`${d}d`, h, "h") : h ? two(`${h}h`, r, "m") : `${r}m`;
}
const share = (left: number) => (left <= 0 ? "None left" : left < 1 ? "under 1% left" : `${Math.round(left)}% left`);

/** Minutes until this runs out, if that is before it is full again. */
function outIn(l: RunwayLimit) {
  if (l.left <= 0 || !l.pace) return null;
  const m = l.left / l.pace;
  return m < l.resets ? m : null;
}

function read(a: RunwayAgent) {
  const least = a.limits.reduce((m, l) => (l.left < m.left ? l : m), a.limits[0] ?? { id: "", label: "", left: 100, resets: 0 });
  const spent = a.limits.filter((l) => l.left <= 0);
  const outs = a.limits.flatMap((l) => { const m = outIn(l); return m === null ? [] : [m]; });
  const out = outs.length ? Math.min(...outs) : null;
  const left = least.left;
  if (spent.length && a.extra?.on) return { kind: "extra", left, say: "On extra usage", tone: "mid" as Tone } as const;
  if (spent.length) { const back = Math.max(...spent.map((l) => l.resets)); return { kind: "gone", left, back, say: `Back in ${span(back)}`, tone: "low" as Tone } as const; }
  if (out !== null) return { kind: "fast", left, out, say: `Out in ${span(out)}`, tone: (left < 20 ? "low" : "mid") as Tone } as const;
  return { kind: "fine", left, say: share(left), tone: undefined } as const;
}

/** New words fade in. A new number in the same words does not. */
const Say = ({ children }: { children: string }) => <span key={children.replace(/\d+/g, "")} className="rnw-x">{children}</span>;

function Meter({ left, count, mini }: { left: number; count: number; mini?: boolean }) {
  const full = (Math.max(0, Math.min(100, left)) / 100) * count;
  return (
    <span className="rnw-m" data-mini={mini ? "" : undefined} data-k={tone(left)} aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const o = Math.max(0, Math.min(1, full - i));
        return <i key={i} style={{ "--o": o > 0 && o < 1 ? Math.max(0.4, o * 0.75) : o } as CSSProperties} />;
      })}
    </span>
  );
}

function Agent({ agent, used, defaultOpen, money, onExtra }: { agent: RunwayAgent; used: boolean; defaultOpen: boolean; money: (n: number) => string; onExtra: (on: boolean) => void | Promise<unknown> }) {
  const [open, setOpen] = useState(defaultOpen);
  const [ask, setAsk] = useState(false);
  const [wait, setWait] = useState(false);
  const id = useId();
  const now = read(agent), x = agent.extra;
  const turnOn = async () => {
    setWait(true);
    try { await onExtra(true); setAsk(false); } catch { /* stays open to try again */ } finally { setWait(false); }
  };
  return (
    <li className="rnw-a">
      <button type="button" className="rnw-b" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="rnw-i" aria-hidden>{agent.icon}</span>
        <span className="rnw-n">{agent.name}{agent.plan && <span>{agent.plan}</span>}{used && <span>In use</span>}</span>
        <Meter left={now.left} count={10} mini />
        <span className="rnw-s" data-t={now.tone}><Say>{now.say}</Say></span>
        <svg className="rnw-v" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.300" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 2.800 4.200 4.200L5 11.200" /></svg>
      </button>
      <div id={id} className="rnw-o" data-open={open ? "" : undefined} inert={!open}>
        <div>
          <div className="rnw-d">
            {agent.limits.map((l) => {
              const out = outIn(l);
              return (
                <div key={l.id}>
                  <div>{l.label}<b>{share(l.left)}</b></div>
                  <Meter left={l.left} count={64} />
                  <div><span>Resets in {span(l.resets)}</span>{l.left > 0 && (out === null ? <span>Will last until then</span> : <span data-t={l.left < 20 ? "low" : "mid"}>Runs out in {span(out)}</span>)}</div>
                </div>
              );
            })}
            {x && (
              <div className="rnw-e">
                <span>Extra usage</span><span>{money(x.spent)} of {money(x.cap)}</span>
                <button type="button" role="switch" className="rnw-k" aria-label={`Extra usage for ${agent.name}`} aria-checked={x.on} data-wait={wait ? "" : undefined} onClick={() => { if (wait) return; if (x.on) void onExtra(false); else setAsk(!ask); }}>
                  <span><i /><i /></span>
                </button>
              </div>
            )}
          </div>
          {x && (
            <div className="rnw-o" data-open={ask && !x.on ? "" : undefined} inert={!ask || x.on}>
              <div>
                <div className="rnw-q">
                  {agent.name} can spend up to {money(x.cap)} once a limit is used up.
                  <div>
                    <button type="button" className="rnw-p" disabled={wait} onClick={() => setAsk(false)}>Cancel</button>
                    <button type="button" className="rnw-p" data-f="" aria-busy={wait} onClick={turnOn}>
                      {wait && <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" aria-hidden><path d="M7 1.500A5.500 5.500 0 1 1 1.500 7" /></svg>}Turn on
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

const dollars = (n: number) => `$${n.toFixed(2)}`;

/** How long your agents still last. It says which one runs out first, when it is back, and where to go meanwhile. */
export function Runway({ agents, title = "Usage", current, defaultCurrent, onSwitch, onExtra, defaultOpen = [], updated = "Updated just now", money = dollars, width = 430, dark, className, style }: RunwayProps) {
  const [own, setOwn] = useState(defaultCurrent ?? agents[0]?.id);
  const cur = agents.find((a) => a.id === (current ?? own)) ?? agents[0];
  const tag = useId();
  if (!cur) return null;
  const me = read(cur);
  const rest = agents.filter((a) => a !== cur).map((a) => ({ a, now: read(a) }));
  const best = rest.filter((r) => r.now.kind === "fine").sort((p, q) => q.now.left - p.now.left)[0];
  const bad = rest.find((r) => r.now.kind === "gone") ?? rest.find((r) => r.now.kind === "extra") ?? rest.find((r) => r.now.kind === "fast");
  const fine = me.kind === "fine";
  const gone = agents.filter((a) => read(a).kind === "gone").length;
  const mood: Tone = fine ? tone(me.left) : "mid";
  const state = me.kind === "fast" ? "Running fast" : me.kind === "extra" ? "On extra usage" : me.kind === "gone" ? `${gone} of ${agents.length} used up` : mood === "good" ? "Plenty left" : mood === "mid" ? "Some left" : "Running low";
  const say = (r: { a: RunwayAgent; now: ReturnType<typeof read> }) => r.now.kind === "gone" ? `${r.a.name} is back in ${span(r.now.back)}.` : r.now.kind === "extra" ? `${r.a.name} is on extra usage.` : r.now.kind === "fast" ? `${r.a.name} runs out in about ${span(r.now.out)}.` : `${r.a.name} has ${share(r.now.left)}.`;
  const head =
    me.kind === "fast" ? `${cur.name} runs out in about ${span(me.out)} at this pace.`
    : me.kind === "extra" ? `${cur.name} is running on extra usage.`
    : me.kind === "gone" ? `${cur.name} is back in ${span(me.back)}.`
    : !bad && (!best || me.left >= best.now.left) ? `${cur.name} has the most room, ${share(me.left)}.`
    : `${cur.name} has ${share(me.left)}.`;
  const sub = fine ? (bad ? say(bad) : "At this pace every limit lasts until it resets.") : best ? `${best.a.name} has the most room, ${share(best.now.left)}.` : "No other agent has room right now.";
  const turn = Math.max(0, Math.min(100, me.left)) / 100;

  return (
    <section className={`rnw${className ? ` ${className}` : ""}`} data-dark={dark ? "" : undefined} aria-labelledby={tag} style={{ maxWidth: width, ...style }}>
      <style href="runway" precedence="default">{css}</style>
      <div className="rnw-c">
        <div className="rnw-h">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" data-t={mood} aria-hidden><circle cx="8" cy="8" r="6.900" strokeWidth="1.700" /><circle cx="8" cy="8" r="2" strokeWidth="4" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - turn} transform="rotate(-90 8 8)" style={{ transition: "stroke-dashoffset .5s" }} /></svg>
          <span id={tag}>{title}</span>
          <span data-t={mood}><Say>{state}</Say></span>
        </div>
        <div className="rnw-w">
          <h3><Say>{head}</Say></h3>
          <p><Say>{sub}</Say></p>
          <ul>
            {agents.map((a) => <Agent key={a.id} agent={a} used={a === cur} defaultOpen={defaultOpen.includes(a.id)} money={money} onExtra={(on) => onExtra?.(a.id, on)} />)}
          </ul>
        </div>
        <div className="rnw-f">
          <span>{updated}</span>
          {!fine && best && (
            <button type="button" className="rnw-p rnw-x" data-f="" onClick={() => { if (current === undefined) setOwn(best.a.id); onSwitch?.(best.a.id); }}>
              <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.300" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 4.700h9.500M9.300 2.500l2.200 2.200M12 9.300H2.500M4.700 11.500 2.500 9.300" /></svg>
              Switch to {best.a.name}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

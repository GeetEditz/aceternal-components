"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
  Huddle: several agents at work, in one pill. Press it and it opens into the whole team: who does what, how far they
  are, what was said between them, and a chart of who was busy when. React only.
*/

export type HuddleAgent = {
  id: string;
  name: string;
  /** About 17 px. */
  icon: ReactNode;
  color: string;
  /** On a dark page. The same colour if left out. */
  darkColor?: string;
  /** How many steps it has, and how many are finished. 1.5 is the middle of the second one. */
  steps: number;
  done: number;
  /** It cannot begin yet. */
  waits?: boolean;
  /** What it is doing now, and where (12 px). */
  task: string;
  taskIcon?: ReactNode;
  /** The last thing said, by the one in front or by the agent. */
  message?: { from: string; text: string };
};

export type HuddleProps = {
  /** What the team is doing. */
  title: string;
  lead: { name: string; icon: ReactNode; color: string };
  agents: HuddleAgent[];
  /** Seconds so far, and what it has cost. */
  seconds: number;
  cost?: string;
  /** One entry for every moment so far: how busy each agent was, 5 in all at most. */
  activity?: number[][];
  /** How many moments fit in the chart. */
  moments?: number;
  dark?: boolean;
  defaultOpen?: boolean;
  /** The agent whose message is open at the start. */
  defaultAgent?: string;
  onOpenChange?: (open: boolean) => void;
  /** Largest width, in px. */
  width?: number;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 41 }, (_, i) => (i === 40 ? 1 : +(1 - Math.exp(-i * 0.2) * (Math.cos(i * 0.1) + 1.9 * Math.sin(i * 0.1))).toFixed(4))).join()})`;
const CSS = `
.hud{--bg:#fff;--pill:#fcfcfc;--ink:#18181b;--soft:#6b6b70;--line:#dcdcde;--edge:#00000012;--hover:#f7f7f7;--on:#f1f1f2;--well:#f5f5f5;--off:#e2e2e3;position:relative;width:100%;display:grid;justify-items:center;color:var(--ink);font-size:14px;line-height:18px;letter-spacing:-.012em;-webkit-user-select:none;user-select:none}
.hud[data-dark]{--bg:#171717;--pill:#1d1d1d;--ink:#f4f4f5;--soft:#97979c;--line:#3b3b3e;--edge:#ffffff1a;--hover:#1d1d1d;--on:#222223;--well:#1e1e1f;--off:#2d2d2f}
.hud *{box-sizing:border-box}
.hud svg{display:block}
.hud-b{position:relative;width:var(--w);height:var(--h);border-radius:25px;background:var(--bg);overflow:hidden;box-shadow:0 0 0 1px var(--edge),0 1px 2px #0000000a,0 14px 28px -12px #0000001f;transition:width .46s ${SPRING},height .46s ${SPRING},border-radius .46s,background-color .3s,box-shadow .3s}
.hud:not([data-open]) .hud-b{border-radius:22px;background:var(--pill);box-shadow:0 0 0 1px var(--edge),0 1px 2px #0000,0 14px 28px -12px #0000}
.hud-k{position:absolute;inset:0 0 auto;height:44px;padding:0;border:0;border-radius:22px;background:none;cursor:pointer;outline:none}
.hud[data-open] .hud-k{height:60px;border-radius:25px 25px 14px 14px}
.hud-k:focus-visible{box-shadow:inset 0 0 0 2px #2f6bff}
.hud-l,.hud-t,.hud-n,.hud-v{position:absolute;pointer-events:none;transition:transform .46s ${SPRING},opacity .2s}
.hud-a{display:grid;place-items:center;width:29px;height:29px;border-radius:50%;overflow:hidden;position:relative;color:var(--ink);background:color-mix(in oklab,var(--c) 12%,var(--bg));border:1.300px solid color-mix(in oklab,var(--c) 42%,var(--bg));transition:background-color .4s,border-color .4s}
.hud-a[data-calm]{background:color-mix(in oklab,var(--ink) 4%,var(--bg));border-color:color-mix(in oklab,var(--ink) 12%,var(--bg))}
.hud-a svg{width:17px;height:17px;transition:opacity .4s}
.hud-a[data-waits] svg{opacity:.45}
.hud-a[data-works]:after{content:"";position:absolute;inset:-2px;background:linear-gradient(105deg,#fff0 32%,#fffc 50%,#fff0 68%);transform:translateX(-110%);animation:hud-sheen 3.400s ease-in-out infinite;animation-delay:var(--wait,0s)}
.hud[data-dark] .hud-a[data-works]:after{background:linear-gradient(105deg,#fff0 32%,#ffffff42 50%,#fff0 68%)}
@keyframes hud-sheen{0%,45%{transform:translateX(-110%)}80%,to{transform:translateX(110%)}}
.hud-l{left:16.500px;top:17.500px}
.hud:not([data-open]) .hud-l{transform:translate(-9px,-10px)}
.hud-t{left:59px;right:76px;top:14px;transition-delay:0s,.08s}
.hud:not([data-open]) .hud-t{opacity:0;transform:translate(6px,-9px);transition:transform .46s ${SPRING},opacity .12s}
.hud-t b{display:block;font-weight:540;white-space:nowrap}
.hud-t small{display:flex;gap:9px;margin-top:1px;font-size:12.500px;line-height:16px;color:var(--soft);font-variant-numeric:tabular-nums}
.hud-n{right:41px;top:23px;font-size:13.500px;color:var(--soft);white-space:nowrap;font-variant-numeric:tabular-nums}
.hud-n b{color:var(--ink);font-weight:600}
.hud:not([data-open]) .hud-n{transform:translate(3px,-10px)}
.hud-v{right:18px;top:26px;width:12px;height:12px;fill:none;stroke:var(--soft);stroke-width:1.500;stroke-linecap:round;stroke-linejoin:round;transform:rotate(180deg)}
.hud:not([data-open]) .hud-v{transform:translate(3.500px,-10px)}
.hud-r{position:absolute;left:34px;right:5px;top:0;height:var(--rh);padding:0;border:0;border-radius:17px;background:none;color:inherit;font:inherit;letter-spacing:inherit;text-align:left;cursor:pointer;outline:none;transform:translateY(var(--y));transition:transform .46s ${SPRING},height .46s ${SPRING},background-color .2s}
.hud-r:hover{background:var(--hover)}
.hud-r[aria-expanded=true]{background:var(--on)}
.hud-r:focus-visible{box-shadow:inset 0 0 0 2px #2f6bff}
.hud:not([data-open]) .hud-r{transform:translateY(-3px);height:50px;pointer-events:none;background:none}
.hud-r>.hud-a{position:absolute;left:5.500px;top:10.500px;box-shadow:0 0 0 0 var(--pill);transition:transform .46s ${SPRING},background-color .4s,border-color .4s,box-shadow .2s}
.hud:not([data-open]) .hud-r>.hud-a{transform:translateX(var(--ax));box-shadow:0 0 0 2.500px var(--pill)}
.hud-i{position:absolute;left:46px;right:72px;top:7px;transition:opacity .22s .07s}
.hud:not([data-open]) .hud-i{opacity:0;transition:opacity .08s}
.hud-i b{display:block;font-weight:520;transition:color .4s}
.hud-i small{display:flex;align-items:center;gap:5.500px;font-size:12.500px;line-height:17px;color:var(--soft)}
.hud-i small svg,.hud-i small img{flex:none;width:12px;height:12px}
.hud-r[data-waits] .hud-i b{color:var(--soft)}
.hud-q{position:absolute;right:10.300px;top:21.200px;display:flex;gap:1.900px;transition:transform .46s ${SPRING}}
.hud:not([data-open]) .hud-q{transform:translateX(var(--qx))}
.hud-q span{position:relative;width:7.500px;height:7.500px;border-radius:2.300px;background:var(--off);overflow:hidden;transition:background-color .3s}
.hud-q span[data-now]{background:color-mix(in oklab,var(--c) 28%,var(--bg))}
.hud-q i{position:absolute;inset:0;background:var(--c);transform-origin:0 50%;transform:scaleX(var(--f));transition:transform .3s linear}
.hud-r[data-works] .hud-q i{animation:hud-wave 1.800s ease-in-out infinite;animation-delay:var(--d)}
@keyframes hud-wave{0%,45%,to{opacity:1}22%{opacity:.42}}
.hud-m{position:absolute;left:46px;width:calc(var(--cw) - 95.300px);top:50.500px;padding:8.500px 11px;border-radius:12px;background:color-mix(in oklab,var(--c) 11%,var(--on));font-size:13.500px;color:var(--soft);opacity:0;transform:translateY(-4px);transition:opacity .12s,transform .3s}
.hud-m p{margin:0}
.hud-m strong{margin-right:7px;font-weight:560;color:color-mix(in oklab,var(--c) 84%,var(--ink))}
.hud[data-dark] .hud-m strong{color:var(--c)}
.hud[data-open] .hud-r[aria-expanded=true] .hud-m{opacity:1;transform:none;transition:opacity .25s .1s,transform .46s ${SPRING}}
.hud-c{position:absolute;left:-9.500px;top:13px;width:14px;height:13px;fill:none;stroke:color-mix(in oklab,var(--c) 62%,var(--bg));stroke-width:1.200;transition:opacity .2s,stroke .4s}
.hud-r:not([data-works]) .hud-c{stroke:var(--line)}
.hud-s{position:absolute;left:24.400px;top:51px;width:1.200px;height:var(--sh);background:var(--line);transition:height .46s ${SPRING},opacity .2s}
.hud-p{position:absolute;left:21.250px;top:0;width:7.500px;height:7.500px;border-radius:2.300px;background:var(--c);opacity:0;pointer-events:none}
.hud-g{pointer-events:none;position:absolute;left:5px;bottom:5px;width:calc(var(--cw) - 10px);height:50px;padding:0 12.500px;display:grid;align-items:center;border-radius:20px;background:var(--well);box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--ink) 5%,#0000);transition:opacity .25s}
.hud-g svg{grid-area:1/1;width:100%;height:auto;overflow:visible}
.hud-g rect{animation:hud-pop .4s both}
.hud-w{-webkit-mask:linear-gradient(90deg,#000 44%,#0006 50%,#000 56%) 100% 0/300% 100%;mask:linear-gradient(90deg,#000 44%,#0006 50%,#000 56%) 100% 0/300% 100%;animation:hud-sweep 4.200s linear infinite}
@keyframes hud-sweep{to{-webkit-mask-position:0 0;mask-position:0 0}}
@keyframes hud-pop{0%{opacity:0;scale:.3}}
.hud:not([data-open]) :is(.hud-c,.hud-s,.hud-g){opacity:0;transition-duration:.08s}
.hud-x{position:relative;display:inline-block;max-width:100%;vertical-align:top;white-space:nowrap}
.hud-x>span{display:block;padding-right:2px;overflow:hidden;text-overflow:ellipsis;animation:hud-in .3s .1s both}
.hud-x>span+span{position:absolute;left:0;top:0;overflow:visible;animation:hud-in .2s reverse both}
@keyframes hud-in{0%{opacity:0}}
.hud-y>span{background:linear-gradient(90deg,var(--tone) 40%,color-mix(in oklab,var(--tone) 38%,var(--bg)) 50%,var(--tone) 60%) 100% 0/300% 100%;-webkit-background-clip:text;background-clip:text;color:#0000;animation:hud-in .3s .1s both,hud-shine 2.600s linear infinite}
@keyframes hud-shine{to{background-position:0 0}}
.hud-f{position:relative;display:inline-block}
.hud-f>span{display:inline-block;animation:hud-up .36s ${SPRING} both}
.hud-f>span+span{position:absolute;left:0;top:0;animation:hud-off .2s both}
@keyframes hud-up{0%{opacity:0;transform:translateY(62%)}}
@keyframes hud-off{to{opacity:0;transform:translateY(-62%)}}
.hud-d{fill:color-mix(in oklab,var(--c) 22%,#0000)}
.hud-d[data-calm]{fill:color-mix(in oklab,var(--soft) 30%,#0000)}
.hud-d [data-lit]{fill:var(--c);animation:hud-pop .3s both;animation-delay:var(--d)}
.hud-d[data-calm] [data-lit]{fill:var(--soft);animation:hud-wave 1.500s ease-in-out infinite;animation-delay:var(--d)}
@media (prefers-reduced-motion:reduce){.hud *,.hud *:after{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}.hud-x>span+span,.hud-f>span+span{display:none!important}}
`;

/* useLayoutEffect warns on the server, where there is nothing to measure. */
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** What it says now, and for a moment what it said before. */
function useBefore(now: string) {
  const [s, set] = useState({ now, was: "", n: 0 });
  if (s.now !== now) set({ now, was: s.now, n: s.n + 1 });
  return s;
}

/** A word that fades into the next one. With `tone`, light runs over it. */
function Swap({ children, tone }: { children: string; tone?: string }) {
  const { now, was, n } = useBefore(children);
  return (
    <span className={`hud-x${tone ? " hud-y" : ""}`} style={{ "--tone": tone } as CSSProperties}>
      <span key={n}>{now}</span>
      {was ? <span key={`${n}-`} aria-hidden>{was}</span> : null}
    </span>
  );
}

function Digit({ children }: { children: string }) {
  const { now, was, n } = useBefore(children);
  return <span className="hud-f"><span key={n}>{now}</span>{was ? <span key={`${n}-`}>{was}</span> : null}</span>;
}

/** Only the digits that change turn over. Counted from the right, so that 9:59 to 10:00 keeps its places. */
const Roll = ({ children }: { children: string }) => <span>{[...children].map((c, i) => <Digit key={children.length - i}>{c}</Digit>)}</span>;

const CHECK = ["0-2", "1-3", "2-4", "3-3", "4-2", "5-1"], DOTS = ["0-3", "2-3", "4-3"];
/** A little field of dots: a tick, or three that wait. */
function Dots({ tick }: { tick?: boolean }) {
  const lit = tick ? CHECK : DOTS;
  return (
    <svg viewBox="0 0 12 12" className="hud-d" data-calm={tick ? undefined : ""} aria-hidden>
      {Array.from({ length: 36 }, (_, i) => {
        const at = lit.indexOf(`${i % 6}-${Math.floor(i / 6)}`);
        return <circle key={`${tick}-${i}`} cx={1 + (i % 6) * 2} cy={1 + Math.floor(i / 6) * 2} r={at < 0 ? 0.55 : 0.85} data-lit={at < 0 ? undefined : ""} style={at < 0 ? undefined : { transformBox: "fill-box", transformOrigin: "center", "--d": `${at * (tick ? 0.05 : 0.2)}s` } as CSSProperties} />;
      })}
    </svg>
  );
}

const PITCH = 6.4, whole = (a: HuddleAgent) => Math.min(a.steps, Math.floor(a.done + 1e-6));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Huddle({ title, lead, agents, seconds, cost, activity, moments = 60, dark, defaultOpen = false, defaultAgent, onOpenChange, width = 418, className, style }: HuddleProps) {
  const root = useRef<HTMLDivElement>(null), dots = useRef<(HTMLSpanElement | null)[]>([]), texts = useRef<(HTMLDivElement | null)[]>([]);
  const [open, setOpen] = useState(defaultOpen), [who, setWho] = useState(defaultAgent), [room, setRoom] = useState(width), [tall, setTall] = useState<number[]>([]);
  const id = useId(), W = Math.min(width, room);

  useLayout(() => {
    const el = root.current!, o = new ResizeObserver(() => setRoom(el.clientWidth));
    setRoom(el.clientWidth); o.observe(el);
    return () => o.disconnect();
  }, []);
  // A message may need a second line where there is little room.
  useLayout(() => {
    const h = agents.map((_, i) => texts.current[i]?.offsetHeight ?? 35);
    if (h.some((x, i) => x !== tall[i])) setTall(h);
  });

  // Where everything lies, in both states.
  let y = 62;
  const rows = agents.map((a, i) => { const h = who === a.id && a.message ? 61 + (tall[i] ?? 35) : 50.5, r = { y, h }; y += h; return r; });
  const last = rows[rows.length - 1]!, H = y + 5.5 + (activity ? 55 : 0);
  const done = agents.reduce((n, a) => n + whole(a), 0), total = agents.reduce((n, a) => n + a.steps, 0), all = done === total;
  const count = (`${done}${total}`.length) * 7.9 + 5, size = (a: HuddleAgent) => a.steps * 9.4 - 1.9;
  const pill = 50 + 24 * agents.length + agents.reduce((n, a) => n + size(a) + 7, -7) + 14 + count + 38;

  // Something was said: it runs along the line, to the agent or back to the front.
  const said = agents.map((a) => (a.message ? `${a.message.from}|${a.message.text}` : "")), heard = useRef(said);
  const spots = useRef(rows); useEffect(() => { spots.current = rows; });
  const key = said.join("\n");
  useEffect(() => {
    const before = heard.current; heard.current = said;
    if (!open || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    said.forEach((s, i) => {
      if (!s || s === before[i]) return;
      const top = 47, end = spots.current[i]!.y + 13, down = agents[i]!.message!.from === lead.name, far = Math.abs(end - top);
      const path = [[down ? top : end, 0], [down ? top + 7 : end - 7, 1], [down ? end - 7 : top + 7, 1], [down ? end : top, 0]];
      // The answer goes up before the next order comes down.
      dots.current[i]?.animate(path.map(([p, o], k) => ({ transform: `translateY(${p}px)`, opacity: o!, offset: [0, 0.14, 0.86, 1][k]! })), { duration: 380 + far * 2, delay: down ? 420 : 0, easing: "cubic-bezier(.45,.05,.4,1)" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const hue = (a: HuddleAgent) => (dark ? a.darkColor ?? a.color : a.color);
  const toggle = () => { setOpen(!open); onOpenChange?.(!open); };
  const shift = agents.map((_, i) => agents.slice(i + 1).reduce((n, a) => n + size(a) + 7, 0));

  return (
    <div ref={root} className={`hud${className ? ` ${className}` : ""}`} data-open={open ? "" : undefined} data-dark={dark ? "" : undefined} style={{ "--cw": `${W}px`, ...style } as CSSProperties}>
      <style href="aceternal-huddle" precedence="medium">{CSS}</style>
      <div className="hud-b" style={{ "--w": `${open ? W : Math.min(pill, room)}px`, "--h": `${open ? H : 44}px` } as CSSProperties}>
        <button type="button" className="hud-k" aria-expanded={open} aria-controls={id} aria-label={`${title}, ${done} of ${total} steps`} onClick={toggle} />
        <span className="hud-s" style={{ "--sh": `${last.y - 51 + 14}px` } as CSSProperties} />
        <span className="hud-l hud-a" data-works={all ? undefined : ""} style={{ "--c": lead.color } as CSSProperties}>{lead.icon}</span>
        <span className="hud-t" aria-hidden>
          <b><Swap tone={all ? undefined : "var(--ink)"}>{title}</Swap></b>
          <small><Roll>{clock(seconds)}</Roll>{cost ? <Roll>{cost}</Roll> : null}</small>
        </span>
        <span className="hud-n" aria-hidden><b><Roll>{String(done)}</Roll></b>/{total}</span>
        <svg className="hud-v" viewBox="0 0 12 12" aria-hidden><path d="M1.800 4 6 8.200 10.200 4" /></svg>

        <div id={id} role="group" aria-label="Agents">
          {agents.map((a, i) => {
            const full = whole(a) === a.steps, works = !full && !a.waits, on = who === a.id && !!a.message, r = rows[i]!;
            return (
              <button
                key={a.id} type="button" className="hud-r" aria-expanded={a.message ? on : undefined} tabIndex={open ? 0 : -1} aria-hidden={open ? undefined : true}
                aria-label={`${a.name}, ${a.task}, ${whole(a)} of ${a.steps}${on ? `. ${a.message!.from}: ${a.message!.text}` : ""}`}
                data-works={works ? "" : undefined} data-waits={a.waits ? "" : undefined} onClick={() => setWho(on ? undefined : a.id)}
                style={{ "--c": hue(a), "--y": `${r.y}px`, "--rh": `${r.h}px`, "--ax": `${24 * i - 8}px`, "--qx": `${-(36.7 + count + shift[i]!)}px`, "--wait": `${0.5 + i * 0.5}s` } as CSSProperties}
              >
                <svg className="hud-c" viewBox="0 0 14 13" aria-hidden><path d="M1 0C1 8 5 12 13 12" /></svg>
                <span className="hud-a" data-works={works ? "" : undefined} data-calm={works ? undefined : ""} data-waits={a.waits ? "" : undefined}>{a.icon}</span>
                <span className="hud-i">
                  <b>{a.name}</b>
                  <small>{full ? <Dots tick /> : a.waits ? <Dots /> : a.taskIcon}<Swap tone={works ? "var(--soft)" : undefined}>{a.task}</Swap></small>
                </span>
                <span className="hud-q">
                  {Array.from({ length: a.steps }, (_, k) => { const f = Math.max(0, Math.min(1, a.done - k)); return <span key={k} data-now={f > 0 && f < 1 ? "" : undefined}><i style={{ "--f": f, "--d": `${k * 0.16}s` } as CSSProperties} /></span>; })}
                </span>
                {a.message ? <div className="hud-m" ref={(el) => { texts.current[i] = el; }}><p key={said[i]}><strong>{a.message.from}</strong>{a.message.text}</p></div> : null}
              </button>
            );
          })}
        </div>
        {agents.map((a, i) => <span key={a.id} ref={(el) => { dots.current[i] = el; }} className="hud-p" style={{ "--c": hue(a) } as CSSProperties} />)}

        {activity ? (
          <div className="hud-g" role="img" aria-label="Who was busy when">
            <svg viewBox={`0 0 ${moments * PITCH - 2.1} ${5 * PITCH - 2.1}`}>
              <defs><pattern id={`${id}p`} width={PITCH} height={PITCH} patternUnits="userSpaceOnUse"><rect width="4.3" height="4.3" rx="1.3" fill="var(--off)" style={{ animation: "none" }} /></pattern></defs>
              <path d={`M0 0H${moments * PITCH}V${5 * PITCH}H0z`} fill={`url(#${id}p)`} />
            </svg>
            <svg viewBox={`0 0 ${moments * PITCH - 2.1} ${5 * PITCH - 2.1}`} className={all ? undefined : "hud-w"}>
              {activity.slice(-moments).map((m, x) => {
                let up = 0;
                return m.flatMap((n, i) => Array.from({ length: n }, () => up++ < 5 ? <rect key={`${x}-${up}`} x={x * PITCH} y={(5 - up) * PITCH} width="4.3" height="4.3" rx="1.3" fill={hue(agents[i]!)} style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${up * 0.05}s` }} /> : null));
              })}
            </svg>
          </div>
        ) : null}
      </div>
    </div>
  );
}

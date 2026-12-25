"use client";

/**
 * StatusPill: what is being done right now, in a small pill. It changes its width with every step, and
 * opens into a panel with the steps so far, and buttons to pause and to stop.
 *
 * The idea comes from Agent Island by affectUI. This is an independent version of it.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

export type StatusPillProps = {
  /** All steps so far. The last one is being done now. */
  steps: string[];
  state?: "working" | "paused" | "done";
  /** Seconds since the start. */
  seconds?: number;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  /** Words on the buttons, and in the pill at the end. */
  words?: { pause?: string; resume?: string; stop?: string; done?: string; paused?: string };
  label?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.stp{position:relative;display:grid;justify-items:center;height:52px;width:100%;color:var(--stp-i);-webkit-user-select:none;user-select:none}
.stp-box{position:absolute;top:0;overflow:hidden;background:var(--stp-p);will-change:width,height;box-shadow:0 14px 34px -14px rgb(0 0 0/.45)}
.stp-bar{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;width:100%;height:52px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.stp-bar:focus-visible{outline:3px solid var(--stp-a);outline-offset:-5px;border-radius:26px}
.stp-dot{position:absolute;left:18px;top:19px;width:14px;height:14px;border-radius:50%;background:var(--stp-a);transition:border-radius .4s,background-color .3s}
.stp-dot[data-s=working]{animation:stp-d 1.5s cubic-bezier(.6,0,.3,1) infinite}
.stp-dot[data-s=paused]{border-radius:3px}
.stp-dot svg{position:absolute;inset:-4px;width:22px;height:22px;stroke-dasharray:1;stroke-dashoffset:1}
.stp-dot[data-s=done]{scale:1.5}
.stp-dot[data-s=done] svg{stroke-dashoffset:0;transition:stroke-dashoffset .35s .15s}
@keyframes stp-d{0%{transform:none;border-radius:50%}50%{transform:rotate(180deg);border-radius:22%}100%{transform:rotate(360deg);border-radius:50%}}
.stp-word{position:absolute;left:44px;right:70px;height:52px;overflow:hidden}
.stp-word span,.stp-size{font-size:16px;font-weight:600;letter-spacing:-.012em;white-space:nowrap;line-height:52px}
.stp-word span{position:absolute;left:0;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.stp-word span[data-new]{animation:stp-n .5s cubic-bezier(.25,1.2,.4,1)}
.stp-word span[data-old]{animation:stp-o .3s ease-in forwards}
@keyframes stp-n{from{transform:translateY(80%);opacity:0}}
@keyframes stp-o{to{transform:translateY(-80%);opacity:0}}
.stp time{position:absolute;right:20px;font-size:15px;font-weight:500;font-variant-numeric:tabular-nums;opacity:.72}
.stp-size{position:absolute;visibility:hidden;pointer-events:none}
.stp-more{padding:4px 20px 14px;box-sizing:border-box}
.stp-more ol{margin:0;padding:0;list-style:none}
.stp-more li{padding:7px 0 7px 24px;font-size:16px;line-height:1.35;position:relative;opacity:.78}
.stp-more li::before{content:"";position:absolute;left:1px;top:14px;width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.6}
.stp-more div{display:flex;gap:8px;margin-top:12px}
.stp-more button{all:unset;box-sizing:border-box;flex:1;height:46px;border-radius:23px;text-align:center;font-size:16px;font-weight:600;cursor:pointer;background:color-mix(in srgb,var(--stp-i) 15%,transparent);transition:background-color .2s;-webkit-tap-highlight-color:transparent}
.stp-more button:hover{background:color-mix(in srgb,var(--stp-i) 24%,transparent)}
.stp-more button:focus-visible{outline:3px solid var(--stp-a);outline-offset:2px}
.stp-say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.stp *{animation:none!important;transition:none!important}}
`;

export function StatusPill({ steps, state = "working", seconds = 0, onPause, onResume, onStop, words, label = "Status", ink = "#ffffff", paper = "#0c0c0e", accent = "#ff5a2e", className, style }: StatusPillProps) {
  const w = { pause: "Pause", resume: "Go on", stop: "Stop", done: "Done", paused: "Paused", ...words };
  const text = state === "done" ? w.done : state === "paused" ? w.paused : steps[steps.length - 1] ?? "";
  const [open, setOpen] = useState(false);
  const [pair, setPair] = useState<{ now: string; old: string | null; n: number }>({ now: text, old: null, n: 0 });
  if (pair.now !== text) setPair({ now: text, old: pair.now, n: pair.n + 1 });
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const size = useRef<HTMLSpanElement>(null);
  const more = useRef<HTMLDivElement>(null);
  const s = useRef({ w: 0, h: 52, vw: 0, vh: 0, tw: 0, th: 52, frame: 0, last: 0 });

  const run = useRef(() => {});
  useLayoutEffect(() => {
    run.current = () => {
      const q = s.current;
      const put = () => {
        const b = box.current!;
        b.style.width = `${q.w.toFixed(2)}px`;
        b.style.height = `${Math.max(48, q.h).toFixed(2)}px`;
        b.style.borderRadius = `${Math.min(26, q.h / 2)}px`;
      };
      const room = root.current!.clientWidth;
      q.tw = Math.min(room, open ? 380 : Math.ceil(size.current!.offsetWidth) + 44 + 74);
      more.current!.style.width = `${Math.min(room, 380)}px`;
      q.th = open ? 52 + more.current!.offsetHeight : 52;
      if (!q.w || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        [q.w, q.h, q.vw, q.vh] = [q.tw, q.th, 0, 0];
        return put();
      }
      if (q.frame) return;
      q.last = 0;
      const tick = (t: number) => {
        let dt = q.last ? Math.min(0.05, (t - q.last) / 1000) : 1 / 60;
        q.last = t;
        const n = Math.ceil(dt / 0.006);
        dt /= n;
        for (let i = 0; i < n; i++) {
          q.vw += ((q.tw - q.w) * 260 - q.vw * 25) * dt;
          q.vh += ((q.th - q.h) * 260 - q.vh * 27) * dt;
          q.w += q.vw * dt;
          q.h += q.vh * dt;
        }
        const still = Math.abs(q.tw - q.w) + Math.abs(q.th - q.h) < 0.1 && Math.abs(q.vw) + Math.abs(q.vh) < 2;
        if (still) [q.w, q.h, q.vw, q.vh] = [q.tw, q.th, 0, 0];
        put();
        q.frame = still ? 0 : requestAnimationFrame(tick);
      };
      q.frame = requestAnimationFrame(tick);
    };
    run.current();
  }, [open, text, steps.length, state]);
  useEffect(() => {
    const q = s.current;
    const ro = new ResizeObserver(() => run.current());
    ro.observe(root.current!);
    document.fonts.ready.then(() => box.current && run.current());
    return () => {
      ro.disconnect();
      cancelAnimationFrame(q.frame);
      q.frame = 0;
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => !root.current!.contains(e.target as Node) && setOpen(false);
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [open]);

  const past = state === "done" ? steps.slice(-4) : steps.slice(0, -1).slice(-3);
  return (
    <div ref={root} className={`stp${className ? ` ${className}` : ""}`} style={{ "--stp-i": ink, "--stp-p": paper, "--stp-a": accent, ...style } as CSSProperties} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <style href="aceternal-statuspill" precedence="default">{CSS}</style>
      <span ref={size} className="stp-size" aria-hidden="true">{text}</span>
      <div ref={box} className="stp-box">
        <button type="button" className="stp-bar" aria-expanded={open} aria-label={`${label}: ${text}`} onClick={() => setOpen(!open)}>
          <span className="stp-dot" data-s={state}><svg viewBox="0 0 22 22" fill="none" stroke={paper} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path pathLength={1} d="M7.4 11.4l2.5 2.4 4.8-5.2" /></svg></span>
          <span className="stp-word" aria-hidden="true">
            {pair.old !== null ? <span key={`o${pair.n}`} data-old="">{pair.old}</span> : null}
            <span key={pair.n} data-new={pair.n ? "" : undefined}>{pair.now}</span>
          </span>
          <time>{Math.floor(seconds / 60)}:{String(Math.floor(seconds % 60)).padStart(2, "0")}</time>
        </button>
        <div ref={more} className="stp-more" inert={!open}>
          <ol>{past.map((t, i) => <li key={`${steps.length}-${i}`}>{t}</li>)}</ol>
          {state !== "done" && (onPause || onStop) ? (
            <div>
              {onPause ? <button type="button" onClick={() => (state === "paused" ? onResume?.() : onPause())}>{state === "paused" ? w.resume : w.pause}</button> : null}
              {onStop ? <button type="button" onClick={onStop}>{w.stop}</button> : null}
            </div>
          ) : null}
        </div>
      </div>
      <p className="stp-say" aria-live="polite">{text}</p>
    </div>
  );
}

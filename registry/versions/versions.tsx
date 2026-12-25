"use client";

/*
  Versions: the history of a document as a row of windows that goes back in depth. Step back and the newer ones fly
  past you; bring one back and you travel to the present with it. Self-contained: React only.
  The idea comes from Time Machine on the Mac. This is an independent version of it.
*/

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

export type Version = {
  id: string;
  /** When: "Today, 14:02". */
  label: string;
  /** What changed, or by whom. */
  note?: string;
  content: ReactNode;
};

export type VersionsProps = {
  /** Newest first. Put a restored version in front and the view travels to it. */
  versions: Version[];
  /** Shows a button that brings the chosen version back. */
  onRestore?: (version: Version) => void;
  restoreText?: string;
  onChange?: (id: string) => void;
  /** Width of a window at most. */
  width?: number;
  /** Width divided by height of a window. */
  ratio?: number;
  radius?: number;
  label?: string;
  /** Colour of words and controls. */
  ink?: string;
  /** Colour of the room; windows far away sink into it. */
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ver{position:relative;overflow:hidden;overflow:clip;color:var(--ver-i);background:var(--ver-p);container-type:inline-size;font-variant-numeric:tabular-nums}
.ver-room{position:relative;display:grid;justify-items:center;padding:132px 170px 0;outline:none}
.ver-stack{position:relative;width:min(var(--ver-w),100%);aspect-ratio:var(--ver-q)}
.ver-win{position:absolute;inset:0;transform-origin:50% 0;border-radius:var(--ver-r);overflow:hidden;will-change:transform,opacity;box-shadow:0 0 0 1px rgb(0 0 0/.12),0 -2px 24px rgb(0 0 0/.16)}
.ver-win>.ver-page{height:100%;overflow:hidden}
.ver-win>i{position:absolute;inset:0;background:var(--ver-p);pointer-events:none}
.ver-win>button{all:unset;position:absolute;inset:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ver-room:focus-visible .ver-win[data-on]{outline:3px solid var(--ver-i);outline-offset:4px}
.ver-line{position:absolute;right:28px;top:50%;translate:0 -50%;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;align-items:flex-end}
.ver-line button{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:flex-end;gap:12px;height:var(--ver-t);min-width:110px;cursor:pointer;font-size:14px;white-space:nowrap;-webkit-tap-highlight-color:transparent}
.ver-line span{opacity:0;transform:translateX(6px);transition:opacity .2s,transform .35s cubic-bezier(.2,.9,.25,1)}
.ver-line i{display:block;width:44px;height:2px;border-radius:1px;background:currentColor;transform-origin:100% 50%;transform:scaleX(var(--ver-l,.32));opacity:var(--ver-o,.5)}
.ver-line button:hover span,.ver-line button:focus-visible span,.ver-line [aria-current] span{opacity:1;transform:none}
.ver-line:hover [aria-current]:not(:hover) span{opacity:.5}
.ver-line [aria-current]{font-weight:600}
.ver-line button:focus-visible{outline:3px solid var(--ver-i);border-radius:8px}
.ver-bar{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:10px;padding:26px 24px 30px}
.ver-text{min-width:230px;text-align:center;font-size:17px;font-weight:600;line-height:1.3}
.ver-text small{display:block;font-size:15px;font-weight:400;opacity:.78}
.ver-b{all:unset;box-sizing:border-box;height:48px;min-width:48px;border-radius:24px;display:grid;place-items:center;cursor:pointer;background:color-mix(in srgb,var(--ver-i) 14%,transparent);transition:scale .3s cubic-bezier(.3,1.3,.5,1),opacity .2s,background-color .2s;-webkit-tap-highlight-color:transparent}
.ver-b:hover:not(:disabled){background:color-mix(in srgb,var(--ver-i) 24%,transparent)}
.ver-b:active:not(:disabled){scale:.94}
.ver-b:disabled{opacity:.35;cursor:default}
.ver-b:focus-visible{outline:3px solid var(--ver-i);outline-offset:3px}
.ver-back{padding:0 24px;font-size:16px;font-weight:600;background:var(--ver-i)!important;color:var(--ver-p)}
.ver-back:disabled{opacity:0;visibility:hidden}
@container (max-width:760px){.ver-room{padding:104px 20px 0}.ver-line{display:none}.ver-bar{flex-wrap:wrap}.ver-text{min-width:0;flex:1}.ver-back{flex:1 0 100%;order:3}}
@media(prefers-reduced-motion:reduce){.ver *{transition-duration:.01s!important}}
`;
const DEEP = 8;

export function Versions({ versions, onRestore, restoreText = "Bring this back", onChange, width = 720, ratio = 1.5, radius = 12, label = "Earlier versions", ink = "#ffffff", paper = "#2340e8", className, style }: VersionsProps) {
  const room = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLOListElement>(null);
  const [id, setId] = useState(versions[0]!.id);
  const found = versions.findIndex((v) => v.id === id);
  const at = Math.max(0, found);
  const now = versions[at]!;
  const s = useRef({ p: at, v: 0, goal: at, frame: 0, last: 0 });

  const draw = useCallback(() => {
    const { p } = s.current;
    const tall = room.current!.querySelector<HTMLElement>(".ver-stack")!.offsetHeight;
    room.current!.querySelectorAll<HTMLElement>(".ver-win").forEach((el, i) => {
      const d = i - p;
      const gone = d < -0.9 || d > DEEP;
      el.style.visibility = gone ? "hidden" : "visible";
      if (gone) {
        el.style.opacity = "0";
        return;
      }
      if (d >= 0) {
        const k = 1 / (1 + d * 0.115);
        el.style.transform = `translate3d(0,${(-232 * (1 - k)).toFixed(2)}px,0) scale(${k.toFixed(5)})`;
        el.style.opacity = String(Math.min(1, DEEP - d));
      } else {
        // On its way past you: solid all the way, so words never show through words.
        const q = -d;
        el.style.transform = `translate3d(0,${(Math.pow(q, 1.25) * tall * 1.45).toFixed(2)}px,0) scale(${(1 + q * 0.24).toFixed(5)})`;
        el.style.opacity = String(Math.min(1, (0.9 - q) * 6));
      }
      (el.lastElementChild as HTMLElement).style.opacity = String(Math.min(0.86, Math.max(0, d) * 0.17));
    });
    line.current!.querySelectorAll<HTMLElement>("button").forEach((b, i) => {
      const near = Math.max(0, 1 - Math.abs(i - p) / 2.6);
      b.style.setProperty("--ver-l", (0.32 + 0.68 * near * near).toFixed(3));
      b.style.setProperty("--ver-o", (0.5 + 0.5 * near).toFixed(3));
    });
  }, []);

  const run = useCallback(() => {
    const q = s.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      q.p = q.goal;
      return draw();
    }
    if (q.frame) return;
    q.last = 0;
    const tick = (t: number) => {
      let dt = q.last ? Math.min(0.05, (t - q.last) / 1000) : 1 / 60;
      q.last = t;
      const n = Math.ceil(dt / 0.008);
      dt /= n;
      for (let i = 0; i < n; i++) {
        q.v += ((q.goal - q.p) * 62 - q.v * 15.5) * dt;
        q.p += q.v * dt;
      }
      const still = Math.abs(q.goal - q.p) < 0.001 && Math.abs(q.v) < 0.01;
      if (still) [q.p, q.v] = [q.goal, 0];
      draw();
      q.frame = still ? 0 : requestAnimationFrame(tick);
    };
    q.frame = requestAnimationFrame(tick);
  }, [draw]);

  // Something new in front: everything you see keeps its place, then the view travels to the present.
  const ids = useRef(versions.map((v) => v.id));
  useLayoutEffect(() => {
    const old = ids.current;
    ids.current = versions.map((v) => v.id);
    if (old[0] === ids.current[0]) return draw();
    const shift = ids.current.indexOf(old[0]!);
    if (shift > 0) s.current.p += shift;
    setId(ids.current[0]!);
    draw();
  }, [versions, draw]);
  useLayoutEffect(() => {
    s.current.goal = at;
    run();
  }, [at, run, versions]);
  useEffect(() => {
    const q = s.current;
    return () => {
      cancelAnimationFrame(q.frame);
      q.frame = 0;
    };
  }, []);

  const go = (i: number) => {
    const to = versions[Math.min(versions.length - 1, Math.max(0, i))]!;
    if (to.id === id) return;
    setId(to.id);
    onChange?.(to.id);
  };
  const key = (e: KeyboardEvent) => {
    const to = { ArrowUp: at + 1, ArrowLeft: at + 1, ArrowDown: at - 1, ArrowRight: at - 1, Home: versions.length - 1, End: 0 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  };

  return (
    <section aria-label={label} className={`ver ${className ?? ""}`} style={{ "--ver-i": ink, "--ver-p": paper, "--ver-w": `${width}px`, "--ver-q": ratio, "--ver-r": `${radius}px`, "--ver-t": `${Math.max(16, Math.min(40, 420 / versions.length))}px`, ...style } as CSSProperties}>
      <style href="aceternal-versions" precedence="default">
        {CSS}
      </style>
      <div ref={room} className="ver-room" tabIndex={0} role="group" aria-label={`${now.label}. Use the arrow keys to go back and forward`} onKeyDown={key}>
        <div className="ver-stack">
          {versions.map((v, i) => (
            <div key={v.id} className="ver-win" data-on={i === at ? "" : undefined} style={{ zIndex: versions.length - i }}>
              <div className="ver-page" inert={i !== at} aria-hidden={i !== at}>
                {v.content}
              </div>
              {i > at && <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => go(i)} />}
              <i />
            </div>
          ))}
        </div>
        <ol ref={line} className="ver-line" aria-label="All versions">
          {versions
            .map((v, i) => (
              <li key={v.id}>
                <button type="button" aria-current={i === at ? "true" : undefined} onClick={() => go(i)}>
                  <span>{v.label}</span>
                  <i />
                </button>
              </li>
            ))}
        </ol>
      </div>
      <div className="ver-bar">
        <button type="button" className="ver-b" aria-label="Earlier" disabled={at === versions.length - 1} onClick={() => go(at + 1)}>
          <Arrow d="M10 16V4.500M4.500 9.500 10 4l5.500 5.500" />
        </button>
        <button type="button" className="ver-b" aria-label="Later" disabled={at === 0} onClick={() => go(at - 1)}>
          <Arrow d="M10 4v11.500M4.500 10.500 10 16l5.500-5.500" />
        </button>
        <p className="ver-text" aria-live="polite" style={{ margin: 0 }}>
          {now.label}
          {now.note && <small>{now.note}</small>}
        </p>
        {onRestore && (
          <button type="button" className="ver-b ver-back" disabled={at === 0} onClick={() => onRestore(now)}>
            {restoreText}
          </button>
        )}
      </div>
    </section>
  );
}

const Arrow = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

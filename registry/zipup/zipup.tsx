"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointer, type ReactNode } from "react";

/*
  Zipup: a folder that is really zipped. Press the button and the zip runs up: the papers slip back in, the size counts
  down, and many files become one. Press again and it runs open. Or take the zip and pull it yourself. React only.
*/

export type ZipupFile = { color: string; /** Drawn 24 by 24. */ icon?: ReactNode };

export type ZipupProps = {
  title: string;
  /** How many files there are, and the first few as small squares. */
  count: number;
  files?: ZipupFile[];
  /** Name of the one file they become. */
  zipName?: string;
  /** Size before and after, in MB. */
  size: number;
  zipped: number;
  /** Zipped or not. Leave it out and the folder remembers for itself. */
  defaultZipped?: boolean;
  onChange?: (zipped: boolean) => void;
  /** How long it takes to zip, in seconds. To open takes a third of it. */
  seconds?: number;
  /** Words on the button: to do, doing, done, undoing. */
  words?: [string, string, string, string];
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.3) * Math.exp(-i * 0.3)).toFixed(4))).join()})`;
const TOP = 56, RUN = 124;
const CSS = `
.zpu{container-type:inline-size;position:relative;width:100%;max-width:420px;height:213px;box-sizing:border-box;border-radius:26px;overflow:hidden;background:#fff;color:#17181a;letter-spacing:-.014em;box-shadow:0 0 0 1px #1118270f,0 14px 24px -16px #11182724;-webkit-user-select:none;user-select:none}
.zpu-f{position:absolute;left:22px;top:0;width:164px;height:100%}
.zpu-f>svg{position:absolute;left:0;top:26px;width:164px;height:190px;overflow:visible;filter:drop-shadow(0 3px 5px #11182712)}
.zpu-c{isolation:isolate;position:absolute;left:114.500px;top:58px;width:80px;bottom:0;overflow:hidden;border-top-left-radius:7px}
.zpu-c::after{content:"";position:absolute;left:0;top:0;bottom:0;width:10px;background:linear-gradient(90deg,#1118272e,#1118270d 45%,#0000)}
.zpu-c div{position:absolute;left:-30px;box-sizing:border-box;border-radius:7px;background:#fff;box-shadow:0 0 0 .75px #1118271f,0 4px 9px -1px #1118272b;transform:translateX(calc(var(--in)*-82px)) rotate(var(--r));transform-origin:0 50%}
.zpu-c i{position:absolute;border-radius:2px;background:#ecedf1}
.zpu-f>.zpu-z{position:absolute;left:0;top:0;filter:none;width:100%;height:100%;overflow:visible;fill:#bfc2c7}
.zpu-z .r[data-off]{opacity:0}
.zpu-s{position:absolute;left:107px;top:0;width:22px;height:44px;margin-left:-.200px;padding:0;border:0;background:none;cursor:grab;touch-action:none;outline:none;transform:translateY(calc(var(--y)*1px + ${TOP - 3}px))}
.zpu-s:active{cursor:grabbing}
.zpu-s::after{content:"";position:absolute;inset:-8px -14px}
.zpu-s svg{position:absolute;left:0;top:0;width:22px;height:34px;overflow:visible;filter:drop-shadow(0 2px 2px #0000004d)}
.zpu-s svg g{transform-origin:11px 13px;transform:rotate(calc(var(--w,0)*1deg))}
.zpu-s:focus-visible svg{outline:2.500px solid #2f6bff;outline-offset:3px;border-radius:6px}
.zpu-b{position:absolute;left:210px;right:14px;top:34px}
.zpu-i{display:flex;align-items:center;height:32px;font-size:13.500px;font-weight:480;color:#62656b}
.zpu-i>span{position:relative;flex:none;box-sizing:border-box;width:32px;height:32px;margin-right:calc(-32px + var(--g)*22px);border-radius:10px;background:color-mix(in srgb,var(--c) 20%,#fff);box-shadow:0 0 0 2px #fff;color:var(--c);display:grid;place-items:center;transition:margin-right .5s ${SPRING}}
.zpu-i>span>svg{width:16px;height:16px}
.zpu-i>span>b{position:absolute;inset:0;border-radius:inherit;display:grid;place-items:center;background:#dfe4ff;color:#5b62e0;opacity:0;scale:.6;transition:opacity .2s,scale .45s ${SPRING}}
.zpu-i>span>b svg{width:16px;height:16px}
.zpu[data-at=zipped] .zpu-i>span>b{opacity:1;scale:1}
.zpu-i>em{margin-left:20px;font-style:normal}
.zpu-b h3{margin:10px 0 0;font-size:16.500px;line-height:22px;font-weight:540;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zpu-b p{margin:2px 0 0;font-size:13.500px;line-height:20px;color:#62656b;white-space:nowrap;font-variant-numeric:tabular-nums}
.zpu-k{position:relative;width:154px;max-width:100%;height:34px;margin-top:13px;padding:0;border:0;border-radius:17px;overflow:hidden;background:#17181a;color:#fff;font:inherit;font-size:13.500px;font-weight:520;cursor:pointer;outline-offset:3px;outline-color:#2f6bff;box-shadow:inset 0 1px 0 #ffffff2e,inset 0 0 0 1px #00000066,0 2px 4px #11182733;transition:scale .35s ${SPRING};-webkit-tap-highlight-color:transparent}
.zpu-k:active{scale:.968}
.zpu-k::before{content:"";position:absolute;inset:1px;border-radius:0;background:#45474c;transform-origin:0 50%;transform:scaleX(var(--fill));transition:opacity .3s}
.zpu-k span{position:relative}
.zpu-k small{display:inline-block;font-size:inherit;opacity:.62;font-variant-numeric:tabular-nums;text-align:right;min-width:2.500em;margin-left:.28em}
.zpu-w{display:inline-grid;vertical-align:bottom}
.zpu-w>*{grid-area:1/1;white-space:pre}
.zpu-w>.in{animation:zpu-in .4s ${SPRING} backwards;animation-delay:calc(var(--i)*14ms)}
.zpu-w>.out{width:0;overflow:visible;animation:zpu-out .2s ease-in forwards}
.zpu-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@keyframes zpu-in{from{transform:translateY(60%);opacity:0;filter:blur(3px)}}
@keyframes zpu-out{to{transform:translateY(-60%);opacity:0;filter:blur(3px)}}
@container (max-width:372px){.zpu-f{left:12px;scale:.86;transform-origin:0 100%}.zpu-b{left:166px;right:10px}}
@media (prefers-reduced-motion:reduce){.zpu *{transition:none!important;animation:none!important}.zpu-w>.out{display:none}}
`;

/** Words whose letters turn over where they change. */
function Roll({ text }: { text: string }) {
  const [[now, old, n], set] = useState<[string, string, number]>([text, text, 0]);
  if (text !== now) set([text, now, n + 1]);
  let k = 0;
  return <span style={{ whiteSpace: "pre" }} aria-hidden>{[...now].map((c, i) => (old[i] === c || !n ? <span key={i}>{c}</span> : <span key={i} className="zpu-w" style={{ "--i": k++ } as CSSProperties}><span key={`o${n}`} className="out">{old[i] ?? ""}</span><span key={`i${n}`} className="in">{c}</span></span>))}</span>;
}
const DOC = <svg viewBox="0 0 24 24" fill="currentColor"><path opacity=".5" d="M6.500 2H14l6 6v11.500a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 19.500v-15A2.500 2.500 0 0 1 6.500 2z" /><path d="M14 2l6 6h-4.500A1.500 1.500 0 0 1 14 6.500zM7.500 11h5v1.800h-5zM7.500 14.200h9V16h-9zM7.500 17.400h9v1.800h-9z" /></svg>;
const PIC = <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="6.500" r="3" /><path opacity=".5" d="M1 21l6.500-7.500a1.500 1.500 0 0 1 2.300 0l1.700 2 3.800-5a1.500 1.500 0 0 1 2.400 0L24 21z" /></svg>;
const FORM = <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 2.500 11.800 11H2.200z" /><circle opacity=".4" cx="17.500" cy="7" r="4.500" /><rect opacity=".6" x="3" y="13.500" width="8.500" height="8.500" rx="1.500" /></svg>;
const BOX = <svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.500" y="3.500" width="19" height="6" rx="1.800" /><path opacity=".6" d="M4 11h16v7.500a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 18.500z" /><path fill="#fff" d="M9 13h6v1.800H9z" /></svg>;
const FILES: ZipupFile[] = [{ color: "#ee5a9c", icon: DOC }, { color: "#3aa7ee", icon: PIC }, { color: "#2fc065", icon: FORM }];
/** When each paper has to be back inside, from the lowest to the highest. */
const PAPERS = [{ y: 92, w: 44, h: 46, r: "7deg", from: 0.03, to: 0.2 }, { y: 47, w: 58, h: 58, r: "-4deg", from: 0.2, to: 0.5 }, { y: 2, w: 66, h: 84, r: "6deg", from: 0.5, to: 0.8 }];

export function Zipup({ title, count, files = FILES, zipName, size, zipped, defaultZipped = false, onChange, seconds = 3.6, words = ["Compress", "Compressing", "Compressed", "Unzipping"], className, style }: ZipupProps) {
  const [at, setAt] = useState<"open" | "zipping" | "zipped" | "opening">(defaultZipped ? "zipped" : "open");
  const [pc, setPc] = useState(defaultZipped ? 100 : 0);
  const box = useRef<HTMLDivElement>(null), m = useRef({ p: defaultZipped ? 1 : 0, v: 0, w: 0, wv: 0, raf: 0, t: 0, to: -1, hand: false, zipped: defaultZipped });
  const say = useRef(onChange);
  useEffect(() => { say.current = onChange; });

  const paint = () => {
    const c = m.current, el = box.current;
    if (!el) return;
    el.style.setProperty("--y", ((1 - c.p) * RUN).toFixed(2));
    el.style.setProperty("--w", c.w.toFixed(2));
    el.querySelectorAll<HTMLElement>("[data-paper]").forEach((d, i) => { const q = PAPERS[i]!, k = Math.max(0, Math.min(1, (c.p - q.from) / (q.to - q.from))); d.style.setProperty("--in", (k * k * (3 - 2 * k)).toFixed(3)); });
    // Above the slider the two rows are apart, and only one of them stays at the edge.
    el.querySelectorAll<SVGElement>(".r").forEach((r) => r.toggleAttribute("data-off", Number(r.dataset.y) < (1 - c.p) * RUN + 4));
    setPc(Math.round(c.p * 100));
  };
  const end = (z: boolean) => { const c = m.current; c.p = z ? 1 : 0; c.to = -1; setAt(z ? "zipped" : "open"); if (z !== c.zipped) { c.zipped = z; say.current?.(z); } };
  const run = (t: number) => {
    const c = m.current, dt = Math.min(0.032, (t - c.t) / 1000 || 0.016), was = c.p;
    c.t = t;
    if (!c.hand && c.to >= 0) {
      // It starts softly, and slows where there is a paper in the way.
      const way = c.to > c.p ? 1 / seconds : 3 / seconds, want = (c.to > c.p ? 1 : -1) * way * (c.to > c.p ? 1 + 0.5 * Math.sin(c.p * 19) : 1.15);
      c.v += (want - c.v) * (1 - Math.exp(-dt * 7));
      c.p = Math.max(0, Math.min(1, c.p + c.v * dt));
      if (c.p === c.to) end(c.to === 1);
    }
    // The tab hangs on the slider, and swings when it moves.
    const pull = ((c.p - was) / dt) * 26;
    c.wv += (-c.w * 240 - c.wv * 13 + (pull - c.v * 20) * 60) * dt; c.w = Math.max(-46, Math.min(46, c.w + c.wv * dt));
    paint();
    const busy = c.hand || c.to >= 0 || Math.abs(c.w) > 0.1 || Math.abs(c.wv) > 1;
    if (!busy) c.w = c.wv = 0;
    c.raf = busy ? requestAnimationFrame(run) : 0;
    if (!busy) paint();
  };
  const wake = () => { const c = m.current; if (!c.raf) { c.t = performance.now(); c.raf = requestAnimationFrame(run); } };
  const go = (z: boolean) => {
    const c = m.current;
    c.to = z ? 1 : 0; c.v = 0;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { end(z); paint(); return; }
    setAt(z ? "zipping" : "opening");
    wake();
  };
  useEffect(() => { const c = m.current; paint(); return () => { cancelAnimationFrame(c.raf); c.raf = 0; }; }, []);
  const press = () => go(at === "open" || at === "opening");

  const down = (e: RPointer<HTMLButtonElement>) => {
    if (e.button) return;
    const c = m.current, el = e.currentTarget, y0 = e.clientY, p0 = c.p, id = e.pointerId;
    let moved = false;
    el.setPointerCapture(id);
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      const d = ev.clientY - y0;
      if (!moved && Math.abs(d) < 4) return;
      if (!moved) { moved = true; c.hand = true; c.to = -1; c.v = 0; setAt(c.zipped ? "opening" : "zipping"); wake(); }
      c.p = Math.max(0, Math.min(1, p0 - d / RUN));
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      if (!moved) return;
      c.hand = false;
      el.dataset.held = "1";
      setTimeout(() => delete el.dataset.held);
      // Let go past the middle, and it goes on by itself.
      go(c.zipped ? c.p > 0.8 : c.p > 0.2);
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };

  const done = at === "zipped", busy = at === "zipping" || at === "opening", k = pc / 100;
  const part = done ? 1 : Math.min(1, Math.floor(k * 4 + 0.02) / 3), mb = (size + (zipped - size) * part).toFixed(1);
  const left = files.length - Math.min(files.length - 1, Math.floor(k * files.length * 0.98));
  const teeth = [];
  for (let i = 0; i < 22; i++) { const y = i * 7.35 + 6; teeth.push(<g key={i}><rect x="-4.600" y={y} width="4" height="2.900" rx=".7" /><rect className="r" data-y={y} x=".6" y={y + 3.6} width="4" height="2.900" rx=".7" /></g>); }
  const zip = zipName ?? `${title.toLowerCase().replace(/\s+/g, "-")}.zip`;
  return (
    <div ref={box} className={className ? `zpu ${className}` : "zpu"} data-at={at} style={{ "--y": defaultZipped ? 0 : RUN, "--fill": at === "opening" ? 1 - k : done ? 1 : at === "open" ? 0 : k, ...style } as CSSProperties}>
      <style href="zipup" precedence="default">{CSS}</style>
      <div className="zpu-f" aria-hidden={undefined}>
        <svg viewBox="0 0 164 190" aria-hidden><path d="M.5 30V10A9.500 9.500 0 0 1 10 .5h46c4 0 6.500 2 8 5.500 1.800 4.200 3.600 6.300 8 6.300V30z" fill="#e9e9ee" stroke="#dcdde3" /><path d="M.5 200V24A11.500 11.500 0 0 1 12 12.500h140A11.500 11.500 0 0 1 163.500 24v176z" fill="#fff" stroke="#dcdde3" /><g fill="#eeeff3"><rect x="16" y="32" width="59" height="5.500" rx="2.700" /><rect x="79" y="32" width="19" height="5.500" rx="2.700" /><rect x="16" y="42.500" width="40" height="5.500" rx="2.700" /></g></svg>
        <div className="zpu-c" aria-hidden>
          {PAPERS.map((q, i) => (
            <div key={i} data-paper="" style={{ top: q.y, width: q.w, height: q.h, zIndex: 3 - i, "--r": q.r, "--in": defaultZipped ? 1 : 0 } as CSSProperties}>
              {i === 1 ? <i style={{ left: 30, top: 9, width: 20, height: 32, borderRadius: 4 }} /> : i === 2 ? <><i style={{ left: 30, right: 9, top: 32, height: 4 }} /><i style={{ left: 30, right: 20, top: 41, height: 4 }} /><i style={{ left: 30, right: 11, top: 50, height: 4 }} /></> : null}
            </div>
          ))}
        </div>
        <svg className="zpu-z" aria-hidden><g transform={`translate(118.500 ${TOP})`}><rect x="-3" y="2" width="6" height="4" rx="1" fill="#b4b7bc" />{teeth}</g></svg>
        <button type="button" className="zpu-s" aria-label={done ? `Open ${zip}` : `Zip ${title}`} onPointerDown={down} onClick={(e) => { if (!e.currentTarget.dataset.held) press(); }}>
          <svg viewBox="0 0 22 34" aria-hidden>
            <rect x="5.500" y="0" width="11" height="15" rx="3.600" fill="#2a2b2f" /><rect x="6.300" y=".8" width="9.400" height="7" rx="3" fill="#ffffff24" />
            <g><path d="M7.800 12.500a3.200 3.200 0 0 1 6.400 0l.6 13.500a3.800 3.800 0 0 1-7.600 0z" fill="#1b1c1f" stroke="#3d3f45" strokeWidth=".7" /><rect x="9.700" y="22" width="2.600" height="4.600" rx="1.300" fill="#f4f5f6" /></g>
          </svg>
        </button>
      </div>
      <div className="zpu-b">
        <div className="zpu-i" aria-hidden>
          {files.map((f, i) => <span key={i} style={{ "--c": f.color, zIndex: files.length - i, "--g": i < left - 1 ? 1 : 0, marginRight: i === files.length - 1 ? 0 : undefined } as CSSProperties}>{f.icon}{i === 0 ? <b>{BOX}</b> : null}</span>)}
          <em style={{ marginLeft: 9 }}><Roll text={done ? "1 file" : `+${Math.max(0, count - files.length)}`} /></em>
        </div>
        <h3>{title}</h3>
        <p><Roll text={done ? zip : `${count} files`} /><span aria-hidden> · </span><Roll text={mb} /><span aria-hidden> MB</span></p>
        <button type="button" className="zpu-k" onClick={press} aria-label={done ? `${words[2]}. Open again` : at === "open" ? words[0] : at === "zipping" ? words[1] : words[3]}>
          <span aria-hidden><Roll text={done ? words[2] : at === "open" ? words[0] : at === "zipping" ? words[1] : words[3]} />{at === "zipping" ? <small>{pc}%</small> : null}</span>
        </button>
      </div>
      <span className="zpu-v" role="status">{busy ? "" : done ? `${zip}, ${zipped} MB` : ""}</span>
    </div>
  );
}

"use client";

/**
 * NowPlaying: a small player at the bottom of a page that grows into a big one, cover and all. Pull it down to put it away.
 *
 * The idea comes from the player in Apple Music. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

export type Track = { id: string; title: string; artist: string; art: ReactNode; /** Behind the big player. Dark enough for white words. */ color: string; seconds: number; /** A sound file. Without one, only the clock runs. */ src?: string };

export type NowPlayingProps = {
  tracks: Track[];
  /** The page behind the player. */
  children?: ReactNode;
  /** Height in pixels. */
  height?: number;
  defaultOpen?: boolean;
  onTrack?: (id: string) => void;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.npl{box-sizing:border-box;width:100%;color:var(--npl-i);background:var(--npl-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.npl *{box-sizing:border-box}
.npl p,.npl ul,.npl ol{margin:0;padding:0;list-style:none}
:where(.npl) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.npl :focus-visible{outline:3px solid var(--npl-i);outline-offset:2px}
.npl{background:none}
.npl-box{position:relative;overflow:hidden;border-radius:28px;background:#000}
.npl-page{position:absolute;inset:0;overflow:hidden;background:var(--npl-p);transform-origin:50% 0}
.npl-sheet{position:absolute;overflow:hidden;color:#fff;background:var(--c);transition:background-color .5s;touch-action:none;user-select:none;-webkit-user-select:none}
.npl-art{position:absolute;overflow:hidden;z-index:1;transition:scale .5s cubic-bezier(.3,1.5,.4,1)}.npl-art>div{position:absolute;inset:0}.npl-art>div>*{display:block;width:100%;height:100%}.npl-art>div{animation:npl-in .35s ease-out}@keyframes npl-in{from{opacity:0;scale:.86}}
.npl-mini{position:absolute;inset:0 0 auto;height:68px;display:flex;align-items:center;padding:0 8px 0 70px;gap:2px}
.npl-open{flex:1;min-width:0;height:60px;border:0;background:none;text-align:left;padding:0;cursor:pointer;border-radius:14px;outline-color:#fff!important;outline-offset:-3px!important}
.npl-open b,.npl-open span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.npl-open b{font-size:16px;font-weight:650}.npl-open span{font-size:15px;opacity:.86}
.npl-key{flex:none;width:48px;height:48px;border:0;border-radius:50%;background:none;display:grid;place-items:center;cursor:pointer;transition:transform .3s cubic-bezier(.3,1.7,.4,1),background-color .2s;outline-color:#fff!important;outline-offset:-3px!important}.npl-key:active{transform:scale(.84);background:rgb(255 255 255/.16)}
.npl-full{position:absolute;left:28px;right:28px}
.npl-shut{position:absolute;left:50%;top:0;width:88px;height:44px;margin-left:-44px;border:0;background:none;cursor:pointer;border-radius:14px;outline-color:#fff!important;outline-offset:-6px!important}.npl-shut::after{content:"";position:absolute;left:24px;right:24px;top:14px;height:5px;border-radius:3px;background:rgb(255 255 255/.6)}
.npl-full h3{margin:0;font-size:23px;font-weight:700;letter-spacing:-.03em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.npl-full p{font-size:18px;opacity:.88}
.npl-seek{position:relative;height:44px;margin-top:4px;touch-action:none;cursor:pointer;border-radius:12px;outline-color:#fff!important}.npl-seek i{position:absolute;left:0;right:0;top:18px;height:8px;border-radius:4px;background:rgb(255 255 255/.3);overflow:hidden;transition:transform .3s cubic-bezier(.3,1.5,.4,1)}.npl-seek:hover i,.npl-seek[data-drag] i{transform:scaleY(1.7)}.npl-seek b{display:block;height:100%;background:#fff;transform-origin:0 0}
.npl-time{display:flex;justify-content:space-between;margin-top:-6px;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
.npl-keys{display:flex;justify-content:center;gap:26px;margin-top:4px}.npl-keys .npl-key{width:68px;height:68px}
@media (prefers-reduced-motion:reduce){.npl,.npl *{transition:none!important;animation:none!important}}
`;

/** How wide the thing is now, in pixels. */
function useWidth(ref: RefObject<HTMLElement | null>, first = 860) {
  const [w, setW] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return w;
}

/** A number that can be put somewhere, or glide there and slow down on its own. */
function useGlide(first: number) {
  const at = useRef(first);
  const raf = useRef(0);
  const [p, setP] = useState(first);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const put = (v: number) => {
    cancelAnimationFrame(raf.current);
    at.current = v;
    setP(v);
  };
  const glide = (to: number, tau = 0.11) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return put(to);
    cancelAnimationFrame(raf.current);
    const from = at.current;
    let start = 0;
    const tick = (n: number) => {
      start ||= n;
      const left = (from - to) * Math.exp((start - n) / 1000 / tau);
      if (Math.abs(left) < 0.0015) return put(to);
      at.current = to + left;
      setP(at.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return { p, at, put, glide };
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const PLAY = "M8 5.200v17.600c0 1 1.100 1.600 2 1.100l14.200-8.800c.8-.5.8-1.700 0-2.200L10 4.100c-.9-.5-2 .1-2 1.100z";
const PAUSE = "M7.500 4h3.600c.8 0 1.400.6 1.400 1.400v17.200c0 .8-.6 1.400-1.400 1.400H7.500c-.8 0-1.400-.6-1.400-1.400V5.400C6.100 4.600 6.700 4 7.500 4zM16.900 4h3.600c.8 0 1.400.6 1.400 1.400v17.200c0 .8-.6 1.400-1.400 1.400h-3.600c-.8 0-1.400-.6-1.400-1.400V5.400c0-.8.600-1.400 1.400-1.400z";
const NEXT = "M3 6.300v15.400c0 .8.900 1.300 1.600.8L14 16v5.700c0 .8.900 1.300 1.600.8l10.900-7.600c.6-.4.6-1.300 0-1.700L15.600 5.500c-.7-.5-1.600 0-1.600.8V12L4.600 5.500C3.900 5 3 5.500 3 6.300z";
export function NowPlaying({ tracks, children, height = 640, defaultOpen = false, onTrack, ink = "#111113", paper = "#ffffff", className, style }: NowPlayingProps) {
  const box = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const w = useWidth(box, 380);
  const g = useGlide(defaultOpen ? 1 : 0);
  const [i, setI] = useState(0);
  const [t, setT] = useState(0);
  const [on, setOn] = useState(false);
  const [open, setOpen] = useState(defaultOpen);
  const [seek, setSeek] = useState(false);
  const hand = useRef<{ y: number; p: number; t: number; far: boolean } | null>(null);
  const moved = useRef(false);
  const focus = useRef(false);
  // The button that was pressed is gone, so the focus goes to the one that leads back.
  useEffect(() => {
    if (!focus.current) return;
    focus.current = false;
    box.current!.querySelector<HTMLElement>(open ? ".npl-shut" : ".npl-open")!.focus({ preventScroll: true });
  }, [open]);
  const track = tracks[i]!;
  const p = Math.max(0, Math.min(1, g.p));
  const show = (o: boolean) => {
    if (o !== open) focus.current = true;
    setOpen(o);
    g.glide(o ? 1 : 0, 0.095);
  };
  const go = (d: number) => {
    if (d < 0 && t > 3) return jump(0);
    const to = (i + d + tracks.length) % tracks.length;
    setI(to);
    setT(0);
    onTrack?.(tracks[to]!.id);
  };
  const jump = (s: number) => {
    setT(s);
    if (audio.current) audio.current.currentTime = s;
  };
  const step = useRef(go);
  useEffect(() => { step.current = go; });
  useEffect(() => {
    if (track.src) {
      const a = audio.current!;
      if (on) a.play().catch(() => setOn(false));
      else a.pause();
      return;
    }
    if (!on || seek) return;
    const k = setInterval(() => setT((s) => Math.min(track.seconds, s + 0.25)), 250);
    return () => clearInterval(k);
  }, [on, seek, track]);
  useEffect(() => { if (!track.src && t >= track.seconds) step.current(1); }, [t, track]);
  const size = Math.min(w - 56, height - 330);
  const air = Math.max(0, height - size - 330) * 0.45;
  const art = { left: mix(10, (w - 16 * (1 - p) - size) / 2, p), top: mix(10, 56 + air * 0.5, p), side: mix(48, size, p) };
  const key = (d: string, text: string, run: () => void, size = 28, flip = false) => <button type="button" className="npl-key" aria-label={text} onClick={run}><svg width={size} height={size} viewBox="0 0 28 28" fill="currentColor" aria-hidden style={flip ? { transform: "scaleX(-1)" } : undefined}><path d={d} /></svg></button>;
  const drop = () => {
    const h = hand.current;
    hand.current = null;
    if (h?.far) show(open ? g.at.current > 0.8 : g.at.current > 0.15);
  };
  const place = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    jump(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * track.seconds);
  };
  return (
    <div className={`npl${className ? ` ${className}` : ""}`} style={{ "--npl-i": ink, "--npl-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-nowplaying" precedence="default">{CSS}</style>
      <div ref={box} className="npl-box" style={{ height }} onKeyDown={(e: KeyboardEvent) => { if (e.key === "Escape" && open) show(false); }}>
        <div className="npl-page" inert={open} style={{ transform: `scale(${1 - p * 0.07}) translateY(${p * 14}px)`, borderRadius: p * 24, opacity: 1 - p * 0.45 }}>{children}</div>
        <section
          className="npl-sheet" aria-label="Now playing" style={{ "--c": track.color, left: mix(8, 0, p), right: mix(8, 0, p), bottom: mix(8, 0, p), height: mix(68, height - 20, p), borderRadius: mix(22, 28, p) } as CSSProperties}
          onPointerDown={(e) => { moved.current = false; if (e.button || (e.target as HTMLElement).closest("[role=slider]")) return; hand.current = { y: e.clientY, p: g.at.current, t: e.timeStamp, far: false }; }}
          onPointerMove={(e) => {
            const h = hand.current;
            if (!h || (!h.far && Math.abs(e.clientY - h.y) < 7)) return;
            if (!h.far) { h.far = true; moved.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
            g.put(Math.max(0, Math.min(1, h.p - (e.clientY - h.y) / (height - 88))));
          }}
          onPointerUp={drop} onPointerCancel={drop}
          onClickCapture={(e) => { if (moved.current) { e.stopPropagation(); moved.current = false; } }}
        >
          <div className="npl-art" aria-hidden style={{ left: art.left, top: art.top, width: art.side, height: art.side, borderRadius: mix(12, 18, p), scale: open && !on && p > 0.9 ? 0.84 : 1, pointerEvents: "none" }}><div key={track.id}>{track.art}</div></div>
          <div className="npl-mini" inert={open} style={{ opacity: Math.max(0, 1 - p * 4), pointerEvents: open ? "none" : undefined }}>
            <button type="button" className="npl-open" aria-label={`${track.title} by ${track.artist}. Open the player`} onClick={() => show(true)}><b>{track.title}</b><span>{track.artist}</span></button>
            {key(on ? PAUSE : PLAY, on ? "Pause" : "Play", () => setOn(!on))}{key(NEXT, "Next", () => go(1))}
          </div>
          <div inert={!open} style={{ opacity: Math.max(0, p * 2 - 1), pointerEvents: open ? undefined : "none" }}>
            <button type="button" className="npl-shut" aria-label="Close the player" onClick={() => show(false)} />
            <div className="npl-full" style={{ top: 56 + air + size + 24 }}>
              <h3>{track.title}</h3><p>{track.artist}</p>
              <div
                className="npl-seek" role="slider" tabIndex={0} aria-label="Place in the song" aria-valuemin={0} aria-valuemax={track.seconds} aria-valuenow={Math.round(t)} aria-valuetext={clock(t)} data-drag={seek ? "" : undefined}
                onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setSeek(true); place(e); }} onPointerMove={(e) => seek && place(e)} onPointerUp={() => setSeek(false)} onPointerCancel={() => setSeek(false)}
                onKeyDown={(e) => { const d = { ArrowRight: 5, ArrowLeft: -5, PageUp: 30, PageDown: -30 }[e.key]; if (!d) return; e.preventDefault(); jump(Math.max(0, Math.min(track.seconds, t + d))); }}
              ><i><b style={{ transform: `scaleX(${t / track.seconds})` }} /></i></div>
              <div className="npl-time" aria-hidden><span>{clock(t)}</span><span>-{clock(track.seconds - t)}</span></div>
              <div className="npl-keys">{key(NEXT, "Back", () => go(-1), 38, true)}{key(on ? PAUSE : PLAY, on ? "Pause" : "Play", () => setOn(!on), 46)}{key(NEXT, "Next", () => go(1), 38)}</div>
            </div>
          </div>
        </section>
        {track.src ? <audio ref={audio} src={track.src} onTimeUpdate={(e) => !seek && setT(e.currentTarget.currentTime)} onEnded={() => go(1)} /> : null}
      </div>
    </div>
  );
}

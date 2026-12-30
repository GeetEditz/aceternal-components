"use client";

/*
  TimedNotes: a track people can write on. Every note sits at its own second, and speaks up when the music gets there.
  Write one yourself and your face drops into the wave.

  The idea comes from the comments on SoundCloud. This is an independent version, with no code of theirs.
  Self-contained: React only.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type TimedNote = { id: string; /** Second in the track. */ at: number; name: string; text: string; /** Colour behind the letter, when there is no picture. */ color?: string; avatar?: string };

export type TimedNotesProps = {
  /** The sound file. */
  src: string;
  /** Loudness along the track, each from 0 to 1. Left out, it is measured from the file. */
  peaks?: number[];
  title: ReactNode;
  subtitle?: ReactNode;
  notes: TimedNote[];
  /** Called with the words and the second when somebody writes. Add the note to `notes`. Without it there is no field. */
  onAdd?: (text: string, at: number) => void;
  /** Where the track stands at first, in seconds. */
  start?: number;
  /** Colour of what has been played. */
  accent?: string;
  placeholder?: string;
  /** On the button beside the field. */
  post?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.tmn{position:relative;width:100%;font-family:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.tmn button{all:unset;box-sizing:border-box;cursor:pointer}
.tmn-h{display:flex;align-items:center;gap:18px}
.tmn .tmn-p{width:64px;height:64px;border-radius:50%;background:var(--tmn-a);display:grid;place-items:center;flex:none;transition:transform .3s cubic-bezier(.3,1.5,.5,1)}
.tmn-p:hover{transform:scale(1.05)}.tmn-p:active{transform:scale(.94)}
.tmn-p svg{width:30px;height:30px;fill:#fff}
.tmn-t{font-size:clamp(24px,3.600vw,34px);line-height:1.1;font-weight:780;letter-spacing:-.045em}
.tmn-u{font-size:16px;margin-top:4px;opacity:.72}
.tmn-w{position:relative;height:176px;margin-top:62px;touch-action:pan-y;cursor:pointer;outline:none;border-radius:8px}
.tmn-w canvas{position:absolute;inset:0;width:100%;height:100%}
.tmn :focus-visible{outline:3px solid var(--tmn-a);outline-offset:3px}
.tmn .tmn-f{position:absolute;top:118px;width:30px;height:30px;margin-left:-15px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:14px;font-weight:700;background:var(--c);background-size:cover;box-shadow:0 0 0 2.5px var(--tmn-g);transition:transform .4s cubic-bezier(.3,1.7,.45,1);z-index:1}
.tmn-f[data-on]{transform:scale(1.3);z-index:3}
.tmn-f[data-new]{animation:tmn-drop .75s cubic-bezier(.5,0,.8,.6) both}
@keyframes tmn-drop{0%{transform:translateY(-190px) scale(1.3);opacity:0;animation-timing-function:cubic-bezier(.5,0,.9,.5)}12%{opacity:1}55%{transform:translateY(0) scale(1.3,1.12);animation-timing-function:cubic-bezier(.1,.6,.4,1)}74%{transform:translateY(-20px) scale(1.25,1.32);animation-timing-function:cubic-bezier(.6,0,.9,.5)}100%{transform:scale(1.3)}}
.tmn-s{position:absolute;bottom:calc(100% + 8px);left:0;display:flex;align-items:center;gap:8px;max-width:min(340px,100%);padding:9px 14px;border-radius:18px;background:var(--tmn-n);color:var(--tmn-g);font-size:16px;line-height:1.3;pointer-events:none;width:max-content}
.tmn-s b{font-weight:700;margin-right:6px}
.tmn-s[data-in]{animation:tmn-say .42s cubic-bezier(.3,1.5,.45,1) both}
@keyframes tmn-say{0%{opacity:0;scale:.5}40%{opacity:1}}
.tmn-l{position:absolute;bottom:0;top:-8px;width:2px;margin-left:-1px;background:var(--tmn-n);pointer-events:none;border-radius:1px}
.tmn-c{display:flex;align-items:center;gap:10px;margin-top:20px}
.tmn-c time{font-size:16px;font-weight:650;font-variant-numeric:tabular-nums;min-width:44px}
.tmn-c input{all:unset;box-sizing:border-box;flex:1;width:0;min-width:0;height:48px;padding:0 20px;border-radius:24px;background:color-mix(in srgb,currentColor 9%,transparent);font-size:16px}
.tmn-c input::placeholder{color:inherit;opacity:.68}
.tmn .tmn-k{height:48px;padding:0 22px;border-radius:24px;background:var(--tmn-n);color:var(--tmn-g);font-size:16px;font-weight:650;transition:opacity .2s}
.tmn-k:disabled{opacity:.35;cursor:default}
@media(prefers-reduced-motion:reduce){.tmn *{transition-duration:.01ms!important;animation-duration:.01ms!important}}
`;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function TimedNotes({ src, peaks, title, subtitle, notes, onAdd, start = 0, accent = "#ff4a1c", placeholder = "Write a note", post = "Post", className, style }: TimedNotesProps) {
  const audio = useRef<HTMLAudioElement>(null), root = useRef<HTMLDivElement>(null), wave = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), needle = useRef<HTMLDivElement>(null), say = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<number[] | null>(null);
  const [length, setLength] = useState(0);
  const [on, setOn] = useState(false);
  const [now, setNow] = useState(start);
  const [over, setOver] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [fresh, setFresh] = useState<string | null>(null);
  const [wide, setWide] = useState(0);
  const known = useRef(new Set(notes.map((n) => n.id)));
  const wrote = useRef(false);
  const splash = useRef<{ at: number; t: number } | null>(null);
  const loud = peaks ?? measured;
  const raf = useRef(0);

  useEffect(() => {
    if (peaks) return;
    let live = true;
    (async () => {
      try {
        const bytes = await (await fetch(src)).arrayBuffer();
        const pcm = (await new OfflineAudioContext(1, 1, 22050).decodeAudioData(bytes)).getChannelData(0);
        const n = 220, step = Math.floor(pcm.length / n);
        const raw = Array.from({ length: n }, (_, i) => { let s = 0; for (let k = 0; k < step; k += 3) { const v = pcm[i * step + k]!; s += v * v; } return Math.sqrt(s / (step / 3)); });
        const top = Math.max(...raw, 0.001);
        if (live) setMeasured(raw.map((v) => (v / top) ** 0.8));
      } catch { if (live) setMeasured(Array.from({ length: 220 }, () => 0.3)); }
    })();
    return () => { live = false; };
  }, [src, peaks]);

  const paint = useCallback(() => {
    const c = cv.current, a = audio.current;
    if (!c || !wide) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = wide, H = 176, T = performance.now();
    if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = H * dpr; }
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const at = a && a.readyState > 0 ? a.currentTime : start, p = length ? (at / length) * W : 0;
    const gap = W < 520 ? 5 : 6, bar = gap - 2.2, n = Math.floor(W / gap), base = 126;
    const ink = getComputedStyle(c).color;
    const sp = splash.current, age = sp ? (T - sp.t) / 1000 - 0.4 : 9;
    for (let i = 0; i < n; i++) {
      const x = i * gap;
      let v = 0.04;
      if (loud) { const l0 = Math.floor((i / n) * loud.length), l1 = Math.max(l0 + 1, Math.floor(((i + 1) / n) * loud.length)); v = Math.max(...loud.slice(l0, l1), 0.04); }
      // Bars jump as the needle goes by, and ripple out from where a new face lands.
      if (a && !a.paused) { const d = p - x; if (d > -gap && d < 70) v *= 1 + 0.22 * Math.exp(-Math.max(0, d) / 16); }
      if (age > 0 && age < 1.1) { const d = Math.abs(x - (sp!.at / length) * W) - age * 420; v *= 1 + 0.7 * Math.exp(-(d * d) / 1400) * (1 - age / 1.1); }
      const h = Math.min(base, v * 104 + 3), k = Math.max(0, Math.min(1, (p - x) / bar));
      const put = (color: string, x0: number, w: number, alpha: number) => { if (w <= 0) return; g.fillStyle = color; g.globalAlpha = alpha; g.fillRect(x0, base - h, w, h); g.globalAlpha = alpha * 0.36; g.fillRect(x0, base + 2, w, h * 0.42); };
      put(ink, x + bar * k, bar * (1 - k), 0.42);
      put(accent, x, bar * k, 1);
    }
    g.globalAlpha = 1;
    if (needle.current) needle.current.style.transform = `translateX(${p}px)`;
    return (!!a && !a.paused) || age < 1.1;
  }, [wide, length, loud, accent, start]);

  const run = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const tick = () => { const a = audio.current; if (a) setNow((n) => (Math.abs(n - a.currentTime) > 0.1 ? a.currentTime : n)); if (paint()) raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
  }, [paint]);
  useEffect(() => { run(); return () => cancelAnimationFrame(raf.current); }, [run, on]);
  useEffect(() => { const ro = new ResizeObserver(() => setWide(wave.current?.clientWidth ?? 0)); ro.observe(wave.current!); return () => ro.disconnect(); }, []);
  useEffect(() => { const a = audio.current; if (a && a.readyState > 0 && !length) { setLength(a.duration); a.currentTime = start; } }, [length, start]);

  // A note that was not here before drops in, when it was written here.
  useEffect(() => {
    for (const n of notes) if (!known.current.has(n.id)) {
      known.current.add(n.id);
      if (wrote.current) { wrote.current = false; setFresh(n.id); splash.current = { at: n.at, t: performance.now() }; run(); }
    }
  }, [notes, run]);

  const seek = (s: number) => { const a = audio.current; if (!a || !length) return; a.currentTime = Math.max(0, Math.min(length - 0.05, s)); setNow(a.currentTime); setFresh(null); run(); };
  const play = () => { const a = audio.current!; if (a.paused) void a.play().catch(() => setOn(false)); else a.pause(); };
  const drag = useRef(false);
  const to = (e: PointerEvent) => { const b = wave.current!.getBoundingClientRect(); seek(((e.clientX - b.left) / b.width) * length); };
  const key = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); play(); }
    const d = ({ ArrowRight: 2, ArrowLeft: -2, PageUp: 10, PageDown: -10 } as Record<string, number>)[e.key];
    if (d) { e.preventDefault(); seek(now + d); }
  };

  // The note under the pointer, else the last one the music has passed.
  const sorted = [...notes].sort((a, b) => a.at - b.at);
  const passed = sorted.filter((n) => n.at <= now + 0.05 && now - n.at < 5).at(-1);
  const current = sorted.find((n) => n.id === over) ?? sorted.find((n) => n.id === fresh) ?? passed;
  useEffect(() => {
    const el = say.current;
    if (!el || !current || !length) return;
    const x = (current.at / length) * wide, w = el.offsetWidth, left = Math.max(0, Math.min(wide - w, x - 28));
    el.style.left = `${left}px`;
    el.style.transformOrigin = `${x - left}px 130%`;
  }, [current, wide, length]);

  const send = () => { const t = text.trim(); if (!t || !onAdd) return; wrote.current = true; onAdd(t, Math.round(now * 10) / 10); setText(""); };

  return (
    <div ref={root} className={`tmn${className ? ` ${className}` : ""}`} style={{ "--tmn-a": accent, "--tmn-g": "#fff", "--tmn-n": "#141414", ...style } as CSSProperties}>
      <style href="aceternal-timednotes" precedence="medium">{CSS}</style>
      <audio ref={audio} src={src} preload="metadata" onLoadedMetadata={(e) => { setLength(e.currentTarget.duration); if (start) e.currentTarget.currentTime = start; }} onPlay={() => { setOn(true); setFresh(null); }} onPause={() => setOn(false)} onEnded={() => setOn(false)} />
      <div className="tmn-h">
        <button type="button" className="tmn-p" aria-label={on ? "Pause" : "Play"} onClick={play}><svg aria-hidden viewBox="0 0 24 24">{on ? <path d="M6.500 4.500h3.600v15H6.500zM13.900 4.500h3.600v15h-3.600z" /> : <path d="M7.500 4.300v15.400c0 .8.9 1.300 1.600.8l11-7.700c.6-.4.6-1.200 0-1.600l-11-7.700c-.7-.5-1.600 0-1.600.8z" />}</svg></button>
        <div style={{ minWidth: 0 }}><div className="tmn-t">{title}</div>{subtitle && <div className="tmn-u">{subtitle}</div>}</div>
      </div>
      <div ref={wave} className="tmn-w" role="slider" tabIndex={0} aria-label="Position in the track" aria-valuemin={0} aria-valuemax={Math.round(length)} aria-valuenow={Math.round(now)} aria-valuetext={`${clock(now)} of ${clock(length)}`} onKeyDown={key}
        onPointerDown={(e) => { if (e.button || (e.target as Element).closest(".tmn-f")) return; drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); to(e); }} onPointerMove={(e) => { if (drag.current) to(e); }} onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}>
        <canvas ref={cv} aria-hidden />
        <div ref={needle} className="tmn-l" />
        {length > 0 && sorted.map((n) => (
          <button key={n.id} type="button" className="tmn-f" data-on={n.id === current?.id || undefined} data-new={n.id === fresh || undefined} aria-label={`${n.name} at ${clock(n.at)}: ${n.text}`} style={{ left: `${(n.at / length) * 100}%`, "--c": n.avatar ? `center/cover url("${n.avatar}")` : (n.color ?? "#555") } as CSSProperties} onPointerEnter={() => setOver(n.id)} onPointerLeave={() => setOver(null)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOver(n.id); }} onBlur={() => setOver(null)} onClick={() => seek(n.at)}>{n.avatar ? null : n.name[0]}</button>
        ))}
        {length > 0 && current && <div key={current.id} ref={say} className="tmn-s" data-in style={{ animationDelay: current.id === fresh ? "400ms" : undefined }}><span><b>{current.name}</b>{current.text}</span></div>}
      </div>
      <form className="tmn-c" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <time>{clock(now)}</time>
        {onAdd && <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={`${placeholder} at ${clock(now)}`} maxLength={90} />}
        {onAdd && <button type="submit" className="tmn-k" disabled={!text.trim()}>{post}</button>}
      </form>
    </div>
  );
}

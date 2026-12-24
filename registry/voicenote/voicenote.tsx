"use client";

/*
  VoiceNote: a recording you can see. The bars are the real loudness of the file; they swell under your finger while
  you look for a moment, and move with the voice while it plays. Self-contained: React only.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type VoiceNoteProps = {
  /** The recording. */
  src: string;
  title?: ReactNode;
  /** Name for screen readers. */
  label?: string;
  /** Loudness from 0 to 1. Without it, the file is read. */
  peaks?: number[];
  speeds?: number[];
  color?: string;
  colorInk?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const FINE = 240;
const CSS = `
.vcn{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;padding:14px 16px 14px 14px;border-radius:26px;font-size:15px;line-height:1.3}
.vcn button{border:0;font:inherit;cursor:pointer;touch-action:manipulation}
.vcn button:focus-visible,.vcn-wave:focus-visible{outline:2.5px solid var(--vcn-ring);outline-offset:3px}
.vcn-play{flex:none;width:58px;height:58px;border-radius:29px;display:grid;place-items:center;transition:transform .2s,border-radius .35s cubic-bezier(.25,1.3,.4,1)}
.vcn-play[data-on=true]{border-radius:19px}
.vcn-play:active{transform:scale(.92)}
.vcn-play path{transition:d .28s cubic-bezier(.3,1,.3,1)}
.vcn-main{flex:1;min-width:0}
.vcn-top{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:28px}
.vcn-top>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:550}
.vcn-wave{position:relative;height:56px;cursor:pointer;touch-action:pan-y;border-radius:8px;user-select:none;-webkit-user-select:none}
.vcn-wave canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.vcn-time{position:absolute;left:0;top:-31px;height:28px;padding:0 10px;margin-left:-28px;min-width:36px;border-radius:10px;display:grid;place-items:center;font-size:14px;font-weight:600;pointer-events:none;transition:opacity .15s,scale .25s cubic-bezier(.25,1.4,.4,1);transform-origin:50% 100%}
.vcn-num{font-variant-numeric:tabular-nums;flex:none}
.vcn-speed{height:44px;margin:-8px -6px -8px 0;padding:0 6px;background:none;color:inherit;border-radius:10px;overflow:hidden}
.vcn-speed span{display:grid;place-items:center;height:28px;min-width:44px;box-sizing:border-box;padding:0 9px;border-radius:9px;font-size:14px;font-weight:600;overflow:hidden}
.vcn-speed b{font-weight:inherit;display:block;animation:vcn-roll .3s cubic-bezier(.25,1.2,.3,1)}
@keyframes vcn-roll{from{transform:translateY(20px)}}
@media(prefers-reduced-motion:reduce){.vcn *{animation:none!important;transition:none!important}}
`;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function VoiceNote({ src, title, label = "Voice note", peaks, speeds = [1, 1.5, 2], color = "#1d3bff", colorInk = "#ffffff", ink = "#111113", paper = "#ffffff", className, style }: VoiceNoteProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const wave = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const loud = useRef<number[] | null>(null);
  const hand = useRef<{ x: number; id: number; play: boolean } | null>(null);
  const hover = useRef<number | null>(null);
  const high = useRef<number[]>([]);
  const raf = useRef(0);
  const born = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [second, setSecond] = useState(0);
  const [long, setLong] = useState(0);
  const [speed, setSpeed] = useState(0);
  const total = useRef(0);

  const draw = useCallback(
    (now: number) => {
      const [c, a] = [canvas.current, audio.current];
      const g = c?.getContext("2d");
      if (!c || !a || !g) return;
      const k = Math.min(3, devicePixelRatio || 1);
      const [w, h] = [c.clientWidth, c.clientHeight];
      if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) [c.width, c.height] = [Math.round(w * k), Math.round(h * k)];
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, w, h);
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const n = Math.max(8, Math.floor((w + 2.5) / 6));
      const step = (w + 2.5) / n;
      const p = loud.current;
      const part = total.current ? a.currentTime / total.current : 0;
      const head = hand.current ? hand.current.x : part * w;
      const on = !a.paused && !hand.current;
      const see = hand.current?.x ?? hover.current;
      let still = true;
      for (let i = 0; i < n; i++) {
        let v = 0;
        if (p) {
          const [from, to] = [Math.floor((i / n) * p.length), Math.max(Math.floor((i / n) * p.length) + 1, Math.floor(((i + 1) / n) * p.length))];
          for (let q = from; q < to; q++) v = Math.max(v, p[q]!);
        }
        const x = i * step;
        const near = (at: number, wide: number) => Math.exp(-(((x + 1.75 - at) / wide) ** 2));
        // The bars come up from left to right when the file has been read.
        const up = calm ? 1 : Math.max(0, Math.min(1, (now - born.current - i * 9) / 260));
        let goal = 4 + v * (h * 0.58) * up;
        if (see !== null) goal += near(see, hand.current ? 24 : 15) * (hand.current ? 17 : 8) * (0.45 + v);
        if (on && !calm) goal += near(head, 15) * v * 15 * (0.75 + 0.25 * Math.sin(now / 55 + i));
        const was = high.current[i] ?? 4;
        const next = calm ? goal : was + (goal - was) * 0.28;
        if (Math.abs(goal - next) > 0.15 || up < 1) still = false;
        high.current[i] = next;
        const y = Math.min(h, next);
        const bar = (style: string, alpha: number) => {
          g.globalAlpha = alpha;
          g.fillStyle = style;
          g.beginPath();
          g.roundRect(x, (h - y) / 2, 3.5, y, 1.75);
          g.fill();
        };
        const full = Math.max(0, Math.min(1, (head - x) / 3.5));
        if (full < 1) bar(ink, 0.24);
        if (full > 0) bar(color, full);
      }
      g.globalAlpha = 1;
      const b = bubble.current;
      if (b) {
        const at = Math.max(28, Math.min(w - 28, see ?? head));
        b.style.translate = `${at}px 0`;
        b.style.opacity = hand.current ? "1" : "0";
        b.style.scale = hand.current ? "1" : ".6";
        if (see !== null) b.textContent = clock((see / w) * total.current);
      }
      if (on || !still || hand.current) raf.current = requestAnimationFrame(draw);
      else raf.current = 0;
    },
    [color, ink],
  );
  const wake = useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(draw);
  }, [draw]);

  useEffect(() => {
    let off = false;
    const set = (p: number[]) => {
      const top = Math.max(...p, 0.001);
      loud.current = p.map((v) => (v / top) ** 0.8);
      born.current = performance.now();
      wake();
    };
    if (peaks) set(peaks);
    else
      (async () => {
        try {
          const file = await (await fetch(src)).arrayBuffer();
          const data = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(file);
          if (off) return;
          const s = data.getChannelData(0);
          const size = s.length / FINE;
          if (!total.current) {
            total.current = data.duration;
            setLong(data.duration);
          }
          set(
            Array.from({ length: FINE }, (_, i) => {
              let sum = 0;
              const [a, b] = [Math.floor(i * size), Math.floor((i + 1) * size)];
              const jump = Math.max(1, Math.floor((b - a) / 400));
              let n = 0;
              for (let q = a; q < b; q += jump, n++) sum += s[q]! ** 2;
              return Math.sqrt(sum / Math.max(1, n));
            }),
          );
        } catch {
          // It cannot be read from here, but it can still be played.
          if (!off) set(Array.from({ length: FINE }, () => 0.35));
        }
      })();
    const ro = new ResizeObserver(wake);
    if (wave.current) ro.observe(wave.current);
    return () => {
      off = true;
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [src, peaks, wake]);

  const know = () => {
    const d = audio.current?.duration ?? 0;
    if (!Number.isFinite(d) || !d) return;
    total.current = d;
    setLong(d);
    wake();
  };
  useEffect(know, [wake]);

  const seek = (t: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min(total.current || 0, t));
    setSecond(a.currentTime);
    wake();
  };
  const start = () => {
    const a = audio.current;
    if (!a) return;
    // One voice at a time.
    document.querySelectorAll<HTMLAudioElement>("audio[data-voicenote]").forEach((o) => o !== a && o.pause());
    a.playbackRate = speeds[speed] ?? 1;
    a.play().catch(() => {});
  };
  const toggle = () => {
    if (playing) audio.current?.pause();
    else start();
  };
  const spot = (e: React.PointerEvent) => {
    const r = wave.current!.getBoundingClientRect();
    return Math.max(0, Math.min(r.width, e.clientX - r.left));
  };
  const release = (e: React.PointerEvent, use: boolean) => {
    const m = hand.current;
    if (!m || m.id !== e.pointerId) return;
    hand.current = null;
    if (use) {
      seek((m.x / wave.current!.clientWidth) * total.current);
      start();
    } else if (m.play) start();
    wake();
  };
  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  return (
    <div className={`vcn ${className ?? ""}`} role="group" aria-label={label} style={{ background: paper, color: ink, "--vcn-ring": color, ...style } as CSSProperties}>
      <button type="button" className="vcn-play" data-on={playing} aria-label={playing ? "Pause" : "Play"} onClick={toggle} style={{ background: color, color: colorInk }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path style={{ d: playing ? 'path("M6 5L10 5L10 19L6 19Z M14 5L18 5L18 19L14 19Z")' : 'path("M8 5L13.5 8.5L13.5 15.5L8 19Z M13.5 8.5L19 12L19 12L13.5 15.5Z")' } as CSSProperties} d={playing ? "M6 5L10 5L10 19L6 19Z M14 5L18 5L18 19L14 19Z" : "M8 5L13.5 8.5L13.5 15.5L8 19Z M13.5 8.5L19 12L19 12L13.5 15.5Z"} />
        </svg>
      </button>
      <div className="vcn-main">
        <div className="vcn-top">
          <span>{title}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span className="vcn-num" style={{ color: soft(70) }}>{second || playing ? `${clock(second)} / ` : ""}{clock(long)}</span>
            {speeds.length > 1 ? (
              <button
                type="button"
                className="vcn-speed"
                aria-label={`Speed: ${speeds[speed]}`}
                onClick={() => {
                  const n = (speed + 1) % speeds.length;
                  setSpeed(n);
                  if (audio.current) audio.current.playbackRate = speeds[n]!;
                }}
              >
                <span style={{ background: soft(8) }}><b key={speed}>{speeds[speed]}×</b></span>
              </button>
            ) : null}
          </span>
        </div>
        <div
          ref={wave}
          className="vcn-wave"
          role="slider"
          tabIndex={0}
          aria-label="Position"
          aria-valuemin={0}
          aria-valuemax={Math.round(long)}
          aria-valuenow={Math.round(second)}
          aria-valuetext={`${clock(second)} of ${clock(long)}`}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            hand.current = { x: spot(e), id: e.pointerId, play: !audio.current?.paused };
            audio.current?.pause();
            wake();
          }}
          onPointerMove={(e) => {
            const x = spot(e);
            if (hand.current?.id === e.pointerId) hand.current.x = x;
            if (e.pointerType === "mouse") hover.current = x;
            wake();
          }}
          onPointerUp={(e) => release(e, true)}
          onPointerCancel={(e) => release(e, false)}
          onPointerLeave={() => {
            hover.current = null;
            wake();
          }}
          onKeyDown={(e) => {
            const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -1e9, End: 1e9 }[e.key];
            if (by) seek((audio.current?.currentTime ?? 0) + by);
            else if (e.key === " " || e.key === "Enter") toggle();
            else return;
            e.preventDefault();
          }}
        >
          <canvas ref={canvas} aria-hidden />
          <div ref={bubble} aria-hidden className="vcn-time" style={{ background: ink, color: paper, opacity: 0 }} />
        </div>
      </div>
      <audio
        ref={audio}
        src={src}
        data-voicenote=""
        preload="metadata"
        onLoadedMetadata={know}
        onDurationChange={know}
        onPlay={() => (setPlaying(true), wake())}
        onPause={() => (setPlaying(false), wake())}
        onTimeUpdate={(e) => setSecond(e.currentTarget.currentTime)}
        onEnded={() => seek(0)}
      />
      <style href="aceternal-voicenote" precedence="default">{CSS}</style>
    </div>
  );
}

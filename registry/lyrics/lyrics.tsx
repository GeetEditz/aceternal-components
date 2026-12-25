"use client";

/*
  Lyrics: words that follow a recording. The line being sung fills word by word, and the lines move up one after
  another, each on its own spring. Press a line to go there; scroll to read ahead. Self-contained: React only.
  The idea comes from the lyrics view in Apple Music. This is an independent version of it.
*/

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type LyricLine = {
  /** Second at which it starts. */
  at: number;
  /** Second at which it is sung to the end. The start of the next line if you leave it out. */
  end?: number;
  /** An empty text is a pause: three dots that count down. */
  text: string;
  /** Second at which each word starts. Spread over the line by length if you leave it out. */
  words?: number[];
  /** The other voice sits on the other side. */
  side?: "start" | "end";
};

export type LyricsProps = {
  lines: LyricLine[];
  /** The recording. Without one it runs on its own clock. */
  src?: string;
  /** Length in seconds, for when there is no recording. */
  duration?: number;
  onTime?: (seconds: number) => void;
  height?: string;
  /** Size of the words. */
  size?: string;
  /** Lines further away are a little out of focus. */
  blur?: boolean;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.lyr{position:relative;color:var(--lyr-i);background:var(--lyr-p);height:var(--lyr-h);overflow:hidden}
.lyr-view{height:100%;overflow-y:auto;scrollbar-width:none;outline:none;position:relative;-webkit-mask:linear-gradient(transparent 0,#000 13%,#000 72%,transparent 90%);mask:linear-gradient(transparent 0,#000 13%,#000 72%,transparent 90%)}
.lyr-view::-webkit-scrollbar{display:none}
.lyr ol{list-style:none;margin:0;padding:calc(var(--lyr-h)*.24) clamp(20px,5vw,64px) calc(var(--lyr-h)*.62);display:flex;flex-direction:column}
.lyr li{max-width:86%;margin:0;will-change:transform}
.lyr li[data-side=end]{align-self:flex-end;text-align:end}
.lyr-line{all:unset;box-sizing:border-box;display:block;cursor:pointer;padding:.24em .3em;margin:0 -.3em;border-radius:.3em;font-size:var(--lyr-s);line-height:1.16;font-weight:700;letter-spacing:-.03em;transform-origin:0 50%;transform:scale(.955);color:color-mix(in srgb,var(--lyr-i) 42%,transparent);transition:transform .6s cubic-bezier(.2,.9,.25,1),opacity .5s,filter .4s,background-color .2s;-webkit-tap-highlight-color:transparent}
[data-side=end]>.lyr-line{transform-origin:100% 50%}
.lyr-line[data-past]{color:var(--lyr-i);opacity:.42}
.lyr-line[data-on]{transform:none;opacity:1;filter:none!important}
.lyr[data-free] .lyr-line{filter:none!important}
.lyr[data-free] .lyr-line:not([data-on]):not([data-past]){color:color-mix(in srgb,var(--lyr-i) 66%,transparent)}
.lyr[data-free] .lyr-line[data-past]{opacity:.66}
@media(hover:hover){.lyr-line:hover{background:color-mix(in srgb,var(--lyr-i) 12%,transparent)}}
.lyr-line:focus-visible{outline:3px solid var(--lyr-i);filter:none!important}
.lyr-w{display:inline-block;white-space:pre;transition:transform .5s cubic-bezier(.2,.9,.25,1)}
[data-on] .lyr-w{color:transparent;-webkit-background-clip:text;background-clip:text;background-image:linear-gradient(90deg,var(--lyr-i) 0 33.300%,color-mix(in srgb,var(--lyr-i) 42%,transparent) 44%);background-size:300% 100%;background-position:var(--lyr-f,100%) 0;padding:.12em 0;margin:-.12em 0}
.lyr-w[data-now]{transform:translateY(-.045em)}
.lyr-rest{display:inline-flex;gap:.24em;height:1.160em;align-items:center}
.lyr-rest i{width:.26em;height:.26em;border-radius:50%;background:currentColor;opacity:.34}
[data-on] .lyr-rest{color:var(--lyr-i);animation:lyr-breathe 2.4s ease-in-out infinite;transform-origin:0 50%}
.lyr-bar{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:16px;padding:0 clamp(20px,5vw,64px) 24px;font-size:15px;font-variant-numeric:tabular-nums;pointer-events:none}
.lyr-play{all:unset;box-sizing:border-box;pointer-events:auto;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:var(--lyr-i);color:var(--lyr-p);cursor:pointer;transition:scale .3s cubic-bezier(.3,1.3,.5,1);-webkit-tap-highlight-color:transparent}
.lyr-play:active{scale:.92}
.lyr-play:focus-visible{outline:3px solid var(--lyr-i);outline-offset:3px}
.lyr-track{flex:1;height:4px;border-radius:2px;overflow:hidden;background:color-mix(in srgb,var(--lyr-i) 26%,transparent)}
.lyr-track i{display:block;height:100%;background:var(--lyr-i);border-radius:2px;transform-origin:0 0;transform:scaleX(0)}
@keyframes lyr-breathe{50%{transform:scale(1.14)}}
@media(prefers-reduced-motion:reduce){.lyr *{transition-duration:.01s!important;animation:none!important}.lyr-line{filter:none!important}}
`;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Lyrics({ lines, src, duration, onTime, height = "min(640px, 82svh)", size = "clamp(28px, 4.6vw, 52px)", blur = true, label = "Lyrics", ink = "#ffffff", paper = "#1f3bff", className, style }: LyricsProps) {
  const root = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const bar = useRef<HTMLElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [on, setOn] = useState(-1);
  const [free, setFree] = useState(false);
  const now = useRef(0);
  const freeUntil = useRef(0);

  const total = duration ?? lines[lines.length - 1]!.end ?? lines[lines.length - 1]!.at + 4;
  /** Every word with its start and end. */
  const sung = useMemo(
    () =>
      lines.map((l, i) => {
        const end = l.end ?? lines[i + 1]?.at ?? l.at + 4;
        const words = l.text.split(/(?<=\s)/).filter(Boolean);
        const long = words.map((w) => w.trim().length + 1.5);
        const sum = long.reduce((a, b) => a + b, 0) || 1;
        let run = l.at;
        const starts = l.words ?? long.map((n) => (run += ((end - l.at) * n) / sum) - ((end - l.at) * n) / sum);
        return { end, words: words.map((text, k) => ({ text, from: starts[k] ?? end, to: starts[k + 1] ?? end })) };
      }),
    [lines],
  );

  /* The lines catch up with the scroll position one after another. */
  const motion = useRef({ y: [] as number[], v: [] as number[], wait: [] as number[], frame: 0, last: 0 });
  const settle = useCallback(() => {
    const m = motion.current;
    if (m.frame) return;
    m.last = 0;
    const rows = view.current!.querySelectorAll<HTMLElement>("li");
    const tick = (t: number) => {
      let dt = m.last ? Math.min(0.05, (t - m.last) / 1000) : 1 / 60;
      m.last = t;
      let moving = false;
      const steps = Math.ceil(dt / 0.008);
      dt /= steps;
      rows.forEach((row, i) => {
        if (!m.y[i] && !m.v[i]) return;
        for (let k = 0; k < steps; k++) {
          if ((m.wait[i] = (m.wait[i] ?? 0) - dt) > 0) continue;
          m.v[i] = m.v[i]! + (-110 * m.y[i]! - 19 * m.v[i]!) * dt;
          m.y[i] = m.y[i]! + m.v[i]! * dt;
        }
        if (Math.abs(m.y[i]!) < 0.15 && Math.abs(m.v[i]!) < 2) m.y[i] = m.v[i] = 0;
        else moving = true;
        row.style.transform = m.y[i] ? `translate3d(0,${m.y[i]!.toFixed(2)}px,0)` : "";
      });
      m.frame = moving ? requestAnimationFrame(tick) : 0;
    };
    m.frame = requestAnimationFrame(tick);
  }, []);
  const follow = useCallback(
    (i: number) => {
      const el = view.current!;
      const rows = el.querySelectorAll<HTMLElement>("li");
      const row = rows[Math.max(0, i)]!;
      const goal = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, row.offsetTop - el.clientHeight * 0.24));
      const by = goal - el.scrollTop;
      if (Math.abs(by) < 1) return;
      el.scrollTo({ top: goal, behavior: "instant" });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const m = motion.current;
      // What the scroll really did, so that a rounded position never shows.
      const real = goal === el.scrollTop ? by : by - (goal - el.scrollTop);
      rows.forEach((r, k) => {
        m.y[k] = (m.y[k] ?? 0) + real;
        m.v[k] = m.v[k] ?? 0;
        m.wait[k] = Math.max(0, Math.min(9, by > 0 ? k - i + 1 : i - k + 1)) * 0.034;
        r.style.transform = `translate3d(0,${m.y[k]!.toFixed(2)}px,0)`;
      });
      settle();
    },
    [settle],
  );

  const paint = useCallback(
    (t: number) => {
      let i = -1;
      while (i + 1 < lines.length && lines[i + 1]!.at <= t + 0.02) i++;
      setOn(i);
      bar.current!.style.transform = `scaleX(${Math.min(1, t / total)})`;
      count.current!.textContent = clock(t);
      const row = i < 0 ? undefined : view.current!.querySelectorAll("li")[i];
      if (!row) return;
      const s = sung[i]!;
      row.querySelectorAll<HTMLElement>(".lyr-w").forEach((w, k) => {
        const { from, to } = s.words[k]!;
        const p = Math.min(1, Math.max(0, (t - from) / Math.max(0.05, to - from)));
        w.style.setProperty("--lyr-f", `${(100 - p * 100).toFixed(1)}%`);
        w.toggleAttribute("data-now", t >= from && t < to + 0.12);
      });
      row.querySelectorAll<HTMLElement>(".lyr-rest i").forEach((d, k) => {
        const p = ((t - lines[i]!.at) / (s.end - lines[i]!.at)) * 3 - k;
        d.style.opacity = String(0.34 + 0.66 * Math.min(1, Math.max(0, p)));
      });
    },
    [lines, sung, total],
  );

  useEffect(() => {
    if (freeUntil.current < performance.now()) follow(on);
  }, [on, follow]);
  useEffect(() => paint(now.current), [on, paint]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = 0;
    const tick = (t: number) => {
      const el = src ? audio.current : null;
      now.current = el ? el.currentTime : Math.min(total, now.current + (last ? (t - last) / 1000 : 0));
      last = t;
      paint(now.current);
      onTime?.(now.current);
      if (now.current >= total || el?.ended) {
        setPlaying(false);
        el?.pause();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, src, total, paint, onTime]);

  // A recording that arrives while the words already run joins in where they are.
  const running = useRef(playing);
  running.current = playing;
  useEffect(() => {
    const el = audio.current;
    if (!src || !el || !now.current) return;
    el.currentTime = now.current;
    if (running.current) el.play().catch(() => setPlaying(false));
  }, [src]);

  // Reading ahead: the words are left alone until three seconds after the last touch.
  const timer = useRef(0);
  const read = () => {
    freeUntil.current = performance.now() + 3000;
    setFree(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => back(), 3000);
  };
  const latest = useRef(on);
  latest.current = on;
  const back = () => {
    freeUntil.current = 0;
    setFree(false);
    follow(latest.current);
  };
  useEffect(() => {
    const m = motion.current;
    return () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, []);

  const play = (yes: boolean) => {
    if (yes && now.current >= total - 0.05) seek(0);
    const el = src ? audio.current : null;
    if (yes) el?.play().catch(() => setPlaying(false));
    else el?.pause();
    setPlaying(yes);
  };
  const seek = (t: number) => {
    now.current = t;
    if (src && audio.current) audio.current.currentTime = t;
    paint(t);
    onTime?.(t);
  };

  return (
    <section ref={root} aria-label={label} className={`lyr ${className ?? ""}`} data-free={free ? "" : undefined} style={{ "--lyr-i": ink, "--lyr-p": paper, "--lyr-h": height, "--lyr-s": size, ...style } as CSSProperties}>
      <style href="aceternal-lyrics" precedence="default">
        {CSS}
      </style>
      {src && <audio ref={audio} src={src} preload="auto" onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />}
      <div ref={view} className="lyr-view" onWheel={read} onTouchMove={read}>
        <ol>
          {lines.map((l, i) => {
            const far = Math.abs(i - Math.max(0, on));
            return (
              <li key={i} data-side={l.side}>
                <button
                  type="button"
                  className="lyr-line"
                  data-on={i === on ? "" : undefined}
                  data-past={i < on ? "" : undefined}
                  aria-current={i === on ? "true" : undefined}
                  aria-label={l.text || "Pause in the song"}
                  style={blur && far > 1 ? { filter: `blur(${Math.min(2.4, (far - 1) * 0.7)}px)` } : undefined}
                  onClick={() => {
                    clearTimeout(timer.current);
                    freeUntil.current = 0;
                    setFree(false);
                    seek(l.at);
                    follow(i);
                    if (!playing) play(true);
                  }}
                >
                  {l.text ? (
                    sung[i]!.words.map((w, k) => (
                      <span key={k} className="lyr-w">
                        {w.text}
                      </span>
                    ))
                  ) : (
                    <span className="lyr-rest">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="lyr-bar">
        <button type="button" className="lyr-play" aria-label={playing ? "Pause" : "Play"} onClick={() => play(!playing)}>
          <svg width="22" height="22" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d={playing ? "M5 3.500h3.500v13H5zM11.500 3.500H15v13h-3.500z" : "M6 3.200v13.600L17 10z"} />
          </svg>
        </button>
        <span ref={count}>0:00</span>
        <span className="lyr-track" aria-hidden="true">
          <i ref={bar} />
        </span>
        <span>{clock(total)}</span>
      </div>
    </section>
  );
}

"use client";

/**
 * BeatGrid: a drum machine you can hear. Press or run over the boxes, start it, and change the beat while it plays.
 *
 * The idea comes from the beat sequencer in GarageBand. This is an independent version of it.
 */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

export type BeatSound = "kick" | "snare" | "hat" | "clap" | "tom" | "bell";
export type BeatTrack = { id: string; name: string; sound: BeatSound; color: string };

export type BeatGridProps = {
  tracks?: BeatTrack[];
  /** One row for each track, with true where it sounds. All rows have the same length. */
  value: boolean[][];
  onChange: (v: boolean[][]) => void;
  /** Beats in a minute. */
  bpm: number;
  onBpm: (bpm: number) => void;
  /** Named beats to start from. */
  presets?: { name: string; bpm: number; value: boolean[][] }[];
  /** From 0 to 1. */
  volume?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.btg{box-sizing:border-box;width:100%;color:var(--btg-i);background:var(--btg-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.btg *{box-sizing:border-box}
.btg p,.btg ul,.btg ol{margin:0;padding:0;list-style:none}
:where(.btg) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.btg :focus-visible{outline:3px solid var(--btg-i);outline-offset:2px}
.btg-top{display:flex;align-items:center;gap:14px;margin-bottom:18px}
.btg-play{flex:none;width:60px;height:60px;border:0;border-radius:50%;background:var(--btg-i);color:var(--btg-p)!important;display:grid;place-items:center;cursor:pointer;transition:transform .2s cubic-bezier(.3,1.6,.4,1)}.btg-play:active{transform:scale(.92)}
.btg-bpm{display:flex;align-items:center;border-radius:22px;background:color-mix(in srgb,var(--btg-i) 7%,var(--btg-p))}.btg-bpm button{width:44px;height:44px;border:0;background:none;cursor:pointer;display:grid;place-items:center;border-radius:22px}.btg-bpm b{min-width:2.200em;text-align:center;font-size:20px;letter-spacing:-.03em;font-weight:650;font-variant-numeric:tabular-nums}
.btg-clear{margin-left:auto;height:44px;padding:0 16px;border:0;border-radius:22px;background:none;font-weight:600!important;cursor:pointer}.btg-clear:hover{background:color-mix(in srgb,var(--btg-i) 7%,var(--btg-p))}
.btg-g{display:grid;gap:6px;user-select:none;-webkit-user-select:none}.btg-r{display:grid;align-items:center}
.btg-n{height:46px;border:0;background:none;padding:0;text-align:left;font-weight:600!important;cursor:pointer;display:flex;align-items:center;gap:9px;overflow:hidden}.btg-n i{flex:none;width:13px;height:13px;border-radius:50%;background:var(--c)}.btg-n:active i{transform:scale(1.5)}
.btg-c{height:46px;border:0;padding:0 2.500px;background:none;cursor:pointer;touch-action:pan-y}.btg-c i{display:block;height:100%;border-radius:9px;background:color-mix(in srgb,var(--btg-i) 9%,var(--btg-p));transition:background-color .12s,transform .3s cubic-bezier(.3,1.8,.4,1)}.btg-c[data-b] i{background:color-mix(in srgb,var(--btg-i) 15%,var(--btg-p))}.btg-c[data-now] i{background:color-mix(in srgb,var(--btg-i) 30%,var(--btg-p))}
.btg-c[aria-pressed="true"] i{background:var(--c)}.btg-c[aria-pressed="true"][data-now] i{transform:scale(1.14,1.1);background:color-mix(in srgb,var(--c) 72%,#fff);transition-duration:.05s}
.btg-foot{display:flex;gap:8px;margin-top:18px;overflow-x:auto;scrollbar-width:none;padding:3px;margin-inline:-3px}.btg-foot::-webkit-scrollbar{display:none}.btg-foot button{flex:none;height:44px;padding:0 17px;border:0;border-radius:22px;background:color-mix(in srgb,var(--btg-i) 7%,var(--btg-p));font-weight:600!important;cursor:pointer}.btg-foot button[aria-pressed="true"]{background:var(--btg-i);color:var(--btg-p)!important}
.btg-pg{display:flex;gap:6px;margin:14px 0 0 78px}.btg-pg button{flex:1;height:44px;border:0;background:none;cursor:pointer;padding:0}.btg-pg button i{display:block;height:7px;border-radius:4px;background:color-mix(in srgb,var(--btg-i) 17%,var(--btg-p))}.btg-pg button[aria-pressed="true"] i{background:var(--btg-i)}
@media (prefers-reduced-motion:reduce){.btg,.btg *{transition:none!important;animation:none!important}}
`;

/** How large the thing is now, in pixels. */
function useSize(ref: RefObject<HTMLElement | null>, first: [number, number]) {
  const [s, set] = useState(first);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set([Math.round(e!.contentRect.width), Math.round(e!.contentRect.height)]));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, [ref]);
  return s;
}

const KIT: BeatTrack[] = [{ id: "k", name: "Kick", sound: "kick", color: "#e5273a" }, { id: "s", name: "Snare", sound: "snare", color: "#ff7a00" }, { id: "c", name: "Clap", sound: "clap", color: "#b91fc4" }, { id: "h", name: "Hat", sound: "hat", color: "#1f6bff" }, { id: "t", name: "Tom", sound: "tom", color: "#0b8f4d" }, { id: "b", name: "Bell", sound: "bell", color: "#6a3bff" }];

type Rig = { ctx: AudioContext; out: GainNode; noise: AudioBuffer };
/** Every sound is made on the spot, from tones and noise. */
const hit = ({ ctx, out, noise }: Rig, sound: BeatSound, t: number) => {
  const env = (peak: number, end: number, to: AudioNode = out) => { const g = ctx.createGain(); g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + end); g.connect(to); return g; };
  const tone = (type: OscillatorType, from: number, to: number, end: number, peak: number) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + end * 0.5); o.connect(env(peak, end)); o.start(t); o.stop(t + end + 0.02); };
  const hiss = (type: BiquadFilterType, f: number, end: number, peak: number, late = 0) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.setValueAtTime(peak, t + late); g.gain.exponentialRampToValueAtTime(0.0001, t + late + end); s.connect(b).connect(g).connect(out); s.start(t + late); s.stop(t + late + end + 0.02); };
  if (sound === "kick") tone("sine", 165, 44, 0.42, 1);
  else if (sound === "snare") { tone("triangle", 230, 150, 0.14, 0.5); hiss("highpass", 1500, 0.19, 0.55); }
  else if (sound === "hat") hiss("highpass", 7600, 0.055, 0.42);
  else if (sound === "clap") { hiss("bandpass", 1700, 0.02, 0.9); hiss("bandpass", 1700, 0.02, 0.9, 0.012); hiss("bandpass", 1700, 0.17, 1, 0.026); }
  else if (sound === "tom") tone("sine", 240, 105, 0.32, 0.75);
  else { tone("triangle", 845, 840, 0.3, 0.26); tone("triangle", 1265, 1260, 0.22, 0.2); }
};

export function BeatGrid({ tracks = KIT, value, onChange, bpm, onBpm, presets, volume = 0.7, ink = "#111113", paper = "#ffffff", className, style }: BeatGridProps) {
  const root = useRef<HTMLDivElement>(null);
  const [w] = useSize(root, [760, 0]);
  const [on, setOn] = useState(false);
  const [now, setNow] = useState(-1);
  const [page, setPage] = useState(0);
  const rig = useRef<Rig | null>(null);
  const live = useRef({ value, bpm, tracks });
  const brush = useRef<{ to: boolean; now: boolean[][] } | null>(null);
  const steps = value[0]?.length ?? 16, small = w < 560, per = small ? Math.min(8, steps) : steps, pages = Math.ceil(steps / per), first = Math.min(page, pages - 1) * per;
  useEffect(() => { live.current = { value, bpm, tracks }; });
  useEffect(() => { if (rig.current) rig.current.out.gain.value = volume; }, [volume]);
  useEffect(() => () => { rig.current?.ctx.close(); rig.current = null; }, []);
  const wake = () => {
    if (!rig.current) {
      const ctx = new AudioContext(), out = ctx.createGain(), soft = ctx.createDynamicsCompressor(), noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate), d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      out.gain.value = volume;
      out.connect(soft).connect(ctx.destination);
      rig.current = { ctx, out, noise };
    }
    if (rig.current.ctx.state === "suspended") rig.current.ctx.resume();
    return rig.current;
  };
  useEffect(() => {
    const r = rig.current;
    if (!on || !r) return;
    // Sounds are booked a little ahead on the clock of the sound card, so the beat never stumbles.
    let step = 0, next = r.ctx.currentTime + 0.06, raf = 0;
    const booked: { step: number; t: number }[] = [];
    const book = () => {
      if (next < r.ctx.currentTime) next = r.ctx.currentTime + 0.05;
      while (next < r.ctx.currentTime + 0.14) {
        const l = live.current, n = l.value[0]?.length || 16;
        step %= n;
        l.tracks.forEach((t, i) => { if (l.value[i]?.[step]) hit(r, t.sound, next); });
        booked.push({ step, t: next });
        next += 60 / l.bpm / 4;
        step++;
      }
    };
    const look = () => { let s = -1; while (booked[0] && booked[0].t <= r.ctx.currentTime) s = booked.shift()!.step; if (s >= 0) setNow(s); raf = requestAnimationFrame(look); };
    book();
    const timer = setInterval(book, 30);
    raf = requestAnimationFrame(look);
    return () => { clearInterval(timer); cancelAnimationFrame(raf); setNow(-1); };
  }, [on]);
  const put = (r: number, c: number, to: boolean, from: boolean[][]) => { const n = from.map((row, i) => (i === r ? row.map((v, j) => (j === c ? to : v)) : row)); onChange(n); if (to && !on) { const g = wake(); hit(g, tracks[r]!.sound, g.ctx.currentTime + 0.01); } return n; };
  const under = (e: PointerEvent) => { const d = (document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-at]") as HTMLElement | null)?.dataset.at?.split("-").map(Number); return d && root.current!.contains(document.elementFromPoint(e.clientX, e.clientY)) ? (d as [number, number]) : null; };
  const down = (e: PointerEvent) => { const c = under(e); if (e.button || !c || e.pointerType !== "mouse") return; const to = !value[c[0]]![c[1]]; brush.current = { to, now: put(c[0], c[1], to, value) }; };
  const move = (e: PointerEvent) => { const b = brush.current, c = b && under(e); if (!b || !c || b.now[c[0]]![c[1]] === b.to) return; b.now = put(c[0], c[1], b.to, b.now); };
  const keys = (e: KeyboardEvent) => { const at = (e.target as HTMLElement).dataset.at?.split("-").map(Number), d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (!at || !d) return; e.preventDefault(); root.current!.querySelector<HTMLElement>(`[data-at="${at[0]! + d[0]!}-${at[1]! + d[1]!}"]`)?.focus(); };
  const cols = `${small ? 78 : 96}px repeat(${per},minmax(0,1fr))`;
  const same = (a: boolean[][]) => a.length === value.length && a.every((r, i) => r.every((v, j) => v === value[i]![j]));
  return (
    <div ref={root} className={`btg${className ? ` ${className}` : ""}`} style={{ "--btg-i": ink, "--btg-p": paper, ...style } as CSSProperties}>
      <style href="aceternal-beatgrid" precedence="default">{CSS}</style>
      <div className="btg-top">
        <button type="button" className="btg-play" aria-label={on ? "Stop" : "Play"} onClick={() => { wake(); setOn(!on); }}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>{on ? <rect x="5" y="5" width="14" height="14" rx="2.500" /> : <path d="M7 4.200c0-1 1-1.600 1.900-1.100l12 7.800c.8.500.8 1.700 0 2.200l-12 7.800c-.9.500-1.900-.1-1.900-1.100z" />}</svg></button>
        <div className="btg-bpm" role="group" aria-label="Speed"><button type="button" aria-label="Slower" onClick={() => onBpm(Math.max(40, bpm - 4))}><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" aria-hidden><path d="M4 12h16" /></svg></button><b role="status" aria-label={`${bpm} beats a minute`}>{bpm}</b><button type="button" aria-label="Faster" onClick={() => onBpm(Math.min(220, bpm + 4))}><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" aria-hidden><path d="M4 12h16M12 4v16" /></svg></button></div>
        <button type="button" className="btg-clear" onClick={() => onChange(value.map((r) => r.map(() => false)))}>Clear</button>
      </div>
      <div className="btg-g" onPointerDown={down} onPointerMove={move} onPointerUp={() => { brush.current = null; }} onPointerLeave={() => { brush.current = null; }} onKeyDown={keys}>
        {tracks.map((t, r) => (
          <div key={t.id} className="btg-r" role="group" aria-label={t.name} style={{ gridTemplateColumns: cols, "--c": t.color } as CSSProperties}>
            <button type="button" className="btg-n" aria-label={`Hear ${t.name}`} onClick={() => { const g = wake(); hit(g, t.sound, g.ctx.currentTime + 0.01); }}><i />{t.name}</button>
            {Array.from({ length: per }, (_, k) => { const c = first + k; return <button key={c} type="button" className="btg-c" data-at={`${r}-${c}`} data-b={Math.floor(c / 4) % 2 ? undefined : ""} data-now={now === c ? "" : undefined} aria-label={`${t.name}, step ${c + 1}`} aria-pressed={!!value[r]?.[c]} onClick={(e) => { const p = (e.nativeEvent as unknown as globalThis.PointerEvent).pointerType; if (p !== "mouse") put(r, c, !value[r]![c], value); }}><i /></button>; })}
          </div>
        ))}
      </div>
      {pages > 1 ? <div className="btg-pg">{Array.from({ length: pages }, (_, i) => <button key={i} type="button" aria-label={`Steps ${i * per + 1} to ${Math.min(steps, (i + 1) * per)}`} aria-pressed={i * per === first} onClick={() => setPage(i)}><i /></button>)}</div> : null}
      {presets ? <div className="btg-foot" role="group" aria-label="Beats">{presets.map((p) => <button key={p.name} type="button" aria-pressed={same(p.value)} onClick={() => { onChange(p.value); onBpm(p.bpm); }}>{p.name}</button>)}</div> : null}
    </div>
  );
}

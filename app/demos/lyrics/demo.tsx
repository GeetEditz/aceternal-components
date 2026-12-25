"use client";

import { useEffect, useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Lyrics, type LyricLine, type LyricsProps } from "@/registry/lyrics/lyrics";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* ---------- Lyrics: a small song of our own, played by the browser ---------- */
const G = 0.375;
const sing = (at: number, text: string, side?: "end", end = at + 2.9): LyricLine => ({ at, text, side, end, words: text.split(" ").map((_, i) => at + i * G) });
const SONG: LyricLine[] = [
  { at: 0, end: 2.9, text: "" },
  sing(3, "The last train hums beneath the town"),
  sing(6, "and every window is a film"),
  sing(9, "You said you'd wait beside the clock", "end"),
  sing(12, "I said I'd run the whole way down"),
  { at: 15, end: 17.9, text: "" },
  sing(18, "Oh, leave a little light on"),
  sing(21, "I'm only seven stops from you"),
  sing(24, "Leave a little light on", "end"),
  sing(27, "and I will bring the morning through"),
  sing(30, "Oh, leave a little light on"),
  sing(33, "I'm only seven stops from you", undefined, 38),
];
const TUNE = ["", "66 69 71 69 66 64 62", "62 64 66 69 66 64", "71 71 73 74 73 71 69", "69 69 71 69 66 64 66 62", "", "74 73 71 69 71 69", "66 66 69 71 69 66", "74 74 73 71 69", "69 66 64 66 69 71 74", "74 73 71 69 71 69", "66 66 69 71 69 74"];
async function record() {
  const rate = 24000;
  const c = new OfflineAudioContext(1, rate * 40, rate);
  const out = c.createDynamicsCompressor();
  out.connect(c.destination);
  const note = (midi: number, at: number, long: number, loud: number, soft: boolean) => {
    const f = 440 * 2 ** ((midi - 69) / 12);
    const o = c.createOscillator(), m = c.createOscillator(), d = c.createGain(), g = c.createGain();
    o.frequency.value = f;
    m.frequency.value = soft ? f : f * 2;
    d.gain.setValueAtTime(f * (soft ? 0.9 : 0.7), at);
    d.gain.exponentialRampToValueAtTime(f * 0.05, at + long * 0.6);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(loud, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    m.connect(d).connect(o.frequency);
    o.connect(g).connect(out);
    o.start(at); m.start(at); o.stop(at + long); m.stop(at + long);
  };
  const CH = [[50, 57, 61, 64, 66], [47, 57, 61, 62, 66], [43, 59, 62, 66, 69], [45, 59, 62, 64, 69]];
  for (let b = 0; b < 12; b++) {
    const ch = CH[b % 4]!;
    note(ch[0]! - 12, b * 3, 2.9, 0.24, true);
    ch.slice(1).forEach((n, i) => { note(n, b * 3 + i * 0.018, 3, 0.075, true); note(n, b * 3 + 1.875 + i * 0.012, 1.4, 0.045, true); });
  }
  [38, 50, 57, 61, 66].forEach((n, i) => note(n, 36 + i * 0.05, 3.9, 0.1, true));
  SONG.forEach((l, i) => TUNE[i]!.split(" ").filter(Boolean).forEach((n, k, all) => note(Number(n), l.at + k * G, k === all.length - 1 ? 1.3 : 0.6, 0.15, false)));
  const pcm = (await c.startRendering()).getChannelData(0);
  const v = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const w = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length * 2, true);
  pcm.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32000, true));
  return URL.createObjectURL(new Blob([v], { type: "audio/wav" }));
}
function Song(look: Partial<LyricsProps>) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let url = "", gone = false;
    record().then((u) => (gone ? URL.revokeObjectURL(u) : setSrc((url = u))), () => {});
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  }, []);
  return <Lyrics lines={SONG} src={src} duration={39.5} label="Last train, the words" height="100svh" {...look} />;
}
const TALK: LyricLine[] = [
  { at: 0, text: "Thank you for coming, and for sitting so close to the front." },
  { at: 4, text: "I want to talk about chairs, and about waiting." },
  { at: 8, text: "We made our first chair in a garage with one window." },
  { at: 12, text: "It took eleven weeks, and nobody could sit on it." },
  { at: 16, text: "May I ask why you kept it?", side: "end" },
  { at: 19, text: "Because it was honest about everything we did not know." },
  { at: 23, text: "Every chair since then has answered one of its questions." },
  { at: 27, end: 31, text: "The last question is still open, and I hope it stays that way." },
];

const VARIANTS = ["default", "red", "talk", "night"] as const;
export function LyricsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ fontFamily: SANS }}>
      {v === "default" ? <Song ink="#f1ffd2" paper="#0a4a36" /> : null}
      {v === "red" ? <Song ink="#ffffff" paper="#c92a14" size="clamp(34px, 7vw, 84px)" /> : null}
      {v === "talk" ? <Lyrics lines={TALK} label="The talk, word by word" height="100svh" blur={false} size="clamp(22px, 2.6vw, 32px)" ink="#0c0c0e" paper="#ffffff" /> : null}
      {v === "night" ? <Song ink="#ffd23f" paper="#0c0c0e" /> : null}
    </main>
  );
}

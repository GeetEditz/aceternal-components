/* A short tune, worked out here and now: chords, a bass and a soft bell. Nobody else's music. */
export function tune(): { url: string } {
  const rate = 16000, beat = 60 / 92, bars = 12, n = Math.floor(rate * beat * 4 * bars + rate * 1.5), out = new Float32Array(n);
  const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
  const note = (t0: number, dur: number, m: number, vol: number, kind: "pad" | "bell" | "bass") => {
    const f = hz(m) / rate, a = Math.floor(t0 * rate), l = Math.floor(dur * rate);
    for (let i = 0; i < l && a + i < n; i++) {
      const t = i / rate, x = 2 * Math.PI * f * i;
      const e = kind === "bell" ? Math.exp(-t * 3.2) * Math.min(1, t * 300) : kind === "bass" ? Math.exp(-t * 2) * Math.min(1, t * 120) : Math.min(1, t * 2.5) * Math.min(1, (dur - t) * 3);
      out[a + i]! += vol * e * (kind === "bell" ? Math.sin(x + 1.6 * Math.exp(-t * 6) * Math.sin(x * 2)) : kind === "bass" ? Math.sin(x) + 0.25 * Math.sin(2 * x) : (Math.sin(x) + 0.4 * Math.sin(x * 2.003) + 0.2 * Math.sin(x * 0.997)) * 0.6);
    }
  };
  const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 66]];
  const mel = [76, 0, 72, 74, 0, 71, 69, 0, 72, 0, 67, 69, 71, 0, 74, 0];
  const lift = [0.35, 0.45, 0.6, 0.7, 0.95, 1, 1, 0.9, 0.4, 0.55, 1, 0.8];
  for (let b = 0; b < bars; b++) {
    const c = chords[b % 4]!, t = b * beat * 4, v = lift[b]!;
    c.forEach((m) => note(t, beat * 4.1, m, 0.055 * v, "pad"));
    if (b > 1) for (const k of [0, 1.5, 2.5]) note(t + k * beat, beat * 1.4, c[0]! - 12, 0.24 * v, "bass");
    if (b > 0) for (let k = 0; k < 8; k++) { const m = mel[(k + (b % 2) * 8) % 16]!; if (m) note(t + k * beat * 0.5, 1.2, m, 0.15 * v, "bell"); }
    if (b > 3 && b !== 8) for (let k = 0; k < 8; k++) { const a = Math.floor((t + k * beat * 0.5) * rate); for (let i = 0; i < 900 && a + i < n; i++) out[a + i]! += (Math.random() - 0.5) * 0.09 * v * (k % 2 ? 1 : 0.5) * Math.exp(-i / 160); }
  }
  const buf = new DataView(new ArrayBuffer(44 + n * 2)), s = (o: number, t: string) => [...t].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)));
  s(0, "RIFF"); buf.setUint32(4, 36 + n * 2, true); s(8, "WAVEfmt "); buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, 1, true); buf.setUint32(24, rate, true); buf.setUint32(28, rate * 2, true); buf.setUint16(32, 2, true); buf.setUint16(34, 16, true); s(36, "data"); buf.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) buf.setInt16(44 + i * 2, Math.tanh(out[i]! * 1.3) * 30000, true);
  return { url: URL.createObjectURL(new Blob([buf.buffer as ArrayBuffer], { type: "audio/wav" })) };
}

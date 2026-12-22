"use client";

/*
  Morph: one word melts into the next as you scroll. Both words are stored as distance fields (how far every
  pixel is from the letters), and the screen blends between the two fields, so strokes flow into new shapes
  with sharp edges the whole way, rather than cross-fading. Drawn on one canvas. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type MorphProps = {
  /** Two or more words. Scrolling morphs from each one to the next. */
  words: string[];
  /** Colour of the letters. */
  ink?: string;
  /** Background colour. */
  paper?: string;
  /** How much scrolling each change takes, in screen heights. */
  length?: number;
  fontFamily?: string;
  className?: string;
  style?: CSSProperties;
};

const FINF = 1e12;
const BIG = 1e20;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const rgb = (h: string): [number, number, number] => {
  const s = h.replace("#", "");
  const f = s.length === 3 ? s.split("").map((c) => c + c).join("") : s;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
};

/* Exact squared distance transform (Felzenszwalb and Huttenlocher), one line at a time. */
function dt1(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -BIG;
  z[1] = BIG;
  for (let q = 1; q < n; q++) {
    let s = (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
    while (s <= z[k]!) {
      k--;
      s = (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = BIG;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1]! < q) k++;
    const dx = q - v[k]!;
    d[q] = dx * dx + f[v[k]!]!;
  }
}
function edt(f: Float64Array, w: number, h: number) {
  const n = Math.max(w, h);
  const col = new Float64Array(n);
  const out = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) col[y] = f[y * w + x]!;
    dt1(col, h, out, v, z);
    for (let y = 0; y < h; y++) f[y * w + x] = out[y]!;
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) col[x] = f[y * w + x]!;
    dt1(col, w, out, v, z);
    for (let x = 0; x < w; x++) f[y * w + x] = out[x]!;
  }
}
/* Signed distance in pixels: negative inside the letters, positive outside. */
function signed(mask: Uint8Array, w: number, h: number) {
  const a = new Float64Array(w * h);
  const b = new Float64Array(w * h);
  for (let i = 0; i < mask.length; i++) {
    a[i] = mask[i] ? 0 : FINF;
    b[i] = mask[i] ? FINF : 0;
  }
  edt(a, w, h);
  edt(b, w, h);
  const out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = Math.sqrt(a[i]!) - Math.sqrt(b[i]!);
  return out;
}

/* A light 3 by 3 blur, to smooth the one-pixel steps a distance field has along curved edges. */
function smooth(f: Float32Array, w: number, h: number, passes = 1) {
  let a = f;
  for (let k = 0; k < passes; k++) {
    const b = new Float32Array(a.length);
    const c = new Float32Array(a.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        b[i] = (a[i - (x > 0 ? 1 : 0)]! + a[i]! + a[i + (x < w - 1 ? 1 : 0)]!) / 3;
      }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        c[i] = (b[i - (y > 0 ? w : 0)]! + b[i]! + b[i + (y < h - 1 ? w : 0)]!) / 3;
      }
    a = c;
  }
  return a;
}

export function Morph({ words, ink = "#161411", paper = "#efe9dc", length = 1.4, fontFamily, className, style }: MorphProps) {
  const list = words.length ? words : [""];
  const n = list.length;
  const key = list.join("|");
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setStill(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const st = stage.current;
    const rt = root.current;
    const canvas = cv.current;
    if (!st || !rt || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let dead = false;
    let fields: Float32Array[] = [];
    let img: ImageData | null = null;
    let buf: Uint32Array | null = null;
    const a0 = rgb(paper);
    const a1 = rgb(ink);
    const pal = new Uint32Array(256);
    for (let k = 0; k < 256; k++) {
      const t = k / 255;
      const r = Math.round(a0[0] + (a1[0] - a0[0]) * t);
      const g = Math.round(a0[1] + (a1[1] - a0[1]) * t);
      const b = Math.round(a0[2] + (a1[2] - a0[2]) * t);
      pal[k] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    }

    const build = () => {
      const W = st.clientWidth;
      const H = st.clientHeight;
      if (!W || !H) return;
      const r = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(900000 / (W * H)));
      const cw = Math.round(W * r);
      const ch = Math.round(H * r);
      canvas.width = cw;
      canvas.height = ch;
      const off = document.createElement("canvas");
      off.width = cw;
      off.height = ch;
      const oc = off.getContext("2d", { willReadFrequently: true });
      if (!oc) return;
      const fam = getComputedStyle(st).fontFamily;
      oc.font = `900 100px ${fam}`;
      const capRatio = oc.measureText("H").actualBoundingBoxAscent / 100 || 0.72;
      fields = list.map((word) => {
        oc.clearRect(0, 0, cw, ch);
        oc.font = `900 100px ${fam}`;
        const w100 = oc.measureText(word).width || 1;
        const fs = Math.min((100 * cw * 0.9) / w100, (ch * 0.5) / capRatio);
        oc.font = `900 ${fs}px ${fam}`;
        oc.textAlign = "center";
        oc.textBaseline = "alphabetic";
        oc.fillStyle = "#000";
        oc.fillText(word, cw / 2, ch / 2 + (capRatio * fs) / 2);
        const data = oc.getImageData(0, 0, cw, ch).data;
        const mask = new Uint8Array(cw * ch);
        for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3]! > 127 ? 1 : 0;
        return smooth(signed(mask, cw, ch), cw, ch);
      });
      img = ctx.createImageData(cw, ch);
      buf = new Uint32Array(img.data.buffer);
      draw();
    };

    const draw = () => {
      raf = 0;
      if (!img || !buf || !fields.length) return;
      const room = rt.offsetHeight - st.clientHeight;
      const p = still || room <= 0 ? 1 : clamp(-rt.getBoundingClientRect().top / room);
      const seg = p * (n - 1);
      const i = Math.min(n - 2, Math.floor(seg));
      const f = n > 1 ? seg - Math.max(0, i) : 0;
      const t = clamp((f - 0.22) / 0.56); // a rest at each word, then the change
      const A = fields[Math.max(0, i)]!;
      const B = fields[n > 1 ? Math.max(0, i) + 1 : 0]!;
      const out = buf;
      // The change runs across the word from left to right, so only a band of it is ever between two shapes.
      const cw = img.width;
      const ch = img.height;
      const lt = new Float32Array(cw);
      for (let x = 0; x < cw; x++) lt[x] = ease(clamp(t * 1.6 - (x / cw) * 0.6));
      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          const k = y * cw + x;
          const m = lt[x]!;
          const d = A[k]! * (1 - m) + B[k]! * m;
          let c = 0.5 - d * 0.85;
          c = c < 0 ? 0 : c > 1 ? 1 : c;
          out[k] = pal[(c * 255) | 0]!;
        }
      }
      ctx.putImageData(img, 0, 0);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    build();
    void document.fonts?.ready.then(() => !dead && build());
    const ro = new ResizeObserver(build);
    ro.observe(st);
    addEventListener("scroll", kick, { passive: true });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", kick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, key, ink, paper]);

  return (
    <div ref={root} className={className} style={{ position: "relative", height: still ? "100vh" : `${((n - 1) * length + 1) * 100}vh`, ...style }}>
      <div ref={stage} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", background: paper, fontFamily, transition: "none" }}>
        <h2 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", margin: 0 }}>{list.join(", ")}</h2>
        <canvas ref={cv} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
      </div>
    </div>
  );
}

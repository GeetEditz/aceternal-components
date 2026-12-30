"use client";

/*
  Nudge: a word as wide as the page that gives way to the pointer. Under it lies a grid you cannot see; every square is
  pushed along by the hand going past, takes its piece of the letters with it, and eases back.

  The idea comes from the wordmark on zajno.com. This is an independent version, with no code or lettering of theirs.
  Self-contained: React only. Drawn with WebGL; without it the plain word is shown.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type NudgeProps = {
  /** The word. It is set in the font around it, as wide as there is room. */
  children: string;
  /** Or a logo instead of letters: the address of an SVG or a clear PNG. The word is then what screen readers say. */
  src?: string;
  /** Side of a square, in pixels, on a page 1440 wide. It grows and shrinks with the width. */
  cell?: number;
  /** How far from the pointer squares still feel it, as a part of the width. */
  reach?: number;
  /** How hard they are pushed. */
  force?: number;
  /** How long a square takes to come half way back, in milliseconds. */
  ease?: number;
  /** Space around the letters that they can be pushed into, as a part of the width. */
  room?: number;
  /** The element: a heading, or not. */
  as?: "h1" | "h2" | "div";
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.ndg{position:relative;display:block;width:100%;margin:0;font-weight:800;letter-spacing:-.045em;line-height:1;touch-action:pan-y;-webkit-tap-highlight-color:transparent}
.ndg canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ndg-t{display:block;white-space:nowrap;text-align:center}
.ndg[data-on] .ndg-t{position:absolute;inset:0;opacity:0;overflow:hidden;font-size:16px}
`;

const VERT = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0.,1.);}";
// Each square is one pixel of `grid`: 128 is still, more is right or down.
const FRAG = "precision highp float;varying vec2 v;uniform sampler2D word,grid;uniform vec2 most;void main(){vec4 g=texture2D(grid,v);vec2 o=(vec2(g.r+g.g/255.,g.b+g.a/255.)-.50196)*2.*most;gl_FragColor=texture2D(word,v-o);}";

export function Nudge({ children, src, cell = 34.6, reach = 0.1875, force = 1, ease = 200, room = 0.02, as: As = "div", className, style }: NudgeProps) {
  const root = useRef<HTMLElement>(null), cv = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);
  const [ratio, setRatio] = useState(0.3);
  const set = useRef({ cell, reach, force, ease });
  useEffect(() => { set.current = { cell, reach, force, ease }; });

  useEffect(() => {
    const el = root.current!, canvas = cv.current!;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    let live = true, raf = 0, last = 0, W = 0, H = 0, nx = 1, ny = 1, img: HTMLImageElement | null = null;
    let off = new Float32Array(2), bytes = new Uint8Array(4);
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    const prog = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(prog, sh); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = [gl.LINEAR, gl.NEAREST].map((f, i) => {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.uniform1i(gl.getUniformLocation(prog, i ? "grid" : "word"), i);
      return t;
    });
    const most = gl.getUniformLocation(prog, "most");
    const MAX = 90; // the furthest a square can go, in pixels

    const draw = () => {
      for (let i = 0; i < nx * ny; i++) for (let k = 0; k < 2; k++) {
        const v = Math.round((Math.max(-1, Math.min(1, off[i * 2 + k]! / MAX)) * 0.5 + 0.50196) * 255 * 255);
        bytes[i * 4 + k * 2] = Math.min(255, Math.floor(v / 255)); bytes[i * 4 + k * 2 + 1] = v % 255;
      }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]!);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      gl.uniform2f(most, MAX / W, MAX / H);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
      const k = 0.5 ** (Math.min(50, now - last) / set.current.ease);
      last = now;
      let top = 0;
      for (let i = 0; i < off.length; i++) { off[i]! *= k; top = Math.max(top, Math.abs(off[i]!)); }
      if (top < 0.12) off.fill(0);
      draw();
      raf = top < 0.12 ? 0 : requestAnimationFrame(tick);
    };

    /** Sets the word on a canvas of its own, exactly as wide as it can be. */
    const setWord = () => {
      const w = el.clientWidth;
      if (!w || !live) return;
      const css = getComputedStyle(el), dpr = Math.min(2, window.devicePixelRatio || 1), pad = w * room, c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: false })!;
      let h: number, paint: () => void;
      if (img) { const r = img.naturalHeight / img.naturalWidth; h = (w - pad * 2) * r + pad * 2; paint = () => g.drawImage(img!, pad, pad, w - pad * 2, h - pad * 2); }
      else {
        const font = (s: number) => `${css.fontStyle} ${css.fontWeight} ${s}px ${css.fontFamily}`, space = parseFloat(css.letterSpacing) / parseFloat(css.fontSize) || 0;
        const size = (s: number) => { g.font = font(s); if ("letterSpacing" in g) g.letterSpacing = `${space * s}px`; const m = g.measureText(children); return { l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent }; };
        const a = size(200), s = (200 * (w - pad * 2)) / (a.l + a.r), b = size(s);
        h = b.a + b.d + pad * 2;
        paint = () => { size(s); g.fillStyle = css.color; g.fillText(children, pad + b.l, pad + b.a); };
      }
      W = w; H = Math.round(h);
      c.width = canvas.width = Math.round(W * dpr); c.height = canvas.height = Math.round(H * dpr);
      g.scale(dpr, dpr);
      paint();
      const side = (set.current.cell * W) / 1440;
      nx = Math.max(1, Math.round(W / side)); ny = Math.max(1, Math.round(H / side));
      off = new Float32Array(nx * ny * 2); bytes = new Uint8Array(nx * ny * 4);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]!);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      setRatio(H / W);
      setOn(true);
      draw();
    };

    let px = 0, py = 0, seen = 0;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      const dx = x - px, dy = y - py, fresh = e.timeStamp - seen > 120;
      px = x; py = y; seen = e.timeStamp;
      const S = set.current, R = S.reach * W;
      if (fresh || still.matches || !W || y < -R || y > H + R) return;
      const cx = W / nx, cy = H / ny;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const ax = (i + 0.5) * cx - x, ay = (j + 0.5) * cy - y, d = Math.hypot(ax, ay);
        if (d > R) continue;
        // Twice as near, twice as hard: squares under the hand jump, the ones around only lean.
        const f = Math.min(10, R / Math.max(d, 1)) * S.force * 0.058, n = (j * nx + i) * 2;
        off[n] = Math.max(-MAX, Math.min(MAX, off[n]! + dx * f)); off[n + 1] = Math.max(-MAX, Math.min(MAX, off[n + 1]! + dy * f));
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    window.addEventListener("pointermove", move, { passive: true });
    const ro = new ResizeObserver(() => { if (el.clientWidth !== W) setWord(); });
    const begin = () => { if (live) { setWord(); ro.observe(el); } };
    if (src) { img = new Image(); img.onload = begin; img.src = src; } else void document.fonts.ready.then(begin);
    return () => { live = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("pointermove", move); setOn(false); };
  }, [children, src, room]);

  return (
    <As ref={root as never} className={`ndg${className ? ` ${className}` : ""}`} data-on={on || undefined} style={{ aspectRatio: on ? `1/${ratio}` : undefined, fontSize: on ? undefined : "16vw", ...style }}>
      <style href="aceternal-nudge" precedence="medium">{CSS}</style>
      <canvas ref={cv} aria-hidden style={{ visibility: on ? "visible" : "hidden" }} />
      <span className="ndg-t">{children}</span>
    </As>
  );
}

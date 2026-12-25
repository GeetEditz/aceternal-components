"use client";

/**
 * ZipFile: a zip file you can look into. Point at it and the zip runs open, the paper folds
 * back, and the files inside fly out and hang in the air. Leave, and they go back in.
 *
 * The idea comes from a design by Matteo (@matteodotsui on X). This is an independent version
 * of it: the code and the drawings are made from scratch.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type ZippedFile = {
  id: string;
  /** Name of the file, read by screen readers. */
  name: string;
  /** Short word in the corner, such as ".pdf". */
  type: string;
  /** Colour of the card. */
  color: string;
  /** Colour of the word on it. */
  ink?: string;
  /** A picture that fills the card. It must come from your own site, or allow other sites. */
  image?: string;
  /** Draws the card yourself, on a canvas of 384 by 496. */
  draw?: (g: CanvasRenderingContext2D, w: number, h: number) => void;
};

export type ZipFileProps = {
  /** What is inside. The first twelve fly out. */
  files?: ZippedFile[];
  /** Name under the file. */
  name?: string;
  /** Large word on the file. */
  word?: string;
  /** Called when somebody presses a file that has flown out. */
  onPick?: (file: ZippedFile) => void;
  /** Called when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Largest width. */
  width?: number;
  /** Colour of the words. */
  ink?: string;
  /** Colour of the paper. */
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

/* ---------- The files that come with it */

const SERIF = "Georgia, 'Times New Roman', serif";
const rnd = (n: number) => {
  const x = Math.sin(n * 91.7) * 43758.5;
  return x - Math.floor(x);
};
type Draw = NonNullable<ZippedFile["draw"]>;

const page: Draw = (g) => {
  g.fillStyle = "#8f3d30";
  g.fillRect(40, 92, 112, 112);
  g.fillStyle = "#e9b3a4";
  g.font = `100px ${SERIF}`;
  g.fillText("R", 62, 184);
  g.fillStyle = "#74342a";
  g.font = `19px ${SERIF}`;
  const words = "ope and canvas, two lamps, the small anchor and a week of bread went aboard before the tide turned. Nobody spoke of the weather. We had all looked at the same sky, and each of us had decided to call it blue. By noon the harbour was a line, by evening a thought, and the first star came out over the bow.".split(" ");
  let i = 0;
  for (let y = 108; y < 470; y += 25) {
    const x = y < 215 ? 166 : 40;
    let line = "";
    while (g.measureText(line + words[i % words.length]).width < 344 - x) line += words[i++ % words.length] + " ";
    g.fillText(line, x, y);
  }
};
const wave: Draw = (g) => {
  for (let i = 0; i < 27; i++) {
    const t = i / 26;
    const tall = 26 + 205 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.88)), 1.4) * (0.45 + 0.55 * rnd(i + 3));
    g.fillStyle = "#33241b";
    g.fillRect(40 + i * 11.4, 235 - tall * 0.62, 6.4, tall);
    g.fillStyle = "#b98a3c";
    if (i > 5 && i < 24) g.fillRect(40 + i * 11.4, 394 - tall * 0.3, 6.4, tall * 0.52);
  }
};
const month: Draw = (g) => {
  const now = new Date();
  const first = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7;
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  g.fillStyle = "#ffe9cd";
  g.font = `600 36px ${SANS}`;
  g.fillText(now.toLocaleDateString("en", { month: "long" }), 34, 150);
  g.textAlign = "center";
  "MTWTFSS".split("").forEach((d, i) => {
    g.font = `500 17px ${SANS}`;
    g.globalAlpha = 0.6;
    g.fillText(d, 50 + i * 47, 202);
  });
  g.font = `600 25px ${SANS}`;
  for (let d = 1; d <= days; d++) {
    const c = first + d - 1;
    const x = 50 + (c % 7) * 47;
    const y = 246 + Math.floor(c / 7) * 45;
    g.globalAlpha = d < now.getDate() ? 0.6 : 1;
    if (d === now.getDate()) {
      g.beginPath();
      g.arc(x, y - 9, 22, 0, 7);
      g.fill();
      g.fillStyle = "#87512a";
    }
    g.fillText(String(d), x, y);
    g.fillStyle = "#ffe9cd";
  }
  g.globalAlpha = 1;
  g.textAlign = "left";
};
const keys: Draw = (g, w, h) => {
  g.fillStyle = "#efe6b4";
  for (let i = 0; i < 7; i++) g.fillRect(i * 55 + 1, h - 132, 52, 132);
  g.fillStyle = "#4b4c25";
  [0, 1, 3, 4, 5].forEach((i) => g.fillRect(i * 55 + 38, h - 132, 32, 80));
  g.fillStyle = "#8f9150";
  g.fillRect(34, 92, 100, 60);
  g.fillRect(34, 164, 66, 60);
  g.fillStyle = "#efe6b4";
  for (let i = 0; i < 14; i++) if (rnd(i + 9) > 0.25) g.fillRect(150 + (i % 7) * 30, 100 + Math.floor(i / 7) * 100, 11, 46);
};
const plan: Draw = (g) => {
  g.fillStyle = "#5d7fb4";
  g.fillRect(222, 96, 122, 122);
  g.fillStyle = "#234279";
  g.beginPath();
  g.arc(283, 157, 40, 0, 7);
  g.fill();
  g.strokeStyle = "#d8e4ef";
  g.lineWidth = 13;
  g.strokeRect(46, 226, 292, 224);
  g.beginPath();
  g.moveTo(222, 226);
  g.lineTo(222, 96);
  g.moveTo(182, 232);
  g.lineTo(182, 296);
  g.moveTo(182, 356);
  g.lineTo(182, 444);
  g.moveTo(182, 356);
  g.lineTo(250, 356);
  g.stroke();
  g.lineWidth = 3.4;
  g.strokeRect(66, 252, 88, 72);
  g.strokeRect(72, 258, 24, 28);
  g.strokeRect(72, 290, 24, 28);
  g.strokeRect(66, 392, 72, 38);
  g.strokeRect(222, 262, 84, 44);
  g.strokeRect(204, 396, 34, 34);
  g.strokeRect(266, 384, 52, 46);
  g.beginPath();
  g.arc(182, 296, 58, Math.PI / 2, Math.PI);
  g.moveTo(312, 356);
  g.arc(250, 356, 62, 0, Math.PI / 2);
  g.stroke();
};
const sea: Draw = (g) => {
  const [x, y, w, h] = [34, 82, 316, 380];
  let f = g.createLinearGradient(0, y, 0, y + h);
  f.addColorStop(0, "#b9ccb4");
  f.addColorStop(0.52, "#6f8b76");
  f.addColorStop(0.54, "#4b6554");
  f.addColorStop(1, "#15241c");
  g.fillStyle = f;
  g.fillRect(x, y, w, h);
  g.fillStyle = "#e8efdc";
  g.beginPath();
  g.arc(116, 174, 25, 0, 7);
  g.fill();
  ([[330, 132, 96, "#557363"], [246, 176, 80, "#385244"], [292, 222, 112, "#1b2f25"]] as const).forEach(([cx, top, wide, c]) => {
    f = g.createLinearGradient(0, top, 0, 330);
    f.addColorStop(0, c);
    f.addColorStop(1, c + "aa");
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(Math.max(x, cx - wide), 288);
    g.quadraticCurveTo(cx - wide * 0.3, 270, cx - 12, top);
    g.lineTo(Math.min(x + w, cx + 10), top + 10);
    g.quadraticCurveTo(Math.min(x + w, cx + 40), 260, Math.min(x + w, cx + wide), 288);
    g.fill();
  });
  g.fillStyle = "#dfe9d622";
  for (let i = 0; i < 26; i++) g.fillRect(x + rnd(i) * 220, 296 + i * 6.2, 40 + rnd(i + 40) * 56, 2);
};
const moon: Draw = (g) => {
  const f = g.createRadialGradient(192, 262, 60, 192, 262, 220);
  f.addColorStop(0, "#5a5a5a");
  f.addColorStop(1, "#1c1c1c00");
  g.fillStyle = f;
  g.fillRect(0, 60, 384, 436);
  const m = g.createRadialGradient(150, 220, 10, 192, 262, 100);
  m.addColorStop(0, "#fffdf6");
  m.addColorStop(1, "#b9b6ae");
  g.fillStyle = m;
  g.beginPath();
  g.arc(192, 262, 94, 0, 7);
  g.fill();
  g.fillStyle = "#1b1b1c";
  g.beginPath();
  g.arc(232, 240, 84, 0, 7);
  g.fill();
};
const sheet: Draw = (g) => {
  g.fillStyle = "#7f9cbb";
  g.fillRect(34, 104, 316, 26);
  g.fillRect(34, 104, 26, 360);
  const rows = [["Boat", 940], ["Food", 610], ["Tent", 420], ["Maps", 180], ["Rope", 120], ["Lamp", 75], ["Luck", 0]] as const;
  g.font = `500 21px ${SANS}`;
  rows.forEach(([n, v], i) => {
    const y = 166 + i * 48;
    g.fillStyle = "#1d3566";
    g.fillText(n, 72, y);
    g.textAlign = "right";
    g.fillText(String(v), 196, y);
    g.textAlign = "left";
    g.fillRect(212, y - 20, v / 7.2, 24);
    g.fillStyle = "#7f9cbb88";
    g.fillRect(34, y + 15, 316, 1.5);
  });
};
const film: Draw = (g) => {
  g.fillStyle = "#12171c";
  g.fillRect(34, 86, 316, 376);
  g.save();
  g.beginPath();
  g.rect(34, 86, 316, 376);
  g.clip();
  g.fillStyle = "#8b9ba6";
  g.beginPath();
  g.moveTo(192, 274);
  g.arc(192, 274, 330, -Math.PI / 2, 0.5);
  g.fill();
  g.restore();
  g.strokeStyle = "#e6ecef";
  g.lineWidth = 5;
  [128, 106].forEach((r) => {
    g.beginPath();
    g.arc(192, 274, r, 0, 7);
    g.stroke();
  });
  g.fillStyle = "#e6ecef";
  g.beginPath();
  g.moveTo(160, 214);
  g.lineTo(256, 274);
  g.lineTo(160, 334);
  g.fill();
};
const curve: Draw = (g) => {
  const path = () => {
    g.beginPath();
    g.moveTo(96, 420);
    g.bezierCurveTo(110, 120, 270, 450, 292, 130);
    g.stroke();
  };
  g.lineCap = "round";
  g.strokeStyle = "#f0b9a4";
  g.lineWidth = 44;
  path();
  g.strokeStyle = "#5b2026";
  g.lineWidth = 2.5;
  path();
  g.strokeStyle = "#b5575a";
  g.beginPath();
  g.moveTo(96, 420);
  g.lineTo(110, 196);
  g.moveTo(292, 130);
  g.lineTo(276, 376);
  g.stroke();
  g.fillStyle = "#c4666a";
  [[110, 196], [276, 376]].forEach(([x, y]) => {
    g.beginPath();
    g.arc(x!, y!, 9, 0, 7);
    g.fill();
  });
  g.fillStyle = "#5b2026";
  g.fillRect(87, 411, 18, 18);
  g.fillRect(283, 121, 18, 18);
};
const ticket: Draw = (g) => {
  g.fillStyle = "#d9f0df";
  g.font = `700 68px ${SANS}`;
  g.fillText("LIS", 32, 156);
  g.textAlign = "right";
  g.fillText("OSL", 352, 156);
  g.textAlign = "left";
  g.lineWidth = 6;
  g.strokeStyle = "#d9f0df";
  g.beginPath();
  g.moveTo(166, 132);
  g.lineTo(204, 132);
  g.moveTo(192, 120);
  g.lineTo(205, 132);
  g.lineTo(192, 144);
  g.stroke();
  g.font = `500 21px ${SANS}`;
  g.fillText("08:15", 34, 192);
  g.fillText("13:20", 296, 192);
  g.fillRect(0, 216, 384, 280);
  g.fillStyle = "#205052";
  ([["Gate", "7"], ["Seat", "12F"], ["Bags", "1"]] as const).forEach(([a, b], i) => {
    g.font = `500 16px ${SANS}`;
    g.fillText(a, 32, 258 + i * 74);
    g.font = `600 25px ${SANS}`;
    g.fillText(b, 32, 286 + i * 74);
  });
  // Only a pattern: it does not say anything.
  for (let i = 0; i < 441; i++) {
    const [x, y] = [i % 21, Math.floor(i / 21)];
    const r = Math.max(Math.abs(x - 10), Math.abs(y - 10));
    if (r < 5 ? r % 2 === 0 : rnd(i + 5) > 0.5) g.fillRect(124 + x * 10.8, 244 + y * 10.8, 11.1, 11.1);
  }
};
const SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";
const letters: Draw = (g) => {
  g.fillStyle = "#fff";
  g.font = `700 252px ${SANS}`;
  g.letterSpacing = "-10px";
  g.fillText("Aa", 22, 454);
  g.letterSpacing = "0px";
};

const FILES: ZippedFile[] = [
  { id: "otf", name: "Typeface.otf", type: ".otf", color: "#ee1c2e", draw: letters },
  { id: "pdf", name: "Logbook.pdf", type: ".pdf", color: "#c98476", ink: "#5f241b", draw: page },
  { id: "ics", name: "Calendar.ics", type: ".ics", color: "#87512a", ink: "#ffe9cd", draw: month },
  { id: "mp3", name: "Song.mp3", type: ".mp3", color: "#ebdcb9", ink: "#33241b", draw: wave },
  { id: "midi", name: "Melody.midi", type: ".midi", color: "#65672f", ink: "#efe6b4", draw: keys },
  { id: "jpg", name: "Coast.jpg", type: ".jpg", color: "#a2b99c", ink: "#22382a", draw: sea },
  { id: "dwg", name: "Floor plan.dwg", type: ".dwg", color: "#234279", draw: plan },
  { id: "xlsx", name: "Costs.xlsx", type: ".xlsx", color: "#abc2d8", ink: "#1d3566", draw: sheet },
  { id: "heic", name: "Moon.heic", type: ".heic", color: "#1c1c1d", draw: moon },
  { id: "mp4", name: "Film.mp4", type: ".mp4", color: "#5a6b77", draw: film },
  { id: "pkpass", name: "Boarding pass.pkpass", type: ".pkpass", color: "#205052", ink: "#d9f0df", draw: ticket },
  { id: "svg", name: "Curve.svg", type: ".svg", color: "#5b2026", ink: "#f0b9a4", draw: curve },
];

/* ---------- Places and times. Everything is measured on a stage of 520 by 693. */

const W = 520;
const H = 693;
const CARD = [96, 124] as const;
/** x, y, scale, turn, tilt x, tilt y, bend, bend direction, when it leaves, layer, y inside the file. */
const SLOTS = [
  [403, 523, 1, 33, -8, 10, 6, 0.4, 0.53, 11, 34],
  [221, 79, 0.65, 97, 12, -14, 12, 1.4, 0.67, 1, 76],
  [356, 113, 1.06, -57, 20, 30, 20, 0.2, 0.73, 8, 95],
  [126, 121, 1.36, 69, -10, 14, 15, 0.1, 0.81, 9, 114],
  [465, 80, 0.62, -75, -14, 36, 7, 0.3, 0.9, 0, 131],
  [186, 291, 0.78, 1, 26, -12, 9, 1.1, 0.97, 4, 148],
  [435, 207, 0.95, -51, 14, 12, -9, 1.2, 1.1, 6, 165],
  [75, 376, 0.88, 4, 32, 10, 10, 0.6, 1.21, 5, 180],
  [427, 380, 0.83, 23, -10, 12, 4, 0.8, 1.26, 3, 194],
  [71, 470, 0.66, -53, 32, 10, 13, 1.5, 1.34, 2, 207],
  [206, 592, 0.94, -48, 12, 14, 12, 0.1, 1.4, 10, 219],
  [105, 528, 0.88, -55, 30, -4, 14, 0.2, 1.47, 7, 230],
] as const;
const FLIGHT = 0.8;
const END = 2.3;
const TEETH = Array.from({ length: 12 }, (_, i) => ({ y: 59 + i * 18.7, side: i % 2 ? -1 : 1 }));

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const soft = (x: number) => ((x = clamp(x)), x * x * (3 - 2 * x));
const out = (x: number, p = 3) => 1 - Math.pow(1 - clamp(x), p);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** How the file itself looks at a moment. */
function shape(t: number) {
  const run = clamp((t - 0.06) / 1.17);
  const s = mix(24, 292, 1 - Math.pow(1 - Math.pow(run, 1.5), 1.3));
  const k = mix(1, 0.675, out((t - 0.4) / 1.25, 2.3));
  const apex = Math.max(0.01, s - 17);
  const relax = soft((t - 0.9) / 0.75);
  const w = mix(Math.min(96, apex * 0.66), 64, relax) * clamp((apex - 7) / 14);
  const fold = mix(Math.min(34, apex * 0.3), 15, relax) * clamp((apex - 7) / 26);
  return { s, k, apex, w, fold, cy: mix(349, 339, 1 - (k - 0.675) / 0.325), flip: soft(t / 0.13) };
}
type Shape = ReturnType<typeof shape>;

/** Where a card is at a moment, or nothing while it is still inside. */
function flight(i: number, t: number, clock: number) {
  const [x1, y1, size, turn, tx, ty, bend, dir, at, , inside] = SLOTS[i]!;
  const u = (t - at) / FLIGHT;
  if (u <= 0) return null;
  const f = shape(at);
  const x0 = W / 2;
  const y0 = f.cy + (inside - 228) * f.k;
  const e = out(u, 2.6);
  const cx = mix(x0, x1, 0.45);
  const cy = Math.min(y0, y1) - (y1 > y0 ? 90 : 20);
  const q = 1 - e;
  const air = soft(u * 1.2) * clamp((END + 0.5 - at) / 1);
  const sway = Math.sin(clock * 1.15 + i * 2.1) * air;
  const roll = Math.cos(clock * 0.9 + i * 1.3) * air;
  const rad = Math.PI / 180;
  return {
    u,
    x: q * q * x0 + 2 * q * e * cx + e * e * x1,
    y: q * q * y0 + 2 * q * e * cy + e * e * y1 + sway * 2.6,
    scale: size * mix(0.42, 1, out(u * 1.7, 2)) * (1 + 0.3 * Math.sin(Math.PI * clamp(e * 1.02)) * (1 - e * 0.4)),
    z: turn * rad * soft((u - 0.12) / 0.88) + roll * 0.014,
    rx: mix(86, 0, out(u * 3.2, 2)) * rad + (tx * soft(u) + sway * 3.4) * rad,
    ry: (ty * soft(u) + roll * 3.4) * rad,
    bend: (bend + sway * 2.2) * soft(u * 1.4),
    dir,
  };
}

/* ---------- The cards, drawn with WebGL */

const VERT = `#version 300 es
in vec2 a;uniform vec2 uSize,uPos;uniform mat3 uRot;uniform float uPad,uBend,uDir,uDeep;out vec2 vP;out float vLight;
void main(){vec2 p=a*(uSize+2.*uPad);vec2 ax=vec2(cos(uDir),sin(uDir));float q=dot(p/uSize,ax)*2.;
vec3 w=uRot*vec3(p,uBend*(q*q-.4)+uDeep);
vec3 n=uRot*normalize(vec3(-4.*uBend*q*ax/uSize,1.));
vLight=1.+.32*(dot(n,normalize(vec3(-.35,-.55,.76)))-.76);vP=p;
float d=1.-w.z/1500.;vec2 s=(uPos+w.xy/d)/vec2(${W}.,${H}.)*2.-1.;gl_Position=vec4(s.x*d,-s.y*d,0.,d);}`;
const FRAG = `#version 300 es
precision highp float;in vec2 vP;in float vLight;uniform vec2 uSize,uBlur;uniform vec4 uV;uniform vec2 uView;uniform float uRound,uSoft,uClip;uniform vec4 uColor;uniform sampler2D uTex;uniform int uMode;out vec4 o;
float box(vec2 p){vec2 d=abs(p)-uSize*.5+uRound;return length(max(d,0.))+min(max(d.x,d.y),0.)-uRound;}
void main(){float aa=max(length(vec2(dFdx(vP.x),dFdy(vP.x)))+length(vec2(dFdx(vP.y),dFdy(vP.y))),.001)*.5;vec4 c=vec4(0.);
if(uMode==0){float a=1.-smoothstep(-uSoft,uSoft,box(vP));c=vec4(uColor.rgb,1.)*uColor.a*a*a;}
else{vec2 gx=dFdx(vP)/uSize,gy=dFdy(vP)/uSize;int n=dot(uBlur,uBlur)>.6?12:1;for(int i=0;i<n;i++){vec2 p=vP-uBlur*(n>1?float(i)/11.-.5:0.);
float a=1.-smoothstep(-aa,aa,box(p));vec3 k=uMode==2?textureGrad(uTex,p/uSize+.5,gx,gy).rgb:uColor.rgb;c+=vec4(k*a,a);}
c/=float(n);c.rgb*=vLight;c.rgb=min(c.rgb,vec3(c.a));}
vec2 s=vec2(gl_FragCoord.x,uView.y-gl_FragCoord.y)/uView*vec2(${W}.,${H}.);
float r=uV.z*(1.-(s.y-uV.y)/uV.w)+uClip-abs(s.x-uV.x);o=c*smoothstep(-.6,.6,r);}`;

const GRID = 14;
const hex = (c: string) => {
  const g = document.createElement("canvas").getContext("2d")!;
  g.fillStyle = c;
  g.fillRect(0, 0, 1, 1);
  return Array.from(g.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255) as [number, number, number];
};

function makeCards(canvas: HTMLCanvasElement, files: ZippedFile[], ready: () => void) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const).forEach(([kind, code]) => {
    const s = gl.createShader(kind)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const at = (n: string) => gl.getUniformLocation(prog, n);
  const U = { size: at("uSize"), pos: at("uPos"), rot: at("uRot"), pad: at("uPad"), bend: at("uBend"), dir: at("uDir"), deep: at("uDeep"), blur: at("uBlur"), v: at("uV"), view: at("uView"), round: at("uRound"), soft: at("uSoft"), clip: at("uClip"), color: at("uColor"), mode: at("uMode") };
  const pts: number[] = [];
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]] as const) pts.push((x + i) / GRID - 0.5, (y + j) / GRID - 0.5);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");

  let gone = false;
  const family = getComputedStyle(canvas).fontFamily || SANS;
  const cards = files.map((file) => {
    const tex = gl.createTexture()!;
    const c = document.createElement("canvas");
    [c.width, c.height] = [768, 992];
    const g = c.getContext("2d")!;
    const paint = (img?: HTMLImageElement) => {
      if (gone) return;
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.fillStyle = file.color;
      g.fillRect(0, 0, 384, 496);
      if (img) {
        const k = Math.max(384 / img.naturalWidth, 496 / img.naturalHeight);
        g.drawImage(img, 192 - (img.naturalWidth * k) / 2, 248 - (img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
      }
      g.save();
      file.draw?.(g, 384, 496);
      g.restore();
      g.fillStyle = file.ink ?? "#ffffff";
      const plain = !file.draw && !file.image;
      g.font = `600 ${plain ? 84 : 38}px ${family}`;
      g.fillText(file.type, plain ? 28 : 32, plain ? 450 : 62, 330);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      ready();
    };
    paint();
    if (file.image) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => paint(img);
      img.src = file.image;
    }
    return { tex, edge: hex(file.color).map((v) => v * 0.7) };
  });
  const order = files.map((_, i) => i).sort((p, q) => SLOTS[p]![9] - SLOTS[q]![9]);

  return {
    draw(t: number, before: number, clock: number, f: Shape) {
      const r = canvas.getBoundingClientRect();
      const d = Math.min(2, devicePixelRatio || 1);
      const [w, h] = [Math.round(canvas.clientWidth * d), Math.round(canvas.clientHeight * d)];
      if (!r.width || !w) return;
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.view, w, h);
      gl.uniform4f(U.v, W / 2, f.cy - 228 * f.k, Math.max(0.1, f.w * f.k), Math.max(0.1, f.apex * f.k));
      for (const i of order) {
        const c = flight(i, t, clock);
        if (!c) continue;
        const past = flight(i, before, clock) ?? c;
        const [cz, sz, cx, sx, cy, sy] = [Math.cos(c.z), Math.sin(c.z), Math.cos(c.rx), Math.sin(c.rx), Math.cos(c.ry), Math.sin(c.ry)];
        // Turn on the table first, then tilt towards the viewer.
        const m = [cy * cz, cx * sz + sx * sy * cz, sx * sz - cx * sy * cz, -cy * sz, cx * cz - sx * sy * sz, sx * cz + cx * sy * sz, sy, -sx * cy, cx * cy];
        const size = [CARD[0] * c.scale, CARD[1] * c.scale] as const;
        const [dx, dy] = [c.x - past.x, c.y - past.y];
        const fast = Math.min(1, 26 / (Math.hypot(dx, dy) || 1)) * clamp(Math.hypot(dx, dy) / 3 - 0.4);
        gl.uniform2f(U.size, ...size);
        gl.uniform2f(U.pos, c.x, c.y);
        gl.uniformMatrix3fv(U.rot, false, m);
        gl.uniform1f(U.bend, c.bend * c.scale);
        gl.uniform1f(U.dir, c.dir);
        gl.uniform1f(U.round, 5 * c.scale);
        gl.uniform1f(U.clip, c.u * 300 + c.u * c.u * 14000);
        gl.uniform2f(U.blur, (dx * cz + dy * sz) * fast, (dy * cz - dx * sz) * fast);
        const quad = () => gl.drawArrays(gl.TRIANGLES, 0, GRID * GRID * 6);
        const { tex, edge } = cards[i]!;
        // Shadow, then the thickness in thin layers, then the face.
        const lift = clamp(c.u * 2.5);
        gl.uniform1i(U.mode, 0);
        for (const [drop, blur, alpha] of [[17, 17, 0.17], [6, 6, 0.13]] as const) {
          gl.uniform2f(U.pos, c.x + drop * 0.25, c.y + drop);
          gl.uniform1f(U.pad, blur * 1.2);
          gl.uniform1f(U.soft, blur);
          gl.uniform1f(U.deep, -6);
          gl.uniform4f(U.color, 0.13, 0.11, 0.09, alpha * lift);
          quad();
        }
        gl.uniform2f(U.pos, c.x, c.y);
        gl.uniform1f(U.pad, 3 + Math.hypot(dx, dy) * fast * 0.6);
        gl.uniform1i(U.mode, 1);
        gl.uniform4f(U.color, edge[0]!, edge[1]!, edge[2]!, 1);
        for (let l = 9; l > 0; l--) {
          gl.uniform1f(U.deep, -l * 0.62 * c.scale);
          quad();
        }
        gl.uniform1i(U.mode, 2);
        gl.uniform1f(U.deep, 0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        quad();
      }
    },
    end() {
      gone = true;
      cards.forEach((c) => gl.deleteTexture(c.tex));
      gl.deleteProgram(prog);
    },
  };
}

/* ---------- The file, drawn with SVG */

const CSS = `
.zpf{position:relative;width:100%;aspect-ratio:${W}/${H};container-type:inline-size;-webkit-user-select:none;user-select:none}
.zpf-shade{position:absolute;left:${(84 / W) * 100}%;top:${(121 / H) * 100}%;width:${(352 / W) * 100}%;height:${(456 / H) * 100}%;border-radius:3cqw;box-shadow:0 1cqw 1.6cqw rgb(60 50 35/.13),0 3.6cqw 7cqw rgb(60 50 35/.2);will-change:transform}
.zpf svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.zpf canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.zpf-hit{all:unset;position:absolute;left:${(84 / W) * 100}%;top:${(121 / H) * 100}%;width:${(352 / W) * 100}%;height:${(456 / H) * 100}%;cursor:pointer;border-radius:3cqw;-webkit-tap-highlight-color:transparent}
.zpf-hit:focus-visible{outline:3px solid var(--zpf-i);outline-offset:6px}
.zpf-list{position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;list-style:none}
`;

export function ZipFile({ files = FILES, name = "Archive.zip", word = "ZIP", onPick, onOpenChange, width = 520, ink = "#161616", paper = "#ffffff", className, style }: ZipFileProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const cards = useRef<ReturnType<typeof makeCards>>(null);
  const s = useRef({ t: 0, open: false, clock: 0, frame: 0, last: 0, seen: true });
  const [open, setOpen] = useState(false);
  const shown = useMemo(() => files.slice(0, SLOTS.length), [files]);
  const uid = useMemo(() => `zpf${Math.abs(files.reduce((n, f) => (n * 31 + f.id.length + f.id.charCodeAt(0)) | 0, name.length))}`, [files, name]);

  const draw = useCallback((before: number) => {
    const { t, clock } = s.current;
    const f = shape(t);
    const el = svg.current;
    if (!el) return;
    const get = (n: string) => el.querySelector<SVGElement>(`[data-z="${n}"]`)!;
    const move = `translate(${W / 2} ${f.cy.toFixed(2)}) scale(${f.k.toFixed(4)}) translate(-176 -228)`;
    get("file").setAttribute("transform", move);
    shade.current!.style.transform = `translateY(${(((f.cy - 349) / 456) * 100).toFixed(2)}%) scale(${f.k.toFixed(4)})`;
    const name = get("name");
    name.setAttribute("transform", `translate(${W / 2} ${(f.cy + 228 * f.k + 28 * mix(0.95, 1, f.k)).toFixed(2)}) scale(${mix(0.72, 1, (f.k - 0.675) / 0.325).toFixed(4)})`);

    const [l, r, y] = [176 - f.w, 176 + f.w, f.apex];
    const hole = `M${l} 0H${r}L176 ${y}Z`;
    get("hole").setAttribute("d", hole);
    get("clip").setAttribute("d", hole);
    // The folded paper: widest a little under the top, thin at the slider.
    const k = 0.17;
    for (const side of [-1, 1]) {
      const X = (n: number) => (176 + side * n).toFixed(2);
      const ex = f.w * (1 - k);
      const flap = get(side < 0 ? "flapL" : "flapR");
      flap.setAttribute("d", `M${X(f.w)} 0Q${X(f.w + f.fold * 0.35)} 1 ${X(ex + f.fold * 0.92)} ${(y * k * 0.72).toFixed(2)}Q${X(ex + f.fold * 1.12)} ${(y * k * 0.95).toFixed(2)} ${X(ex + f.fold * 0.86)} ${(y * k * 1.35).toFixed(2)}L${X(3)} ${(y + 3).toFixed(2)}L${X(0)} ${y.toFixed(2)}Z`);
      const g = get(side < 0 ? "gradL" : "gradR");
      const mid = 0.45;
      g.setAttribute("x1", X(f.w * mid));
      g.setAttribute("y1", (y * (1 - mid)).toFixed(2));
      const len = Math.hypot(f.w, y) || 1;
      g.setAttribute("x2", X(f.w * mid + (y / len) * (f.fold * 0.72 + 3)));
      g.setAttribute("y2", (y * (1 - mid) + (f.w / len) * (f.fold * 0.72 + 3)).toFixed(2));
    }
    const lean = (Math.atan2(f.w, y) * 180) / Math.PI;
    TEETH.forEach((q, i) => {
      const e = clamp((f.s - q.y + 4) / 20);
      const p = clamp(q.y / y);
      const x = f.w * (1 - p) + f.fold * Math.min(1, (1 - p) / (1 - k)) * 0.9 + 2;
      get(`t${i}`).setAttribute("transform", `translate(${(176 + q.side * mix(11.5, x, e)).toFixed(2)} ${(q.y + e * 4).toFixed(2)}) rotate(${(q.side * lean * e).toFixed(2)}) scale(${mix(1, 0.72, e).toFixed(3)} 1)`);
    });
    get("line").setAttribute("y1", (f.s + 16).toFixed(2));
    shown.forEach((_, i) => {
      const [, , , , , , , , at, , inside] = SLOTS[i]!;
      get(`s${i}`).style.opacity = String(t < at ? clamp((f.apex - inside) / 8) : 0);
    });
    get("slider").setAttribute("transform", `translate(176 ${f.s.toFixed(2)})`);
    const a = Math.cos(f.flip * Math.PI);
    get("pull").setAttribute("transform", `scale(${(1 + 0.08 * Math.sin(f.flip * Math.PI)).toFixed(3)} ${(-(Math.abs(a) < 0.06 ? 0.06 : a)).toFixed(3)})`);
    cards.current?.draw(t, before, clock, f);
  }, [shown]);

  const run = useCallback(() => {
    const q = s.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) {
      q.t = q.open ? END : 0;
      return draw(q.t);
    }
    if (q.frame || !q.seen) return;
    q.last = 0;
    const tick = (now: number) => {
      const dt = q.last ? Math.min(0.04, (now - q.last) / 1000) : 1 / 60;
      q.last = now;
      const from = q.t;
      // Back in goes twice as fast as out, and it can turn round at any moment.
      q.t = q.open ? Math.min(END, q.t + dt) : Math.max(0, q.t - dt * 2.05);
      q.clock += dt;
      draw(from);
      q.frame = q.seen && (q.open || q.t > 0) ? requestAnimationFrame(tick) : 0;
    };
    q.frame = requestAnimationFrame(tick);
  }, [draw]);

  const set = useCallback((to: boolean) => {
    if (s.current.open === to) return;
    s.current.open = to;
    setOpen(to);
    onOpenChange?.(to);
    run();
  }, [run, onOpenChange]);

  useEffect(() => {
    const q = s.current;
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      cards.current = makeCards(canvas.current!, shown, () => alive && cards.current && !q.frame && draw(q.t));
      draw(q.t);
    });
    const size = new ResizeObserver(() => !q.frame && draw(q.t));
    size.observe(root.current!);
    const eye = new IntersectionObserver(([e]) => {
      q.seen = e!.isIntersecting;
      if (q.seen && (q.open || q.t > 0)) run();
    });
    eye.observe(root.current!);
    return () => {
      alive = false;
      size.disconnect();
      eye.disconnect();
      cancelAnimationFrame(q.frame);
      q.frame = 0;
      cards.current?.end();
      cards.current = null;
    };
  }, [shown, draw, run]);

  /** The topmost card under a point. */
  const under = (e: React.PointerEvent) => {
    const r = root.current!.getBoundingClientRect();
    const [x, y] = [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    return shown.map((_, i) => i).sort((p, q) => SLOTS[q]![9] - SLOTS[p]![9]).find((i) => {
      const c = flight(i, s.current.t, s.current.clock);
      if (!c || c.u < 0.8) return false;
      const [dx, dy] = [x - c.x, y - c.y];
      return Math.abs(dx * Math.cos(c.z) + dy * Math.sin(c.z)) < (CARD[0] * c.scale) / 2 && Math.abs(dy * Math.cos(c.z) - dx * Math.sin(c.z)) < (CARD[1] * c.scale * Math.cos(c.rx)) / 2;
    });
  };
  const touched = useRef(false);
  const inFile = (e: React.PointerEvent) => {
    const r = root.current!.getBoundingClientRect();
    const [x, y] = [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    return x > 84 && x < 436 && y > 121 && y < 577;
  };

  return (
    <div
      ref={root}
      className={`zpf${className ? ` ${className}` : ""}`}
      style={{ maxWidth: width, "--zpf-i": ink, ...style } as CSSProperties}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        if (inFile(e)) set(true);
        else if (!onPick) set(false);
        if (onPick) root.current!.style.cursor = s.current.open && under(e) !== undefined ? "pointer" : "";
      }}
      onPointerLeave={(e) => e.pointerType !== "touch" && set(false)}
      onPointerDown={(e) => void (touched.current = e.pointerType === "touch")}
      onPointerUp={(e) => {
        const i = onPick && s.current.open ? under(e) : undefined;
        if (i !== undefined) {
          touched.current = false;
          onPick!(shown[i]!);
        }
      }}
      onKeyDown={(e) => e.key === "Escape" && set(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && !e.currentTarget.matches(":hover") && set(false)}
    >
      <style href="aceternal-zipfile" precedence="default">{CSS}</style>
      <div ref={shade} className="zpf-shade" />
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}p`} x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset=".55" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#cfcdc8" stopOpacity=".32" /></linearGradient>
          <linearGradient id={`${uid}c`} x1="0" y1="1" x2=".62" y2=".38"><stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor="#f3f2f0" /><stop offset="1" stopColor="#cfccc6" /></linearGradient>
          <linearGradient id={`${uid}h`} x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stopColor="#8d8880" /><stop offset=".22" stopColor="#aca7a0" /><stop offset=".6" stopColor="#c4c0b9" /><stop offset="1" stopColor="#a5a099" /></linearGradient>
          <linearGradient id={`${uid}d`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1d1a16" stopOpacity=".5" /></linearGradient>
          {["L", "R"].map((q) => <linearGradient key={q} id={`${uid}${q}`} data-z={`grad${q}`} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#d3d0cb" /><stop offset=".16" stopColor="#fbfbfa" /><stop offset=".6" stopColor="#fff" /><stop offset="1" stopColor="#dedbd6" /></linearGradient>)}
          <linearGradient id={`${uid}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f6f6f" /><stop offset=".14" stopColor="#b9b9b9" /><stop offset=".36" stopColor="#fafafa" /><stop offset=".55" stopColor="#d2d2d2" /><stop offset=".62" stopColor="#7b7b7b" /><stop offset=".84" stopColor="#c9c9c9" /><stop offset="1" stopColor="#777" /></linearGradient>
          <linearGradient id={`${uid}m`} x1="0" y1="0" x2=".75" y2="1"><stop offset="0" stopColor="#c8c8c8" /><stop offset=".22" stopColor="#767676" /><stop offset=".5" stopColor="#8e8e8e" /><stop offset=".62" stopColor="#5f5f5f" /><stop offset=".8" stopColor="#a2a2a2" /><stop offset="1" stopColor="#dcdcdc" /></linearGradient>
          <linearGradient id={`${uid}e`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fdfdfd" /><stop offset=".3" stopColor="#9a9a9a" /><stop offset=".55" stopColor="#f2f2f2" /><stop offset="1" stopColor="#6c6c6c" /></linearGradient>
          <linearGradient id={`${uid}u`} x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stopColor="#8a8a8a" /><stop offset=".25" stopColor="#707070" /><stop offset=".48" stopColor="#a3a3a3" /><stop offset=".58" stopColor="#f3f3f3" /><stop offset=".8" stopColor="#ececec" /><stop offset="1" stopColor="#8b8b8b" /></linearGradient>
          <filter id={`${uid}s`} x="-40%" y="-20%" width="180%" height="150%"><feDropShadow dx="1.5" dy="4" stdDeviation="3.2" floodColor="#2c261d" floodOpacity=".34" /></filter>
          <clipPath id={`${uid}k`}><path data-z="clip" /></clipPath>
        </defs>
        <g data-z="file" transform={`translate(${W / 2} 349) translate(-176 -228)`}>
          <path d="M16 0H296L352 56V440a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16V16A16 16 0 0 1 16 0Z" fill={paper} />
          <path d="M16 0H296L352 56V440a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16V16A16 16 0 0 1 16 0Z" fill={`url(#${uid}p)`} stroke="#fff" strokeOpacity=".7" />
          <path d="M296 0C299 14 297 26 297 36C297 52 304 57 320 57C332 57 342 55 352 56Z" fill={paper} filter={`url(#${uid}s)`} />
          <path d="M296 0C299 14 297 26 297 36C297 52 304 57 320 57C332 57 342 55 352 56Z" fill={`url(#${uid}c)`} />
          <path d="M139 0V292a14 14 0 0 0 14 14H199a14 14 0 0 0 14-14V0Z" fill="#8a857c" fillOpacity=".09" />
          <path d="M139.5 0V292a14 14 0 0 0 14 14" fill="none" stroke="#6b655a" strokeOpacity=".2" strokeWidth="1.4" />
          <path d="M154 306.4H199a14 14 0 0 0 14-14V0" fill="none" stroke="#fff" strokeWidth="1.8" />
          <text x="33" y="424" fill={ink} fontSize="47" fontWeight="650" letterSpacing="-1.2">{word}</text>

          <line data-z="line" x1="176" x2="176" y1="40" y2="284" stroke="#4f4d4a" strokeWidth="1.5" />
          <path data-z="hole" fill={`url(#${uid}h)`} />
          <g clipPath={`url(#${uid}k)`}>
            {shown.map((f, i) => (
              <g key={f.id} data-z={`s${i}`} style={{ opacity: 0 }}>
                <rect x="70" y={SLOTS[i]![10] + 6} width="212" height="13" fill={`url(#${uid}d)`} opacity=".7" />
                <rect x="70" y={SLOTS[i]![10]} width="212" height="6.5" fill={f.color} />
                <rect x="70" y={SLOTS[i]![10]} width="212" height="1.4" fill="#fff" opacity=".28" />
              </g>
            ))}
          </g>
          {TEETH.map((_, i) => (
            <g key={i} data-z={`t${i}`} transform={`translate(${176 + (i % 2 ? -11.5 : 11.5)} ${TEETH[i]!.y})`}>
              <rect x="-15.5" y="-3" width="33" height="13" rx="4" fill="#2c261d" opacity=".13" />
              <rect x="-16.5" y="-6" width="33" height="12" rx="3.6" fill={`url(#${uid}t)`} stroke="#6d6d6d" strokeOpacity=".65" strokeWidth=".7" />
              <rect x="-13.6" y="-3.4" width="27.2" height="2.7" rx="1.3" fill="#fff" opacity=".85" />
            </g>
          ))}
          <rect x="165" y="281" width="22" height="8" rx="2.6" fill={`url(#${uid}t)`} stroke="#6d6d6d" strokeOpacity=".6" strokeWidth=".7" />
          <g filter={`url(#${uid}s)`}>
            <path data-z="flapL" fill={`url(#${uid}L)`} />
            <path data-z="flapR" fill={`url(#${uid}R)`} />
          </g>

          <g data-z="slider" transform="translate(176 24)">
            <g filter={`url(#${uid}s)`}>
              <path d="M-15-20H15Q22-19 20.5-12L15 15Q13.5 21 7 21H-7Q-13.5 21-15 15L-20.5-12Q-22-19-15-20Z" fill={`url(#${uid}m)`} />
            </g>
            <path d="M-14.4-18.4H14.4Q20-17.6 18.8-12L13.6 14Q12.4 19.4 6.6 19.4H-6.6Q-12.4 19.4-13.6 14L-18.8-12Q-20-17.6-14.4-18.4Z" fill="none" stroke={`url(#${uid}e)`} strokeWidth="2.6" />
            <path d="M-11 13Q0 18 11 13" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" />
            <g data-z="pull" transform="scale(1 -1)">
              <g filter={`url(#${uid}s)`}>
                <path fillRule="evenodd" d="M-8-7Q-8-9-5-9H5Q8-9 8.6-6L11.6 50Q12 58 4 58H-4Q-12 58-11.6 50Z M-4.6 38V48A4.6 4.6 0 0 0 4.6 48V38A4.6 4.6 0 0 0-4.6 38Z" fill={`url(#${uid}u)`} />
              </g>
              <path d="M-7-6.5L-10.2 50Q-10.4 56.6-4 56.6H4Q10.4 56.6 10.2 50L7.4-6.5" fill="none" stroke={`url(#${uid}e)`} strokeWidth="2.2" />
              <path d="M-5.6 37.6V48.4A5.6 5.6 0 0 0 5.6 48.4V37.6A5.6 5.6 0 0 0-5.6 37.6Z" fill="none" stroke={`url(#${uid}m)`} strokeWidth="1.9" />
              <path d="M-5 2L-6.6 30" stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" strokeLinecap="round" />
            </g>
            <rect x="-6.4" y="-13.6" width="12.8" height="21" rx="6.4" fill={`url(#${uid}u)`} stroke="#606060" strokeOpacity=".5" strokeWidth=".7" />
            <path d="M-3.8-7.6A4 4 0 0 1 3.8-7.6" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.7" strokeLinecap="round" />
          </g>
        </g>
        <text data-z="name" transform={`translate(${W / 2} 605)`} fill={ink} fontSize="22" textAnchor="middle">{name}</text>
      </svg>
      <button
        type="button"
        className="zpf-hit"
        aria-label={`${name}, ${files.length} files`}
        aria-expanded={open}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && set(true)}
        onClick={(e) => (touched.current || e.detail === 0 ? set(!s.current.open) : undefined)}
      />
      <canvas ref={canvas} aria-hidden="true" />
      <ul className="zpf-list" aria-label={`Inside ${name}`} hidden={!open}>
        {files.map((f) => <li key={f.id}>{onPick ? <button type="button" onClick={() => onPick(f)}>{f.name}</button> : f.name}</li>)}
      </ul>
    </div>
  );
}

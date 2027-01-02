"use client";

import { useEffect, useRef } from "react";

export type TouchdownPhase = "departs" | "air" | "landed" | "bags" | "arrived";

export type TouchdownFlight = {
  code: string;
  airline: string;
  from: { code: string; city: string; time: string };
  to: { code: string; city: string; time: string };
  /** Minutes in the air. */
  minutes: number;
  terminal: string;
  gate: string;
  belt: string;
  status?: string;
};

export type TouchdownProps = {
  flight: TouchdownFlight;
  /** Where the flight is. Change it and the card flies there. Ignored while `play` is on. */
  phase?: TouchdownPhase;
  /** How far along the way, 0 to 1, while in the air. */
  progress?: number;
  /** Plays the whole trip by itself, gate to baggage. */
  play?: boolean;
  /** Starts again after the bags have arrived. */
  loop?: boolean;
  /** Tail and logo colour. */
  color?: string;
  /** The mark on the tail, an SVG path in a 24 by 24 box. */
  mark?: string;
  /** Colour of the way already flown. */
  trail?: string;
  light?: boolean;
  /** Tyres, a chime and a tick. Browsers only allow it after a press on the page. */
  sound?: boolean;
  onPhase?: (phase: TouchdownPhase) => void;
  className?: string;
};

/* ---------- time ----------
   The whole trip is one clock. Every part is drawn from it, so it can stop, wait or run back. */

const REST = { departs: 0.4, landed: 12.4, bags: 14.78, arrived: 19 };
const AIR = [3.5, 9] as const;
const END = 21.5;
/** Seconds between two bags, and the moment the last one stops. */
const BEAT = 0.78, LAST = 17.6;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const out = (v: number) => 1 - (1 - clamp(v)) ** 3;

/** Reads a table of [time, value] as a smooth line that never overshoots. */
function along(keys: number[][], t: number) {
  const n = keys.length, T = (i: number) => keys[i]![0]!, V = (i: number) => keys[i]![1]!;
  if (t <= T(0)) return V(0);
  if (t >= T(n - 1)) return V(n - 1);
  let i = 0;
  while (t > T(i + 1)) i++;
  const d = (k: number) => (V(k + 1) - V(k)) / (T(k + 1) - T(k));
  const m = (k: number) => { if (k === 0 || k === n - 1) return 0; const a = d(k - 1), b = d(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = T(i + 1) - T(i), u = (t - T(i)) / h, a = u * u * (3 - 2 * u), q = u * (1 - u);
  return V(i) * (1 - a) + V(i + 1) * a + h * q * ((1 - u) * m(i) - u * m(i + 1));
}

const WAY = [[0, 0], [1.3, 0.008], [2.4, 0.04], [3.5, 0.1], [9, 0.9], [10.4, 0.965], [12.2, 1], [13, 1]];
const LEFT = [[2.3, 665], [2.6, 645], [3.1, 615], [3.5, 585], [4.2, 515], [5, 425], [6.2, 268], [8.6, 50], [10.4, 0]];

const phaseOf = (t: number): TouchdownPhase => (t < 2.3 ? "departs" : t < 10.4 ? "air" : t < 12.9 ? "landed" : t < 17.7 ? "bags" : "arrived");

const say = (f: TouchdownFlight, p: TouchdownPhase) =>
  p === "departs" ? `Departs ${f.from.city} at ${f.from.time}, ${(f.status ?? "On time").toLowerCase()}.`
  : p === "air" ? `On the way to ${f.to.city}, lands at ${f.to.time}.`
  : p === "landed" ? `Landed in ${f.to.city} at ${f.to.time}. Terminal ${f.terminal}, gate ${f.gate}.`
  : p === "bags" ? `Bags are on belt ${f.belt}.` : "Bags have arrived.";

/* ---------- the plane ----------
   An airliner built from rings of points: nose at +x, up is +y, the near wing is +z. One unit is half its length. */

/** x, y, z and, on wings, how far back from the front edge. */
type Ring = number[][];

const PAINT = 0, WING = 1, FIN = 2, NACELLE = 3, FAN = 4, TYRE = 5, STRUT = 6, GREEN = 7, RED = 8, METAL = 9, BELLY = 10;

function buildPlane() {
  const P: number[] = [], N: number[] = [], M: number[] = [], I: number[] = [];
  const loft = (rings: Ring[], mat: number, inside = false) => {
    const base = P.length / 3, w = rings[0]!.length, first = I.length;
    for (const r of rings) for (const p of r) { P.push(p[0]!, p[1]!, p[2]!); N.push(0, 0, 0); M.push(mat, p[3] ?? 0); }
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < w; j++) {
      const a = base + i * w + j, b = base + i * w + ((j + 1) % w);
      I.push(a, a + w, b, b, a + w, b + w);
    }
    // soft normals, turned outwards
    const o = [P[base * 3]!, P[base * 3 + 1]!, P[base * 3 + 2]!];
    let vol = 0;
    for (let t = first; t < I.length; t += 3) {
      const at = (q: number) => { const k = I[t + q]! * 3; return [P[k]!, P[k + 1]!, P[k + 2]!]; };
      const a = at(0), b = at(1), c = at(2), e = b.map((x, i) => x - a[i]!), f = c.map((x, i) => x - a[i]!);
      const n = [e[1]! * f[2]! - e[2]! * f[1]!, e[2]! * f[0]! - e[0]! * f[2]!, e[0]! * f[1]! - e[1]! * f[0]!];
      vol += n.reduce((s, v, i) => s + v * (a[i]! - o[i]!), 0);
      for (let q = 0; q < 3; q++) for (let z = 0; z < 3; z++) N[I[t + q]! * 3 + z]! += n[z]!;
    }
    if (vol < 0 !== inside) for (let i = base * 3; i < N.length; i++) N[i]! *= -1;
  };
  /** An upright ring: middle, half width, and how far it goes up and down from there. */
  const ring = (x: number, y: number, z: number, side: number, up: number, down = up, n = 24): Ring =>
    Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a); return [x, y + c * (c > 0 ? up : down), z + Math.sin(a) * side]; });
  /** A round thing standing across, such as a wheel. */
  const disc = (x: number, y: number, z: number, r: number, n = 20): Ring =>
    Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; });

  // the body: the nose droops, the tail rises
  const R = 0.116, body: Ring[] = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18, x = 1 - 0.285 * u * u, tip = -0.036, v = 1 - u * u;
    const top = tip + (R - tip) * (0.62 * (1 - v ** 2) ** 0.6 + 0.38 * ease(u * u * 1.25)), low = tip - (R + tip) * (1 - v ** 2.5) ** 0.52;
    body.push(ring(x, tip * v, 0, R * (1 - v ** 2.3) ** 0.54 + 0.0004, Math.max(0.0004, top - tip * v), Math.max(0.0004, tip * v - low), 40));
  }
  for (let i = 1; i <= 8; i++) body.push(ring(0.715 - i * 0.131875, 0, 0, R, R, R, 40));
  for (let i = 1; i <= 16; i++) {
    const u = i / 16, top = R - 0.034 * u ** 2.2, low = -R + 0.172 * u ** 1.55, mid = (top + low) / 2 + 0.004 * u;
    body.push(ring(-0.34 - 0.66 * u, mid, 0, R * (1 - 0.9 * u ** 1.75), top - mid, mid - low, 40));
  }
  body.push(ring(-1.004, 0.071, 0, 0.0004, 0.0004, 0.0004, 40));
  loft(body, PAINT);
  // the belly, where the wings go through
  loft(Array.from({ length: 15 }, (_, i) => { const u = (i / 14) * 2 - 1, k = Math.max(0.002, (1 - Math.abs(u) ** 2.6) ** 0.6); return ring(0.055 + u * 0.33, -0.066, 0, 0.112 * k, 0.03 * k, 0.07 * k, 30); }), BELLY);

  /** A thin rounded blade, front edge at x. */
  const leaf = (x: number, chord: number, thick: number, place: (px: number, up: number) => number[]): Ring => {
    const top: number[][] = [], low: number[][] = [], n = 13;
    for (let i = 0; i <= n; i++) {
      const u = (1 - Math.cos((i / n) * Math.PI)) / 2, h = thick * 5 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4);
      top.push([...place(x - chord * u, h), u]); if (i > 0 && i < n) low.push([...place(x - chord * u, -h * 0.75), -u]);
    }
    return [...top, ...low.reverse()];
  };
  for (const s of [1, -1]) {
    const flat = (z: number, y: number) => (px: number, up: number) => [px, y + up, z * s];
    // the wing: straight back edge near the body, then swept, and the tip bends up
    const wing: [number, number, number, number, number][] = [[0.335, 0.5, 0.058, 0.04, -0.074], [0.29, 0.45, 0.054, 0.115, -0.066], [0.215, 0.37, 0.044, 0.23, -0.054], [0.13, 0.283, 0.033, 0.36, -0.041], [0.03, 0.235, 0.026, 0.51, -0.026], [-0.075, 0.186, 0.02, 0.67, -0.009], [-0.17, 0.142, 0.015, 0.81, 0.007], [-0.255, 0.104, 0.011, 0.93, 0.022]];
    loft([...wing.map(([x, c, h, z, y]) => leaf(x, c, h, flat(z, y))),
      ...[[-0.276, 0.092, 0.01, 0.958, 0.029], [-0.3, 0.08, 0.009, 0.98, 0.046], [-0.33, 0.066, 0.008, 0.994, 0.075], [-0.372, 0.048, 0.007, 1.004, 0.122], [-0.405, 0.032, 0.006, 1.009, 0.15], [-0.43, 0.001, 0.0005, 1.01, 0.155]].map(([x, c, h, z, y]) => leaf(x!, c!, h!, (px, up) => [px, y! + up * 0.35, (z! - up) * s]))], WING);
    loft(([[-0.7, 0.21, 0.02, 0.012, 0.062], [-0.735, 0.19, 0.018, 0.07, 0.068], [-0.845, 0.118, 0.011, 0.26, 0.088], [-0.895, 0.085, 0.008, 0.35, 0.098], [-0.915, 0.06, 0.006, 0.363, 0.1], [-0.96, 0.001, 0.0005, 0.368, 0.1]] as const).map(([x, c, h, z, y]) => leaf(x, c, h, flat(z, y))), WING);
    // covers of the flap rails
    for (const [x, z, y, l] of [[-0.09, 0.27, -0.066, 0.12], [-0.135, 0.5, -0.042, 0.11], [-0.2, 0.69, -0.022, 0.09]] as const)
      loft([0.0004, 0.6, 0.95, 1, 0.9, 0.6, 0.0004].map((k, i) => ring(x + l - (i / 6) * l * 2, y - 0.004 * i, z * s, 0.0085 * k, 0.013 * k, 0.013 * k, 10)), WING);
    // engine: bright lip, dark mouth with the fan, then the hot end
    const ez = 0.318 * s, ey = -0.136;
    loft(([[0.372, 0.064], [0.386, 0.068], [0.388, 0.073], [0.376, 0.0785]] as const).map(([x, r]) => ring(x, ey, ez, r * 0.9, r * 0.9, r * 0.9, 32)), METAL);
    loft(([[0.376, 0.0785], [0.34, 0.084], [0.28, 0.0855], [0.21, 0.082], [0.15, 0.073], [0.118, 0.066], [0.117, 0.058]] as const).map(([x, r]) => ring(x, ey, ez, r * 0.9, r * 0.9, r * 0.9, 32)), NACELLE);
    loft(([[0.374, 0.0645], [0.33, 0.063], [0.322, 0.0005]] as const).map(([x, r]) => ring(x, ey, ez, r * 0.9, r * 0.9, r * 0.9, 32)), FAN, true);
    loft(([[0.322, 0.02], [0.34, 0.014], [0.352, 0.0005]] as const).map(([x, r]) => ring(x, ey, ez, r * 0.9, r * 0.9, r * 0.9, 16)), STRUT);
    loft(([[0.15, 0.05], [0.1, 0.045], [0.066, 0.034], [0.064, 0.02], [0.02, 0.0005]] as const).map(([x, r]) => ring(x, ey, ez, r * 0.9, r * 0.9, r * 0.9, 24)), METAL);
    loft(([[0.3, 0.002], [0.25, 0.009], [0.14, 0.01], [0.04, 0.007], [-0.02, 0.002]] as const).map(([x, r], i) => ring(x, -0.066 - i * 0.002, ez, r, 0.018, 0.022, 12)), NACELLE);
    // wheels in pairs
    for (const o of [-0.016, 0.016]) {
      const z = 0.118 * s + o;
      loft([[-0.0105, 0.016], [-0.0105, 0.027], [-0.006, 0.031], [0.006, 0.031], [0.0105, 0.027], [0.0105, 0.016]].map(([d, r]) => disc(-0.05, -0.236, z + d!, r!)), TYRE);
      for (const d of [-0.0085, 0.0085]) loft([disc(-0.05, -0.236, z + d, 0.0168), disc(-0.05, -0.236, z + d * 1.02, 0.0004)], STRUT, false);
    }
    loft([ring(-0.058, -0.16, 0.118 * s, 0.008, 0.07, 0.075, 10), ring(-0.042, -0.16, 0.118 * s, 0.008, 0.07, 0.075, 10)], STRUT);
    loft([0, 1, 2, 3, 4].map((i) => { const a = (i / 4) * Math.PI; return ring(-0.268 + Math.cos(a) * 0.015, 0.024, 0.953 * s, Math.sin(a) * 0.009 + 0.0003, Math.sin(a) * 0.009 + 0.0003, undefined, 10); }), s > 0 ? GREEN : RED);
  }
  for (const o of [0.014, -0.014]) {
    loft([[-0.008, 0.012], [-0.008, 0.02], [-0.004, 0.0235], [0.004, 0.0235], [0.008, 0.02], [0.008, 0.012]].map(([d, r]) => disc(0.69, -0.2435, o + d!, r!)), TYRE);
    for (const d of [-0.0065, 0.0065]) loft([disc(0.69, -0.2435, o + d, 0.0126), disc(0.69, -0.2435, o + d * 1.02, 0.0004)], STRUT);
  }
  loft([ring(0.683, -0.165, 0, 0.007, 0.07, 0.075, 10), ring(0.697, -0.165, 0, 0.007, 0.07, 0.075, 10)], STRUT);
  // the fin, with its long low foot
  const up = (y: number) => (px: number, side: number) => [px, y, side];
  loft(([[-0.46, 0.5, 0.006, 0.098], [-0.565, 0.39, 0.014, 0.122], [-0.625, 0.325, 0.017, 0.15], [-0.7, 0.265, 0.016, 0.23], [-0.79, 0.198, 0.012, 0.335], [-0.872, 0.138, 0.009, 0.432], [-0.892, 0.115, 0.007, 0.447], [-0.93, 0.001, 0.0005, 0.452]] as const).map(([x, c, h, y]) => leaf(x, c, h, up(y))), FIN);
  return { P: new Float32Array(P), N: new Float32Array(N), M: new Float32Array(M), I: new Uint16Array(I) };
}

const VERT = `attribute vec3 p,n;attribute vec2 m;uniform mat3 r;uniform float s,g;varying vec3 P,N,V;varying vec2 K;
void main(){vec3 q=p;float k=1.;if(p.y<-.085&&((m.x>4.5&&m.x<5.5)||(m.x>5.5&&m.x<6.5&&abs(p.z)<.2))){q.y=mix(-.07,q.y,g);q.xz=mix(vec2(q.x,q.z*.3),q.xz,g);}
P=p;N=r*n;K=m;V=r*q;gl_Position=vec4(V.xy*s,-V.z*.3,1.-V.z*.07);}`;
const FRAG = `precision highp float;varying vec3 P,N,V;varying vec2 K;uniform vec3 c;uniform sampler2D t;uniform float px;
float band(float v,float lo,float hi,float e){return smoothstep(lo-e,lo+e,v)*(1.-smoothstep(hi-e,hi+e,v));}
float line(float v,float at,float e){return 1.-smoothstep(.0012,.0012+e,abs(v-at));}
// a dark room with a long soft light above and a small one in front
vec3 room(vec3 d){float a=smoothstep(.25,.95,d.y+.25*d.z)*smoothstep(1.1,.2,abs(d.x+.15));float b=smoothstep(.75,.98,dot(d,normalize(vec3(-.5,.25,.83))));
return vec3(.055,.06,.07)+vec3(.95,.97,1.)*(a*.95+b*.35)+vec3(.16,.17,.19)*smoothstep(-.1,-.9,d.y);}
void main(){vec3 n=normalize(N);float e=px*.8,mat=K.x;
if(mat>6.5&&mat<8.5){gl_FragColor=vec4(mat<7.5?vec3(.2,1.,.55):vec3(1.,.22,.2),1.);return;}
vec3 b=vec3(.93,.94,.955);float rough=.55,f0=.045,ao=1.;
if(mat<.5){
 float cab=band(P.y,.014,.036,e*.9)*band(P.x,-.63,.735,e)*band(fract(P.x*31.),.27,.73,min(.3,31.*e));
 cab*=1.-max(band(P.x,.60,.645,e),max(band(P.x,.085,.15,e),band(P.x,-.52,-.478,e)));
 float side=step(.02,abs(P.z));
 float glass=band(P.x,.852+(P.y-.02)*-.35,.93-(P.y-.018)*.95,e)*band(P.y,.016,.056,e);
 glass*=1.-.9*max(line(P.x+.35*P.y,.886,e*.6),line(P.x+.55*P.y,.915,e*.6));
 glass*=1.-band(P.z,-.004,.004,e*.5);
 float door=0.;for(int i=0;i<4;i++){float x=i==0?.775:i==1?.135:i==2?.1:-.69;float h=i==0||i==3?.021:.011;float a=band(P.x,x-h,x+h,e*.4)*band(P.y,i==0||i==3?-.045:-.012,.052,e*.4);float d=band(P.x,x-h+.004,x+h-.004,e*.4)*band(P.y,(i==0||i==3?-.045:-.012)+.004,.048,e*.4);door=max(door,a-d);}
 b=mix(b,vec3(.60,.62,.66),smoothstep(-.062,-.078,P.y)*.55);
 b=mix(b,vec3(.35,.37,.42),door*.45*side);
 b*=1.-.1*(line(P.x,.64,e*.5)+line(P.x,.37,e*.5)+line(P.x,-.3,e*.5)+line(P.x,-.72,e*.5));
 b=mix(b,vec3(.035,.045,.06),max(cab*.9*side,glass));rough=mix(rough,.1,max(glass,cab*.6));
 ao=1.-.5*band(P.x,-.16,.3,.06)*smoothstep(.0,-.1,P.y);b=mix(b,vec3(.25),step(P.x,-.985));
}else if(mat<1.5){float u=abs(K.y),z=abs(P.z),top=step(0.,K.y);b=mix(vec3(.64,.655,.68),vec3(.76,.775,.8),top);
 if(z<.94&&P.x>-.62){float l=line(u,.72,e*5.)*step(.13,z);l=max(l,line(u,.13,e*5.)*step(.13,z));float cuts=0.;for(int i=0;i<4;i++){float q=i==0?.36:i==1?.72:i==2?.55:.9;cuts=max(cuts,line(z,q,e*.8));}l=max(l,cuts*step(.72,u));
  l=max(l,top*band(u,.585,.6,e*4.)*band(z,.2,.72,e)*.7);b*=1.-.38*l;b*=1.-.07*top*band(u,.6,.72,e*4.)*band(z,.2,.72,e);}
 b=mix(b,vec3(.95),(1.-smoothstep(.02,.07,u))*.8);if(z>.965)b=vec3(.93);
 ao=mix(.45,1.,smoothstep(.1,.24,z));if(P.x<-.62)ao=mix(.55,1.,smoothstep(.02,.1,z));if(top<.5)ao*=.72;rough=.42;}
else if(mat<2.5){vec2 u=(P.xy-vec2(-.818,.285))/.2+.5;float q=u.x<0.||u.x>1.||u.y<0.||u.y>1.?0.:texture2D(t,vec2(u.x,1.-u.y)).r;
 b=mix(c,vec3(1.),q);b*=1.-.28*line(abs(K.y),.68,e*4.);ao=mix(.72,1.,smoothstep(.1,.2,P.y));f0=.05;rough=.4;}
else if(mat<3.5){b=vec3(.92,.93,.945);b*=1.-.22*max(line(P.x,.3,e*.6),line(P.x,.19,e*.6));ao=mix(1.,.62,smoothstep(-.09,-.06,P.y));}
else if(mat<4.5){vec2 q=P.yz-vec2(-.136,sign(P.z)*.318);float a=atan(q.y,q.x);b=vec3(.05,.055,.065)*(1.+1.4*abs(sin(a*9.+length(q)*40.)));rough=.5;ao=.8;}
else if(mat<5.5){b=vec3(.045);rough=.8;}else if(mat<6.5){b=vec3(.62,.64,.67);rough=.35;f0=.25;ao=.85;}
else if(mat<9.5){b=vec3(.42,.43,.46);f0=.62;rough=.2;}
else{b=vec3(.70,.715,.745);ao=.72;}
b*=b;
float key=max(dot(n,normalize(vec3(-.28,.86,.5))),0.),wrap=.5+.5*dot(n,normalize(vec3(.1,.55,.8)));
float sky=.5+.5*n.y;
vec3 v=vec3(0.,0.,1.),h=reflect(-v,n);float fr=f0+(1.-f0)*pow(1.-max(n.z,0.),5.)*(1.-rough*.6);
vec3 o=b*(key*.82+wrap*wrap*.33+mix(.03,.1,sky))*ao;
o+=room(h)*fr*ao*(1.-rough*.35);
o+=pow(max(dot(n,normalize(vec3(-.14,.5,.86))),0.),mix(160.,18.,rough))*mix(.5,.06,rough)*ao;
if(mat>1.5&&mat<2.5)o+=b*.16;
o=o/(1.+max(o-.6,0.)*.5);
gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(.4545)),1.);}`;

const hex = (c: string) => {
  const g = document.createElement("canvas").getContext("2d")!;
  g.fillStyle = c; g.fillRect(0, 0, 1, 1);
  const d = g.getImageData(0, 0, 1, 1).data;
  return [d[0]! / 255, d[1]! / 255, d[2]! / 255] as const;
};

function makePlane(canvas: HTMLCanvasElement, color: string, mark: string) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  const m = buildPlane();
  const put = (name: string, data: Float32Array, size: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
  };
  put("p", m.P, 3); put("n", m.N, 3); put("m", m.M, 2);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW);
  const pic = document.createElement("canvas"); pic.width = pic.height = 128;
  const g = pic.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, 128, 128); g.scale(128 / 24, 128 / 24); g.fillStyle = "#fff"; g.fill(new Path2D(mark));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const u = (n: string) => gl.getUniformLocation(pr, n);
  const U = { r: u("r"), s: u("s"), g: u("g"), c: u("c"), px: u("px") };
  gl.enable(gl.DEPTH_TEST); gl.uniform3fv(U.c, hex(color));
  return {
    /** roll: 0 from the side, 90 from above. turn: nose up, both in radians. */
    draw(roll: number, turn: number, half: number, box: number, gear: number) {
      const w = canvas.width; gl.viewport(0, 0, w, w); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const c = Math.cos(turn), s = Math.sin(turn), d = Math.cos(roll), e = Math.sin(roll);
      // turn(z) * roll(x), by columns
      gl.uniformMatrix3fv(U.r, false, [c, s, 0, -s * d, c * d, e, s * e, -c * e, d]);
      gl.uniform1f(U.s, (half * 2) / box); gl.uniform1f(U.g, gear); gl.uniform1f(U.px, box / (half * w));
      gl.drawElements(gl.TRIANGLES, m.I.length, gl.UNSIGNED_SHORT, 0);
    },
    end: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/* ---------- sound ---------- */

let air: AudioContext | null = null;
function noise(kind: "tyres" | "chime" | "done") {
  try {
    air ??= new AudioContext();
    if (air.state !== "running") { void air.resume(); if (!navigator.userActivation?.hasBeenActive) return; }
    const a = air, t = a.currentTime + 0.02;
    if (kind === "tyres") {
      const b = a.createBuffer(1, a.sampleRate * 1.4, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      for (const [f, q, v, l] of [[1900, 5, 0.1, 0.16], [170, 0.7, 0.28, 1.3]] as const) {
        const s = a.createBufferSource(), w = a.createBiquadFilter(), g = a.createGain();
        s.buffer = b; w.type = "bandpass"; w.frequency.value = f; w.Q.value = q;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0005, t + l);
        s.connect(w).connect(g).connect(a.destination); s.start(t); s.stop(t + l);
      }
      return;
    }
    (kind === "chime" ? [659.3, 523.3] : [784, 1046.5]).forEach((f, i) => {
      const s = a.createOscillator(), g = a.createGain(), at = t + i * (kind === "chime" ? 0.34 : 0.1);
      s.frequency.value = f;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.08, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0004, at + 1);
      s.connect(g).connect(a.destination); s.start(at); s.stop(at + 1.05);
    });
  } catch { /* no sound then */ }
}

/* ---------- look ---------- */

const CSS = `
.tdn{--tdn-bg:#232323;--tdn-ink:#fff;--tdn-dim:#9a9a9a;--tdn-line:#ffffff1a;position:relative;width:100%;max-width:460px;margin-inline:auto;container-type:inline-size;font-family:inherit;font-size:14px;line-height:20px;-webkit-font-smoothing:antialiased}
.tdn[data-light]{--tdn-bg:#fff;--tdn-ink:#111;--tdn-dim:#74747a;--tdn-line:#0000001a}
.tdn-v{width:100%}
.tdn-c{position:relative;height:244px;border-radius:26px;overflow:hidden;background:var(--tdn-bg);color:var(--tdn-ink);box-shadow:inset 0 0 0 1px var(--tdn-line)}
.tdn[data-light] .tdn-c{box-shadow:inset 0 0 0 1px var(--tdn-line),0 1px 2px #0000000a,0 12px 32px -12px #0000001f}
.tdn-c *{box-sizing:border-box}
.tdn-a{position:absolute;white-space:nowrap}
.tdn-h{left:20px;top:20px;display:flex;align-items:center;gap:7px;font-weight:500}
.tdn-h i{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center}
.tdn-h svg{width:15px;height:15px;fill:#fff}
.tdn-h span,.tdn-d{color:var(--tdn-dim);font-weight:400}
.tdn-g{right:20px;top:20px;display:grid;grid-template-columns:repeat(3,auto);column-gap:21px}
.tdn-g b{display:block;font-weight:500;margin-top:1px}
.tdn-l{left:21px;top:42px;color:var(--tdn-dim)}
.tdn-t{left:21px;top:73px;font-size:25px;line-height:30px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums;transform-origin:0 50%}
.tdn-o{left:21px;top:80px}
.tdn-p{bottom:19px;line-height:21px}
.tdn-p b{font-weight:600}
.tdn-p span{color:var(--tdn-dim);margin-inline:6px}
.tdn-p small{display:block;font-size:14px;color:var(--tdn-dim)}
.tdn-s{position:absolute;inset:0}
.tdn-s canvas{position:absolute;left:0;top:0}
.tdn-s>canvas:first-child{width:100%;top:84px}
.tdn-b{position:absolute;inset:84px 0 auto;height:80px;color:#1a1000;background:#ffa31f;display:none}
.tdn-b>i{position:absolute;inset:0;background:#05d467}
.tdn-b .tdn-k{left:21px;top:11px;font-weight:600;font-size:13.5px;opacity:.78}
.tdn-b .tdn-n{left:20px;top:33px;font-size:30px;line-height:36px;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:#0b0700}
.tdn-r{position:absolute;inset:0 0 0 41%;-webkit-mask:linear-gradient(90deg,#0000 0,#000 30%,#000 82%,#0008);mask:linear-gradient(90deg,#0000 0,#000 30%,#000 82%,#0008)}
.tdn-r>div,.tdn-y{position:absolute;right:23px;top:14px;width:52px;height:52px;border-radius:50%;background:#050505;display:grid;place-items:center;color:#fff}
.tdn-r svg{width:31px;height:31px}
.tdn-y svg{width:30px;height:30px}
.tdn-q{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@container (max-width:419px){.tdn-h span{display:none}.tdn-g{column-gap:16px}}
@container (max-width:359px){.tdn-c{font-size:13px}.tdn-g{column-gap:13px}.tdn-p small{font-size:13px}}
`;

const BAG = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M9 6V4.9C9 4.1 9.6 3.5 10.400 3.500h3.200c.8 0 1.400.6 1.400 1.400V6h-1.500V5h-3v1z" /><path d="M4.600 6.800h1.500v12.400H4.600C3.700 19.200 3 18.500 3 17.600V8.400c0-.9.700-1.600 1.600-1.600zM7.400 6.800h9.200v12.400H7.400zM17.900 6.800h1.500c.9 0 1.600.7 1.600 1.600v9.200c0 .9-.7 1.600-1.600 1.600h-1.500z" />
  </svg>
);

const MARK = "M3 14.500C8 15.600 12.300 13 14.800 6.500c.8 2.700 2.900 4 6.200 4.300C18.700 17.200 11.300 20.600 3 14.500z";

/** A flight on one card: it takes off, flies the way, touches down, and waits at the belt with you. */
export function Touchdown({
  flight, phase = "departs", progress = 0.5, play = false, loop = false, color = "#d3121a", mark = MARK, trail = "#2f7bff", light = false, sound = false, onPhase, className,
}: TouchdownProps) {
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef<number | null>(null);
  const live = useRef({ flight, phase, progress, play, loop, sound, onPhase, light, trail });
  const wake = useRef<() => void>(() => {});
  const status = flight.status ?? "On time";

  useEffect(() => { live.current = { flight, phase, progress, play, loop, sound, onPhase, light, trail }; wake.current(); });

  useEffect(() => {
    const el = root.current!, $ = <T extends Element = HTMLElement>(q: string) => el.querySelector<T & HTMLElement>(q)!;
    const card = $(".tdn-c"), view = $(".tdn-v"), stage = $(".tdn-s"), flat = $<HTMLCanvasElement>(".tdn-s canvas");
    const labels = [...el.querySelectorAll<HTMLElement>(".tdn-l")], times = [...el.querySelectorAll<HTMLElement>(".tdn-t")], on = $(".tdn-o");
    const band = $(".tdn-b"), green = $(".tdn-b>i"), count = [...el.querySelectorAll<HTMLElement>(".tdn-n")], bags = [...el.querySelectorAll<HTMLElement>(".tdn-r>div")];
    const tick = $(".tdn-y"), tickLine = $<SVGPathElement>(".tdn-y path"), told = $(".tdn-q");
    const g = flat.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    // The plane gets a fresh canvas each time: one that was closed, or taken away by the browser, never draws again.
    let craft!: HTMLCanvasElement, plane: ReturnType<typeof makePlane> = null, lost = false, gone = false;
    const build = () => {
      craft?.remove(); lost = false;
      const c = craft = document.createElement("canvas");
      plane = makePlane(c, color, mark);
      if (plane) stage.append(c);
      c.addEventListener("webglcontextlost", () => { if (craft === c && !gone) { plane = null; lost = true; c.remove(); } });
    };
    build();
    const BOX = 150, TOP = 84, STRIP = 124;
    let W = 0, unit = 14, D = 2, size: number[] = [], lab = 0, raf = 0, last = 0, seen = true, from = -1, rate = 1, said: TouchdownPhase | null = null, was = -1, hold = 0;

    // one soft ball of smoke, drawn many times
    const puff = document.createElement("canvas"); puff.width = puff.height = 64;
    {
      const q = puff.getContext("2d")!;
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4, d = 21 * Math.sqrt(i / 46), x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d, s = 3.5 + ((i * 13) % 7), r = q.createRadialGradient(x, y, 0, x, y, s);
        r.addColorStop(0, `rgba(255,255,255,${0.2 + ((i * 5) % 7) / 16})`); r.addColorStop(1, "#fff0"); q.fillStyle = r; q.fillRect(0, 0, 64, 64);
      }
    }

    const show = (e: HTMLElement, v: number, move = "") => {
      e.style.opacity = String(v); e.style.visibility = v < 0.01 ? "hidden" : "visible";
      e.style.filter = v > 0.99 || v < 0.01 ? "" : `blur(${((1 - v) * 6).toFixed(2)}px)`; e.style.transform = move;
    };
    const fit = () => { craft.width = craft.height = Math.round(BOX * D * 2); craft.style.width = craft.style.height = `${BOX}px`; };
    const measure = () => {
      W = card.clientWidth; unit = parseFloat(getComputedStyle(card).fontSize);
      D = Math.min(3, Math.max(2, devicePixelRatio || 1));
      flat.width = Math.round(W * D); flat.height = Math.round(STRIP * D); flat.style.height = `${STRIP}px`;
      fit();
      size = times.map((t) => t.offsetWidth); lab = labels[2]!.offsetWidth;
    };

    const draw = (T: number) => {
      const L = live.current, f = L.flight, ink = L.light ? "0,0,0" : "255,255,255";
      /* the way */
      const up = ramp(T, 2.35, 3.25) * (1 - ramp(T, 9.1, 10)), base = 169, x0 = 20, x1 = W - 20, rise = 35 * up;
      const p = along(WAY, T), half = Math.min(48, W * 0.125) * mix(1, 0.56, ramp(T, 2.35, 3.25) * (1 - ramp(T, 9.1, 10.1)));
      const px = mix(x0 + 50, x1 - 46, p), yAt = (x: number) => { const u = clamp((x - x0) / (x1 - x0)); return base - rise * 4 * u * (1 - u); };
      const slope = Math.atan2(yAt(px + 1) - yAt(px - 1), 2);
      g.setTransform(D, 0, 0, D, 0, -TOP * D); g.clearRect(0, TOP, W, STRIP);
      const tail = px - half * 0.95, nose = px + half * mix(-1, 1.12, up);
      const path = (a: number, b: number, dy: number) => { g.beginPath(); for (let x = a; ; x = Math.min(b, x + 4)) { const y = yAt(x) + dy * up; if (x === a) g.moveTo(x, y); else g.lineTo(x, y); if (x >= b) break; } };
      const blue = ramp(T, 2.75, 3.2) * (1 - ramp(T, 9.35, 9.9));
      g.lineCap = "round";
      // light falling from the blue line on the card, and the shadow of the line
      if (up > 0.02 && tail > x0) {
        const deep = (d: number) => { g.beginPath(); for (let x = x0; x < tail + 4; x += 4) { const u = (Math.min(x, tail) - x0) / (x1 - x0); g.lineTo(Math.min(x, tail), yAt(x) + d * (0.45 + 2.2 * u * (1 - u))); } };
        g.lineCap = "butt"; g.strokeStyle = L.trail; g.lineWidth = 3;
        for (let i = 0; i < 16; i++) { g.globalAlpha = 0.13 * (1 - i / 18) * blue * up; deep(1 + i * 1.45); g.stroke(); }
        g.strokeStyle = "#000";
        for (const [w, o] of [[5, 0.07], [3, 0.12], [1.4, 0.2]] as const) { g.globalAlpha = (L.light ? 0.3 : 1) * o * up; g.lineWidth = w; deep(25); g.stroke(); }
        g.globalAlpha = 1; g.lineCap = "round";
      }
      // dashes of the runway turn to the dots of the way
      const step = mix(36, 7, ramp(T, 2.7, 3.15) * (1 - ramp(T, 9.3, 9.8))), dash = mix(18, 0.01, up), thick = mix(2.4, 2.1, up);
      g.lineWidth = thick; g.strokeStyle = `rgba(${ink},${L.light ? 0.28 : 0.45})`;
      g.setLineDash([dash, step - dash]); g.lineDashOffset = 0;
      const gap = blue > 0.5 ? nose : mix(-12, nose, blue * 2);
      if (gap < W + 12) { path(gap < 0 ? -12 : x0 + Math.ceil((gap - x0) / step) * step, W + 12 * (1 - up) - 20 * up, 0); g.stroke(); }
      g.setLineDash([]);
      if (blue > 0.01 && tail > x0) {
        g.globalAlpha = blue; g.strokeStyle = L.trail; g.lineWidth = mix(2.4, 2.1, up);
        g.setLineDash(up < 0.97 ? [mix(18, 40, up), mix(18, 0, clamp(up * 1.6))] : []); path(mix(-12, x0, up), tail, 0); g.stroke(); g.setLineDash([]);
        g.fillStyle = L.trail; g.beginPath(); g.arc(x0, yAt(x0), 4.2 * up, 0, 7); g.fill(); g.globalAlpha = 1;
      }
      if (up > 0.01) { g.fillStyle = `rgba(${ink},.5)`; g.beginPath(); g.arc(x1, base, 3.6 * up, 0, 7); g.fill(); }
      /* smoke where the tyres meet the ground */
      if (T > 10.42 && T < 13) for (let i = 0; i < 64; i++) {
        const b = 10.44 + i * 0.017, age = T - b; if (age < 0) break;
        const life = 1 + ((i * 7) % 11) / 9, k = age / life; if (k >= 1) continue;
        const bx = mix(x0 + 50, x1 - 46, along(WAY, b)) - 3 - (1 - Math.exp(-age * 1.9)) * (14 + ((i * 5) % 13) * 8), by = base - 3 - ((i * 3) % 7) * 1.5 * Math.sqrt(k), r = 2.5 + (5 + ((i * 11) % 6)) * Math.sqrt(k);
        g.globalAlpha = (1 - k) ** 1.4 * 0.5 * Math.min(1, age * 9); g.save(); g.translate(bx, by); g.scale(1.5, 1); g.rotate(i * 1.9 + age); g.drawImage(puff, -r, -r, r * 2, r * 2); g.restore();
      }
      g.globalAlpha = 1;
      /* the plane */
      const lift = ramp(T, 1.75, 2.35) * (1 - ramp(T, 2.7, 3.2)), flare = ramp(T, 9.6, 10.2) * (1 - ramp(T, 10.4, 10.9));
      const roll = mix(0.05, 1.4, up), turn = -slope * up + lift * 0.13 + flare * 0.06, high = lift * 3 + flare * 2 + (T > 9 && T < 10.42 ? 7 * (1 - ramp(T, 9.5, 10.42)) : 0);
      const cy = mix(base - half * 0.262 - high, yAt(px), up);
      const gear = T < 6 ? 1 - ramp(T, 2.35, 2.8) : ramp(T, 9.3, 9.8);
      if (plane) {
        plane.draw(roll, turn, half, BOX, gear);
        craft.style.transform = `translate(${(px - BOX / 2).toFixed(2)}px,${(cy - BOX / 2).toFixed(2)}px)`;
        craft.style.filter = `drop-shadow(${(7 * up).toFixed(1)}px ${mix(1.5 + high, 19, up).toFixed(1)}px ${mix(2.2, 4, up).toFixed(1)}px rgba(0,0,0,${L.light ? mix(0.3, 0.28, up) : 0.62}))`;
      } else { g.fillStyle = L.light ? "#333" : "#fff"; g.beginPath(); g.ellipse(px, cy, half, half * 0.13, slope * up, 0, 7); g.fill(); }

      /* the words */
      const a = 1 - ramp(T, 2.1, 2.35), c = ramp(T, 10.5, 10.8), b = ramp(T, 2.3, 2.55) * (1 - ramp(T, 10.3, 10.55));
      const left = Math.max(0, Math.round((f.minutes * along(LEFT, T) / 665) / 5) * 5), txt = `${Math.floor(left / 60)}h ${String(left % 60).padStart(2, "0")}m`;
      if (times[1]!.textContent !== txt) { times[1]!.textContent = txt; size[1] = times[1]!.offsetWidth; }
      const small = ramp(T, 12.75, 13.3);
      [a, b, c].forEach((v, i) => { show(labels[i]!, v, `translateY(${(i === 0 ? v - 1 : 1 - v) * 4}px)`); });
      show(times[0]!, a); show(times[1]!, b);
      show(times[2]!, c, `translate(${(lab + 4) * small}px,${-36 * small}px) scale(${mix(1, unit / 25, small)})`);
      times[2]!.style.color = small > 0.01 ? `color-mix(in srgb,var(--tdn-dim) ${small * 100}%,var(--tdn-ink))` : "";
      times[2]!.style.fontWeight = String(Math.round(mix(600, 400, small)));
      const wide = T < 6 ? mix(size[0]!, size[1]!, ramp(T, 2.15, 2.5)) : mix(size[1]!, size[2]!, ramp(T, 10.35, 10.75));
      show(on, 1 - ramp(T, 12.7, 12.95), `translateX(${(wide + 8).toFixed(1)}px)`);

      /* the belt */
      const sweep = clamp((T - 12.85) / 1.05), edge = mix(-2, 128, sweep * sweep * (3 - 2 * sweep) * 0.5 + sweep * 0.5);
      const cut = (e: number) => `linear-gradient(90deg,#000 ${e - 26}%,#0000 ${e}%)`, mask = (n: HTMLElement, v: string) => { n.style.setProperty("-webkit-mask-image", v); n.style.setProperty("mask-image", v); };
      band.style.display = sweep > 0 ? "block" : "none";
      mask(band, sweep >= 1 ? "none" : cut(edge));
      stage.style.visibility = sweep >= 1 ? "hidden" : "visible";
      mask(stage, sweep > 0 ? `linear-gradient(90deg,#0000 ${edge - 6}%,#000 ${edge + 8}%)` : "none");
      const arrived = clamp((T - 17.62) / 0.62), gEdge = mix(100, -26, ease(arrived));
      green.style.visibility = arrived > 0 ? "visible" : "hidden"; mask(green, arrived >= 1 ? "none" : `linear-gradient(90deg,#0000 ${gEdge}%,#000 ${gEdge + 24}%)`);
      const word = ramp(T, 17.75, 18.1); show(count[0]!, 1 - ramp(T, 17.65, 17.85)); show(count[1]!, word);
      // bag 0 is the last one, and it stops at the end of the belt
      const belt = T < LAST - 0.5 ? (LAST - 0.25 - T) / BEAT : (0.25 / BEAT) * (1 - clamp((T - LAST + 0.5) / 0.5)) ** 2;
      bags.forEach((n, i) => { const x = (belt - i) * 62, far = x > band.clientWidth * 0.62 || x < -90; n.style.visibility = far || T > 17.9 ? "hidden" : "visible"; n.style.transform = `translateX(${(-x).toFixed(2)}px)`; });
      const ok = ramp(T, 17.62, 17.8); show(tick, ok); tick.style.filter = ""; tick.style.transform = `scale(${1 + 0.06 * Math.sin(Math.PI * clamp((T - 17.65) / 0.4))})`;
      tickLine.style.strokeDashoffset = String(1 - out((T - 17.78) / 0.35));

      const now = phaseOf(T);
      if (now !== said) { if (said !== null) L.onPhase?.(now); said = now; told.textContent = say(f, now); el.dataset.now = now; }
      if (L.sound && was >= 0 && T > was && T - was < 0.3) for (const [at, n] of [[10.43, "tyres"], [12.95, "chime"], [17.8, "done"]] as const) if (was < at && T >= at) noise(n);
      was = T;
    };

    const goal = () => { const L = live.current; return L.play ? END : L.phase === "air" ? mix(AIR[0], AIR[1], clamp(L.progress)) : REST[L.phase]; };
    const frame = (t: number) => {
      raf = 0;
      const L = live.current, dt = Math.min(0.06, last ? (t - last) / 1000 : 0), to = goal(); last = t;
      let T = clock.current ?? (L.play ? 0 : to);
      if (still.matches) {
        // no motion: five still pictures, or just the one asked for
        if (L.play) { hold += dt; const i = Math.floor(hold / 2.6); T = [0.4, 6.2, 12.4, 14.4, 19][L.loop ? i % 5 : Math.min(4, i)]!; } else T = to;
      } else {
        if (to !== from) { from = to; rate = L.play ? 1 : Math.max(1, Math.abs(to - T) / (to > T ? 3.2 : 1.6)); }
        if (T < to) T = Math.min(to, T + dt * rate); else if (T > to) T = Math.max(to, T - dt * rate);
        if (L.play && T >= END && L.loop) T = 0;
        // while the bags are out the belt keeps going round
        if (!L.play && L.phase === "bags" && T >= REST.bags) T -= BEAT;
      }
      clock.current = T; draw(T);
      const busy = still.matches ? L.play && (L.loop || hold < 12) : T !== to || (L.play && L.loop) || L.phase === "bags";
      if (busy && seen) raf = requestAnimationFrame(frame); else last = 0;
    };
    const go = () => { if (!raf && seen) { last = 0; raf = requestAnimationFrame(frame); } };
    wake.current = go;
    measure(); clock.current ??= live.current.play ? 0 : goal(); draw(clock.current); go();
    const ro = new ResizeObserver(() => { if (card.clientWidth !== W) { measure(); draw(clock.current ?? 0); } }); ro.observe(view);
    const io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; if (seen && lost) { build(); fit(); draw(clock.current ?? 0); } if (seen) go(); }); io.observe(el);
    void document.fonts?.ready.then(() => { if (!gone) { measure(); draw(clock.current ?? 0); } });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); wake.current = () => {}; gone = true; craft.remove(); plane?.end(); };
  }, [color, mark]);

  return (
    <div ref={root} className={`tdn${className ? ` ${className}` : ""}`} data-light={light || undefined} role="group" aria-label={`${flight.airline} ${flight.code}, ${flight.from.city} to ${flight.to.city}`}>
      <style href="touchdown" precedence="medium">{CSS}</style>
      <p className="tdn-q" role="status" />
      <div className="tdn-v" aria-hidden="true">
        <div className="tdn-c">
          <div className="tdn-a tdn-h"><i style={{ background: color }}><svg viewBox="0 0 24 24"><path d={mark} /></svg></i>{flight.code}<span>{flight.airline}</span></div>
          <div className="tdn-a tdn-g">
            {([["Terminal", flight.terminal], ["Gate", flight.gate], ["Bags", `Belt ${flight.belt}`]] as const).map(([k, v]) => <div key={k}><span className="tdn-d">{k}</span><b>{v}</b></div>)}
          </div>
          <div className="tdn-a tdn-l">Departs at</div><div className="tdn-a tdn-l">Lands in</div><div className="tdn-a tdn-l">Landed at</div>
          <div className="tdn-a tdn-p" style={{ left: 21 }}><b>{flight.from.code}</b><span>{flight.from.city}</span><small>{flight.from.time}</small></div>
          <div className="tdn-a tdn-p" style={{ right: 20, textAlign: "right" }}><span>{flight.to.city}</span><b>{flight.to.code}</b><small>{flight.to.time}</small></div>
          <div className="tdn-a tdn-t">{flight.from.time}</div><div className="tdn-a tdn-t" /><div className="tdn-a tdn-t">{flight.to.time}</div>
          <div className="tdn-a tdn-o">{status}</div>
          <div className="tdn-s"><canvas /></div>
          <div className="tdn-b">
            <i />
            <div className="tdn-a tdn-k">Baggage on belt</div>
            <div className="tdn-a tdn-n">{flight.belt}</div><div className="tdn-a tdn-n">Arrived</div>
            <div className="tdn-r">{Array.from({ length: 7 }, (_, i) => <div key={i}>{BAG}</div>)}</div>
            <div className="tdn-y"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5.500 12.600l4.400 4.300 8.600-9" pathLength={1} strokeDasharray="1" /></svg></div>
          </div>
        </div>
      </div>
    </div>
  );
}

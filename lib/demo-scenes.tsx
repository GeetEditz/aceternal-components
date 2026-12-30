/* Pictures for demo pages: a lighthouse to zoom in on, a town map and a wordmark. All drawn here. */

const G = "#f6f1e4";
export function Lighthouse() {
  return (
    <svg viewBox="0 0 1200 1600" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="lh-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d4fd8" /><stop offset=".3" stopColor="#4f8ff5" /><stop offset=".52" stopColor="#ffd2a1" /><stop offset=".62" stopColor="#ff9a5c" /></linearGradient>
        <linearGradient id="lh-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f58a55" /><stop offset=".2" stopColor="#2f6fd6" /><stop offset="1" stopColor="#0b2f86" /></linearGradient>
        <linearGradient id="lh-t" x1="0" x2="1"><stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor="#fdf3e6" /><stop offset="1" stopColor="#d3b7ab" /></linearGradient>
        <linearGradient id="lh-r" x1="0" x2="1"><stop offset="0" stopColor="#f0452e" /><stop offset="1" stopColor="#a81f17" /></linearGradient>
      </defs>
      <rect width="1200" height="1600" fill="url(#lh-s)" />
      <circle cx="905" cy="905" r="92" fill="#fff0cf" />
      <g fill="#fff" opacity=".9"><path d="M40 420c60-50 120-20 150-10 30-50 120-60 160 0 50-10 90 10 100 40H20c0-12 8-24 20-30z" /><path d="M820 300c40-34 84-18 104-8 24-36 84-40 112 0 40-8 64 8 72 30H800c0-8 8-18 20-22z" opacity=".85" /><path d="M700 610c30-20 60-12 74-6 18-26 60-28 80 0 26-4 44 6 50 22H690c0-6 4-12 10-16z" opacity=".7" /></g>
      <path d="M0 975 160 900l110 50 130-70 170 95zM780 975l150-58 120 34 150-66v90z" fill="#a9557a" opacity=".55" />
      <rect y="970" width="1200" height="630" fill="url(#lh-w)" />
      <g fill="#ffe3bd" opacity=".85"><rect x="850" y="990" width="112" height="7" rx="3.500" /><rect x="826" y="1012" width="150" height="8" rx="4" /><rect x="870" y="1036" width="84" height="8" rx="4" /><rect x="840" y="1064" width="150" height="9" rx="4" /><rect x="880" y="1098" width="70" height="9" rx="4" /></g>
      <g fill="#fff" opacity=".22"><rect x="60" y="1040" width="170" height="6" rx="3" /><rect x="210" y="1090" width="120" height="6" rx="3" /><rect x="40" y="1160" width="220" height="8" rx="4" /><rect x="960" y="1190" width="200" height="8" rx="4" /></g>
      {/* boat */}
      <g transform="translate(205 985)"><path d="M-44 26h92l-16 24h-60z" fill="#7d1d15" /><path d="M0-70v92h-46z" fill="#fff" /><path d="M6-54v76h36z" fill="#ffd23f" /><rect x="0" y="-74" width="5" height="102" fill="#4a1b12" /></g>
      {/* rock */}
      <path d="M360 1130 420 1040l70-28 56-8h110l74 18 60 48 70 90 40 40H320z" fill="#3a2b48" /><path d="M420 1040l70-28 56-8 24 60-60 30-40 60-110-24z" fill="#5a4266" /><path d="M656 1004l74 18 60 48-70 10-40 50-46-60z" fill="#4b3759" />
      <path d="M290 1180c60-26 90 10 140-4s70-26 130-8 90 22 150 2 90-8 130 8 80-10 100 4v24H290z" fill="#fff" opacity=".85" />
      {/* tower: the camera looks at 600 760 */}
      <path d="M556 806h88l22 214H534z" fill="url(#lh-t)" /><path d="M551 852h98l5 52H546zM541 956h118l6 56H535z" fill="url(#lh-r)" />
      <g fill="#24407a"><rect x="592" y="826" width="16" height="22" rx="8" /><rect x="590" y="918" width="20" height="27" rx="10" /></g><path d="M584 1020v-40a16 16 0 0 1 32 0v40z" fill="#6b1b13" />
      <path d="M544 800h112l-8 12h-96z" fill="#7a1a12" />
      <rect x="568" y="736" width="64" height="58" fill="#ffe9a8" /><path d="M568 736h64v58h-64z" fill="none" stroke="#7a1a12" strokeWidth="4" /><path d="M589 736v58M611 736v58" stroke="#7a1a12" strokeWidth="2.400" />
      <circle cx="600" cy="764" r="11" fill="#fff" /><circle cx="600" cy="764" r="6" fill="#ffbe2e" />
      <path d="M560 737c4-24 20-38 40-38s36 14 40 38z" fill="url(#lh-r)" /><rect x="597.500" y="682" width="5" height="18" fill="#7a1a12" /><circle cx="600" cy="681" r="5" fill="#ffd23f" />
      {/* the keeper, who has seen you */}
      <g>
        <path d="M578 795v-14c0-4 3-6.500 6-6.500s6 2.500 6 6.500v14z" fill="#ffd23f" /><circle cx="584" cy="769.500" r="4" fill="#e9a87e" /><path d="M579.700 768.200h8.600c0-3.400-2-4.900-4.300-4.900s-4.300 1.500-4.300 4.900z" fill="#1c2f66" /><rect x="578.700" y="767.500" width="10.600" height="1.300" rx=".6" fill="#14224d" /><circle cx="582.600" cy="770" r=".5" fill="#2a1712" /><circle cx="585.600" cy="770" r=".5" fill="#2a1712" /><path d="M582.600 771.500q1.500 1.300 3 0" stroke="#2a1712" strokeWidth=".5" fill="none" strokeLinecap="round" />
        <g style={{ transformBox: "fill-box", transformOrigin: "100% 100%", animation: "lh-wave 1s ease-in-out infinite alternate" }}><path d="M579.500 778.500 573.500 770" stroke="#ffd23f" strokeWidth="3.200" strokeLinecap="round" /><circle cx="572.800" cy="768.800" r="1.700" fill="#e9a87e" /></g>
      </g>
      {/* and the cat */}
      <g fill="#2a1a2e"><path d="M618 795c-.5-6 1.500-9 4.500-9s5.500 3 5 9z" /><circle cx="619.800" cy="784.500" r="3.100" /><path d="M617 783.500l-.2-4 2.400 1.700zM622.500 783.500l.4-4-2.600 1.600z" /><path d="M627 794c4 0 5-3 4-6" stroke="#2a1a2e" strokeWidth="1.400" fill="none" strokeLinecap="round" /></g><circle cx="618.700" cy="784.300" r=".6" fill="#ffd23f" /><circle cx="621" cy="784.300" r=".6" fill="#ffd23f" />
      <g stroke="#7a1a12" strokeWidth="2" fill="none"><path d="M550 782h100" /><path d="M552 782v18M561 782v18M570 782v18M579 782v18M588 782v18M597 782v18M606 782v18M615 782v18M624 782v18M633 782v18M642 782v18M649 782v18" strokeWidth="1.200" /></g>
      {/* gulls */}
      <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round"><path d="M392 690q16-16 26 0 12-16 28-4" /><path d="M780 560q12-12 20 0 9-12 21-3" strokeWidth="4" /><path d="M320 800q9-9 15 0 7-9 16-2" strokeWidth="3" /></g>
      {/* near shore */}
      <path d="M0 1420c180-70 380-40 560 0s430 60 640-30v210H0z" fill="#1a3d2b" /><path d="M0 1500c220-60 420-10 640 10s380 10 560-40v130H0z" fill="#102a1e" />
      <g transform="translate(860 1318)"><path d="M0 112V30l70-42 70 42v82z" fill={G} /><path d="M-12 36 70-14l82 50-8 12L70 4-4 48z" fill="#e0321c" /><rect x="56" y="58" width="30" height="54" fill="#1d4fd8" /><rect x="14" y="54" width="28" height="26" fill="#ffd23f" /><rect x="100" y="54" width="28" height="26" fill="#ffd23f" /></g>
      <g stroke="#2f6b45" strokeWidth="6" strokeLinecap="round"><path d="M90 1500q-8-50-30-80M106 1500q4-60 18-96M124 1500q16-40 40-60M420 1530q-6-40-20-64M434 1530q6-50 20-76" /></g>
      <style>{"@keyframes lh-wave{from{transform:rotate(-16deg)}to{transform:rotate(22deg)}}@media(prefers-reduced-motion:reduce){@keyframes lh-wave{}}"}</style>
    </svg>
  );
}

const uri = (w: number, h: number, inner: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${inner}</svg>`)}`;
/* The word "nudge", drawn with one thick line. */
const A = 142;
export const wordmark = (ink: string) => uri(1848, 682, `<g fill="none" stroke="${ink}" stroke-width="68" transform="translate(0 162)">
<path d="M34 352V0M34 176a${A} ${A} 0 0 1 284 0v176"/>
<path d="M407 0v176a${A} ${A} 0 0 0 284 0M691 352V0"/>
<circle cx="922" cy="176" r="${A}"/><path d="M1064 352V-162"/>
<circle cx="1295" cy="176" r="${A}"/><path d="M1437 0v338a${A} ${A} 0 0 1-262 78"/>
<path d="M1526 176H1810a${A} ${A} 0 1 0-48 106"/></g>`);

/* A town by a river, seen from above. */
const rnd = (s: number) => { const x = Math.sin(s * 91.7) * 43758.5453; return Math.round((x - Math.floor(x)) * 1000) / 1000; };
const ROADX = [-60, 60, 190, 300, 430, 560, 670, 800, 930, 1060], ROADY = [-40, 70, 180, 290, 390, 500, 610, 720];
export function TownMap() {
  const homes: [number, number, number, number, number][] = [];
  for (let i = 0; i < ROADX.length - 1; i++) for (let j = 0; j < ROADY.length - 1; j++) {
    const x = ROADX[i]! + 12, y = ROADY[j]! + 12, w = ROADX[i + 1]! - ROADX[i]! - 24, h = ROADY[j + 1]! - ROADY[j]! - 24;
    if ((i === 6 || i === 5) && (j === 2 || j === 1)) continue;
    const n = 3 + Math.floor(rnd(i * 7 + j) * 2);
    for (let k = 0; k < n; k++) for (let r = 0; r < 2; r++) { const s = i * 91 + j * 13 + k * 3 + r; if (rnd(s) < 0.12) continue; homes.push([x + (w / n) * k + 3, y + (h / 2) * r + 3, w / n - 7, (h / 2 - 7) * (0.72 + rnd(s + 5) * 0.28), rnd(s + 9)]); }
  }
  return (
    <svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="1000" height="640" fill="#f1eee6" />
      <g transform="rotate(-9 500 320)">
        {homes.map(([x, y, w, h, t], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="3" fill={t > 0.8 ? "#e6d9c3" : "#e3dfd3"} />)}
        <rect x="572" y="82" width="216" height="196" rx="22" fill="#a9dc9c" /><path d="M585 230c40-60 100-30 120-80s50-40 72-44" stroke="#f1eee6" strokeWidth="7" fill="none" strokeLinecap="round" />
        <g fill="#6fbf6a">{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={590 + rnd(i + 40) * 180} cy={98 + rnd(i + 80) * 164} r={5 + rnd(i) * 5} />)}</g>
        <g stroke="#fff" strokeWidth="14" fill="none">{ROADX.slice(1, -1).map((x, i) => <path key={x} d={i === 5 ? `M${x}-40V70M${x} 290V720` : `M${x}-60V740`} strokeWidth={i === 3 ? 22 : 14} />)}{ROADY.slice(1, -1).map((y, i) => <path key={y} d={i === 1 ? `M-60 ${y}H560M800 ${y}H1080` : `M-60 ${y}H1080`} strokeWidth={i === 3 ? 22 : 14} />)}</g>
        <path d="M430-60V740M-60 390H1080" stroke="#ffcf5c" strokeWidth="12" />
      </g>
      <path d="M-20 520C160 470 240 600 420 560S720 420 1020 520V700H-20z" fill="#8cc8f7" /><path d="M-20 520C160 470 240 600 420 560S720 420 1020 520" fill="none" stroke="#fff" strokeWidth="5" opacity=".7" />
      <path d="M494 640 470 430" stroke="#fff" strokeWidth="24" /><path d="M494 640 470 430" stroke="#ffcf5c" strokeWidth="12" />
    </svg>
  );
}

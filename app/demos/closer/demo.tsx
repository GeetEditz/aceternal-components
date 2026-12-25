"use client";

import { useVariant } from "@/lib/use-variant";
import { Closer, type CloserPart, type CloserProps } from "@/registry/closer/closer";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* ---------- Closer: a radio ---------- */
const HOLES = Array.from({ length: 13 * 13 }, (_, i) => [i % 13, Math.floor(i / 13)] as const).filter(([x, y]) => Math.hypot(x - 6, y - 6) < 6.4);
const PARTS: CloserPart[] = [
  { id: "sound", title: "One honest speaker", text: "A single wide driver behind 129 drilled holes. No bass button, because it does not need one.", view: { x: 0.31, y: 0.56, zoom: 1.9 } },
  { id: "dial", title: "The dial", text: "Turn it and it clicks once for every station. The orange line is always where you left it.", view: { x: 0.765, y: 0.49, zoom: 2.7 } },
  { id: "handle", title: "A handle that stands", text: "It holds in any position, so it is also the stand when you lay the radio on its back.", view: { x: 0.5, y: 0.2, zoom: 1.7 } },
  { id: "keys", title: "Three keys", text: "Three stations you like. Hold a key for a second and it remembers the one you hear.", view: { x: 0.765, y: 0.735, zoom: 3 } },
  { id: "power", title: "Forty hours", text: "One charge lasts a working week. The small light turns orange on the last day.", view: { x: 0.9, y: 0.335, zoom: 2.6 } },
];
const T = "transform .8s cubic-bezier(.3,.9,.2,1)";
function Radio({ on }: { on: string | null }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label="A small white radio with a round speaker, a dial and three keys">
      <style>{`@keyframes rd-wave{50%{transform:scale(.55)}}@keyframes rd-key{0%,30%,100%{transform:none}10%{transform:translateY(7px)}}@keyframes rd-light{50%{fill:#ffb59e}}@media(prefers-reduced-motion:reduce){.rd *{animation:none!important;transition:none!important}}`}</style>
      <g className="rd">
        <ellipse cx="400" cy="566" rx="330" ry="12" fill="#d5d5da" />
        <g style={{ transition: T, transformOrigin: "400px 176px", transform: on === "handle" ? "translateY(-34px)" : "none" }}>
          <path d="M130 190V108a34 34 0 0 1 34-34h472a34 34 0 0 1 34 34v82" fill="none" stroke="#17171a" strokeWidth="22" />
        </g>
        <rect x="60" y="150" width="680" height="410" rx="44" fill="#fbfbfa" />
        <path d="M60 478v38a44 44 0 0 0 44 44h592a44 44 0 0 0 44-44v-38a44 44 0 0 1-44 44H104a44 44 0 0 1-44-44z" fill="#e6e6e8" />
        <path d="M500 150v372" stroke="#e2e2e5" strokeWidth="3" />
        {HOLES.map(([x, y]) => {
          const d = Math.hypot(x - 6, y - 6);
          return <circle key={`${x}-${y}`} cx={248 + (x - 6) * 25} cy={336 + (y - 6) * 25} r="7.500" fill="#17171a" style={{ transformBox: "fill-box", transformOrigin: "center", animation: on === "sound" ? `rd-wave 1.1s ${(d * 0.09).toFixed(2)}s ease-in-out infinite` : undefined }} />;
        })}
        <circle cx="612" cy="294" r="88" fill="#ececee" />
        <circle cx="612" cy="294" r="70" fill="#17171a" />
        <g style={{ transition: "transform 1.1s .25s cubic-bezier(.3,1.2,.4,1)", transformOrigin: "612px 294px", transform: `rotate(${on === "dial" ? 118 : -38}deg)` }}>
          <path d="M612 238v30" stroke="#ff5a2e" strokeWidth="9" strokeLinecap="round" />
        </g>
        {Array.from({ length: 21 }, (_, i) => {
          const a = ((-140 + i * 14) * Math.PI) / 180;
          return <path key={i} d={`M${(612 + Math.sin(a) * 98).toFixed(1)} ${(294 - Math.cos(a) * 98).toFixed(1)}L${(612 + Math.sin(a) * 106).toFixed(1)} ${(294 - Math.cos(a) * 106).toFixed(1)}`} stroke="#17171a" strokeWidth="2.500" />;
        })}
        {["#ff5a2e", "#17171a", "#17171a"].map((c, i) => (
          <g key={i}>
            <rect x={530 + i * 58} y="430" width="46" height="30" rx="8" fill="#d9d9dd" />
            <rect x={530 + i * 58} y="422" width="46" height="30" rx="8" fill={c} style={{ animation: on === "keys" ? `rd-key 1.8s ${0.5 + i * 0.35}s ease-in-out infinite` : undefined }} />
          </g>
        ))}
        <circle cx="716" cy="196" r="6" fill={on === "power" ? "#ff5a2e" : "#c9c9ce"} style={{ transition: "fill .4s .4s", animation: on === "power" ? "rd-light 1.6s 1s ease-in-out infinite" : undefined }} />
      </g>
    </svg>
  );
}

const VARIANTS = ["default", "dark", "open", "yellow"] as const;
export function CloserDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const look: Partial<CloserProps> = v === "dark" ? { ink: "#f4f4f5", paper: "#1c1c1f" } : v === "open" ? { defaultValue: "dial" } : v === "yellow" ? { paper: "#ffd23f", parts: PARTS.slice(0, 2) } : {};
  return (
    <main style={{ minHeight: "100vh", display: "grid", alignContent: "center", background: look.paper ?? "#ececee", fontFamily: SANS }}>
      <Closer parts={PARTS} label="The radio, part by part" {...look}>{(on) => <Radio on={on} />}</Closer>
    </main>
  );
}

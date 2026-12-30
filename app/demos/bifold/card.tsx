import type { CSSProperties } from "react";

/* Aceternal's own card. A large A is pressed into the paper with the fold through its middle: half on the cover, whole inside. */
const FULL: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
const LINKS = [
  ["Components", "200+ for React", "https://components.aceternal.in/components/"],
  ["Persona", "Animated avatars", "https://persona.aceternal.in/"],
  ["Aceternal", "A team of AI agents", "https://www.aceternal.in"],
];
const SOCIAL = [
  ["GitHub", "https://github.com/GeetEditz", "M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.29-1.69-1.29-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"],
  ["LinkedIn", "https://www.linkedin.com/in/geet-more", "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.55V9h3.57v11.45Z"],
  ["X", "https://x.com/geetmore__", "M18.9 1.5h3.68l-8.04 9.19L24 22.5h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.5h7.59l5.24 6.93L18.9 1.5Zm-1.29 18.8h2.04L6.49 3.6H4.3l13.31 16.7Z"],
];

const CSS = `
.crd{color:#17171a}
.crd nav a{display:flex;align-items:center;line-height:1.3;justify-content:space-between;gap:.8em;padding:.62em 0;border-top:1px solid #17171a1f;color:inherit;text-decoration:none;font-size:max(12px,.8em);font-weight:550;letter-spacing:-.012em;white-space:nowrap;outline-offset:-2px;outline-color:#2563eb}
.crd nav a span{color:#6d6d72;font-weight:450;transition:color .2s}
.crd nav a b{font:inherit;display:flex;align-items:center}
.crd nav a b::before{content:"";width:.42em;height:.42em;margin-right:0;margin-left:-.42em;border-radius:50%;background:#2563eb;transform:scale(0);transition:transform .35s cubic-bezier(.2,.9,.2,1),margin .35s cubic-bezier(.2,.9,.2,1)}
.crd nav a:hover b::before,.crd nav a:focus-visible b::before{transform:none;margin:0 .6em 0 0}
.crd nav a:hover span{color:#17171a}
.crd-s{position:absolute;left:1.6em;bottom:.92em;display:flex;gap:.3em;margin-left:-.6em}
.crd-s a{display:grid;place-items:center;width:max(34px,2.3em);height:max(34px,2.3em);border-radius:50%;color:#17171a;outline-offset:-2px;outline-color:#2563eb;transition:background-color .2s,color .2s}
.crd-s a:hover{background:#17171a;color:#f8f8f6}
.crd-s svg{width:max(15px,1.05em);height:max(15px,1.05em)}
@container (max-width:560px){.crd nav a span{display:none}}
`;

/** Pressed in: a dark edge above, a light one below, and the paper itself between them. */
function Pressed({ x, paper, dark, light }: { x: number; paper: string; dark: string; light: string }) {
  const d = "M24 72 48 22l24 50";
  return (
    <svg viewBox={`${x} 0 ${x ? 320 : 640} 448`} style={FULL} aria-hidden>
      <g fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" transform="translate(132.800 -18) scale(3.900)">
        <path d={d} stroke={dark} transform="translate(-.17 -.24)" />
        <path d={d} stroke={light} transform="translate(.17 .24)" />
        <path d={d} stroke={paper} />
        <circle cx="48" cy="61" r="7" fill={dark} transform="translate(-.17 -.24)" />
        <circle cx="48" cy="61" r="7" fill={light} transform="translate(.17 .24)" />
        <circle cx="48" cy="61" r="7" fill={paper} />
      </g>
    </svg>
  );
}

export function Cover() {
  return (
    <div style={{ ...FULL, overflow: "hidden", background: "linear-gradient(90deg,#0f0f11,#17171a 7%)", color: "#f4f4f2" }}>
      <Pressed x={320} paper="#151518" dark="#050506" light="#36363b" />
      <div style={{ position: "absolute", left: "1.6em", right: "1.6em", bottom: "1.5em", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "max(12px,.9em)", fontWeight: 550, letterSpacing: "-.012em" }}>
        Aceternal
        <i style={{ width: ".5em", height: ".5em", borderRadius: "50%", background: "#3b74ff" }} />
      </div>
    </div>
  );
}

export function Inside() {
  return (
    <div className="crd" style={{ ...FULL, overflow: "hidden", background: "#f8f8f6", color: "#17171a" }}>
      <style>{CSS}</style>
      <Pressed x={0} paper="#f5f5f2" dark="#d5d5d0" light="#ffffff" />
      <div style={{ ...FULL, background: "linear-gradient(90deg,transparent 44%,#17171a0b 49.6%,#17171a17 50%,#17171a08 50.4%,transparent 54%)" }} />
      <p style={{ position: "absolute", left: "1.07em", top: ".95em", width: "8.6em", margin: 0, fontSize: "1.5em", lineHeight: 1.16, fontWeight: 500, letterSpacing: "-.035em" }}>Tools for people who build.</p>
      <div className="crd-s">
        {SOCIAL.map(([name, href, d]) => <a key={name} href={href} target="_blank" rel="noopener" aria-label={name}><svg viewBox={name === "LinkedIn" ? "2 1.900 20 20" : "0 0 24 24"} fill="currentColor" aria-hidden><path d={d} /></svg></a>)}
      </div>
      <nav aria-label="Aceternal" style={{ position: "absolute", left: "calc(50% + 1.6em)", right: "1.6em", bottom: ".95em" }}>
        {LINKS.map(([name, what, href]) => <a key={href} href={href} target="_blank" rel="noopener"><b>{name}</b><span>{what}</span></a>)}
      </nav>
    </div>
  );
}

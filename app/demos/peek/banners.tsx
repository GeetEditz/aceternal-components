/* Pictures for links whose sites cannot be shown, drawn for this page. */
const ALL = { width: "100%", height: "100%", viewBox: "0 0 420 260", preserveAspectRatio: "xMidYMid slice", "aria-hidden": true } as const;

/** A banner for a site that refuses to be framed. */
export const Code = () => (
  <svg {...ALL} style={{ display: "block", background: "#0e3b2e" }}>
    {Array.from({ length: 15 * 9 }, (_, i) => { const x = i % 15, y = (i / 15) | 0, on = (x * 7 + y * 13 + x * y * 5) % 11; return <rect key={i} x={10.500 + x * 27} y={10.500 + y * 27} width="21" height="21" rx="4" fill={on < 4 ? "#14513e" : on < 7 ? "#1f7a56" : on < 9 ? "#35b27a" : "#a6f0c0"} />; })}
    <rect x="145" y="65" width="130" height="130" rx="30" fill="#fff" />
    <g transform="translate(145 65) scale(1.354)"><path d="M24 72 48 22l24 50" fill="none" stroke="#17171a" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /><circle cx="48" cy="61" r="7" fill="#17171a" /></g>
  </svg>
);

export const Lido = () => (
  <svg {...ALL} style={{ display: "block", background: "#ff8f6b" }}>
    <circle cx="300" cy="104" r="62" fill="#ffc928" />
    <rect y="104" width="420" height="156" fill="#1f5fe0" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M-20 ${142 + i * 34}q22.500-16 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0 45 0 45 0`} fill="none" stroke="#8fc1ff" strokeWidth="6" strokeLinecap="round" />)}
    <path d="M0 74h150v14H0z" fill="#fff" /><path d="M22 88h12v90H22zM104 88h12v90h-12z" fill="#fff" />
    <circle cx="131" cy="40" r="11" fill="#17171a" /><path d="M118 74c0-16 5-22 13-22s13 6 13 22z" fill="#17171a" />
  </svg>
);

export const Bakery = () => (
  <svg {...ALL} style={{ display: "block", background: "#ffd9e6" }}>
    <rect y="176" width="420" height="84" fill="#d3202e" />
    {[70, 210, 350].map((x, i) => (
      <g key={x}>
        <path d={`M${x - 56} 176v-${54 + i * 14}a56 46 0 0 1 112 0v${54 + i * 14}z`} fill={["#e59a3c", "#c9762a", "#e59a3c"][i]} />
        {[-26, 0, 26].map((d) => <path key={d} d={`M${x + d - 9} ${150 - i * 14}l18-26`} stroke="#ffe9c4" strokeWidth="8" strokeLinecap="round" />)}
      </g>
    ))}
  </svg>
);

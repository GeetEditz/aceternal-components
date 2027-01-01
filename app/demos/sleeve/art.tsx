/* Covers and labels of records that do not exist, drawn for this page. */
type Ink = { a: string; b: string; c: string };

export const Hills = ({ a, b, c }: Ink) => (
  <svg viewBox="0 0 400 400" style={{ background: a }} aria-hidden>
    {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M0 ${150 + i * 21}C90 ${96 + i * 23} 150 ${236 + i * 11} 236 ${176 + i * 18}S350 ${118 + i * 25} 400 ${170 + i * 20}V400H0z`} fill={i % 2 ? a : b} opacity={i % 2 ? 1 : 0.35 + i * 0.05} />)}
    <circle cx="292" cy="98" r="40" fill={c} />
    <text x="26" y="45" fill={c} fontSize="21" fontWeight="600" letterSpacing="-.5">Slow Weather</text>
    <text x="26" y="70" fill={c} fontSize="15" fontWeight="450" letterSpacing="-.2" opacity=".7">Inland Sea</text>
  </svg>
);

export const Arcs = ({ a, b, c }: Ink) => (
  <svg viewBox="0 0 400 400" style={{ background: a }} aria-hidden>
    {[0, 1, 2, 3].map((i) => <circle key={i} cx="200" cy="400" r={250 - i * 62} fill={i % 2 ? a : i ? c : b} />)}
    <text x="26" y="45" fill={c} fontSize="21" fontWeight="600" letterSpacing="-.5">Night Buses</text>
    <text x="26" y="70" fill={c} fontSize="15" fontWeight="450" letterSpacing="-.2" opacity=".75">Ottoline</text>
  </svg>
);

export const Bars = ({ a, b, c }: Ink) => (
  <svg viewBox="0 0 400 400" style={{ background: a }} aria-hidden>
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={26 + i * 39.500} y={120 + ((i * 53) % 110)} width="28" height={254 - ((i * 53) % 110)} rx="14" fill={i % 3 === 1 ? c : b} />)}
    <text x="26" y="45" fill={c} fontSize="21" fontWeight="600" letterSpacing="-.5">Upstairs Piano</text>
    <text x="26" y="70" fill={c} fontSize="15" fontWeight="450" letterSpacing="-.2" opacity=".75">Mira Holt</text>
  </svg>
);

export const Label = ({ a, c, name }: { a: string; c: string; name: string }) => (
  <svg viewBox="0 0 100 100" aria-hidden>
    <rect width="100" height="100" fill={c} /><path d="M0 62C22 50 38 74 60 62s28-10 40-2v40H0z" fill={a} />
    <text x="50" y="30" textAnchor="middle" fontSize="8" fontWeight="650" fill={a}>{name}</text><text x="50" y="86" textAnchor="middle" fontSize="6" fontWeight="550" fill={c}>Side A</text>
  </svg>
);

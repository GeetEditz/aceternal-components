/* Posters drawn in SVG, so demos need no image files. */

export type PosterProps = { bg: string; ink: string; accent: string; word: string; note: string; shape: "sun" | "bars" | "arch" };

export function Poster({ bg, ink, accent, word, note, shape }: PosterProps) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" role="img" aria-label={`${word}: ${note}`} style={{ display: "block", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <rect width="1600" height="900" fill={bg} />
      {shape === "sun" && <circle cx="1180" cy="340" r="250" fill={accent} />}
      {shape === "bars" && [0, 1, 2, 3, 4].map((k) => <rect key={k} x={930 + k * 118} y={120 + k * 70} width="80" height={520 - k * 70} fill={accent} />)}
      {shape === "arch" && <path d="M960 640V380a220 220 0 0 1 440 0v260Z" fill={accent} />}
      <text x="90" y="740" fontSize="300" fontWeight="900" letterSpacing="-16" fill={ink}>
        {word}
      </text>
      <text x="100" y="140" fontSize="44" fontWeight="600" fill={ink}>
        {note}
      </text>
    </svg>
  );
}

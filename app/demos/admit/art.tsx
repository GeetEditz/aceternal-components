/* Pictures for the tickets, drawn for this page. */

/** A house across the street, late: some are still up. */
export const Windows = () => (
  <svg viewBox="0 0 340 158" preserveAspectRatio="xMaxYMid slice">
    {Array.from({ length: 16 }, (_, i) => {
      const x = i % 4, y = Math.floor(i / 4);
      return <path key={i} d={`M${212 + x * 33} ${39 + y * 36}v-9a11 11 0 0 1 22 0v9z`} fill={[0, 2, 7, 9, 14].includes(i) ? "#ffd56a" : "#1c6a55"} />;
    })}
  </svg>
);

/** Lanes of a pool, and one swimmer. */
export const Lanes = () => (
  <svg viewBox="0 0 340 158" preserveAspectRatio="xMaxYMid slice" fill="none" strokeLinecap="round">
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${222 + i * 32} -6C${210 + i * 32} 34 ${236 + i * 32} 62 ${222 + i * 32} 92S${236 + i * 32} 138 ${222 + i * 32} 170`} stroke={i % 2 ? "#8fd0ff" : "#ffffff"} strokeWidth="7" strokeDasharray="1 15" />)}
    <circle cx="270" cy="72" r="9" fill="#ffcf3f" />
  </svg>
);

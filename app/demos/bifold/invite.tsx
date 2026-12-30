/* An invitation to a swim at midsummer. */
const FULL = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;
const PLAN = [["19:00", "Gates open"], ["20:30", "Supper on the pier"], ["22:04", "Everyone in the water"], ["Late", "Fire on the beach"]];

export function InviteCover() {
  return (
    <div style={{ ...FULL, overflow: "hidden", background: "#ffc928", color: "#1b1340" }}>
      <svg viewBox="0 0 320 448" style={FULL} aria-hidden><circle cx="0" cy="318" r="150" fill="#ff4f2e" /></svg>
      <div style={{ position: "absolute", left: ".43em", top: ".4em", fontSize: "3.5em", lineHeight: 0.92, fontWeight: 800, letterSpacing: "-.06em" }}>The<br />longest<br />day</div>
      <div style={{ position: "absolute", right: "1.5em", bottom: "1.4em", fontWeight: 650 }}>21 June</div>
    </div>
  );
}

export function InviteInside() {
  return (
    <div style={{ ...FULL, overflow: "hidden", background: "#ff8f6b", color: "#1b1340" }}>
      <svg viewBox="0 0 640 448" style={FULL} aria-hidden>
        <circle cx="320" cy="236" r="128" fill="#ffc928" />
        <rect y="250" width="640" height="198" fill="#2b1f8a" />
        {[[250, 0, 226], [268, 14, 200], [288, 6, 168], [310, -8, 128], [334, 4, 84], [360, 0, 40]].map(([y, dx, w], i) => <rect key={y} x={320 + dx! - w! / 2} y={y! + 4} width={w} height={9 - i * 0.7} rx="4.500" fill="#ffc928" />)}
      </svg>
      <div style={{ position: "absolute", left: ".79em", top: ".79em", width: "8em", fontSize: "1.9em", lineHeight: 1, fontWeight: 750, letterSpacing: "-.05em" }}>Swim with us until the sun is gone</div>
      <div style={{ position: "absolute", left: "1.5em", bottom: "1.4em", color: "#fff", fontWeight: 600 }}>Pier 4, Harbour Road</div>
      <dl style={{ position: "absolute", left: "calc(50% + 3.4em)", right: "1em", bottom: "1.1em", margin: 0, color: "#fff", fontWeight: 600 }}>
        {PLAN.map(([t, what]) => <div key={t} style={{ display: "flex", gap: "1em", padding: ".26em 0" }}><dt style={{ width: "3.2em", color: "#ffc928", fontVariantNumeric: "tabular-nums" }}>{t}</dt><dd style={{ margin: 0 }}>{what}</dd></div>)}
      </dl>
    </div>
  );
}

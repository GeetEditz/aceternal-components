"use client";

import { useVariant } from "@/lib/use-variant";
import { Plans } from "@/registry/plans/plans";

const VARIANTS = ["default", "two", "euro", "large"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const PLANS = [
  { id: "studio", name: "Studio", text: "For a small team that wants to start today.", price: (n: number) => 12 * n, upTo: 10, features: ["Unlimited projects", "10 GB of storage", "Help by email"] },
  { id: "team", name: "Team", text: "For companies where everybody works together.", price: (n: number) => 60 + 9 * n, upTo: 40, features: ["Everything in Studio", "Roles and approvals", "1 TB of storage"] },
  { id: "company", name: "Company", text: "For many teams, with one place to manage them.", price: (n: number) => 180 + 7 * n, features: ["Everything in Team", "Single sign-on", "Your own contact person"] },
];
const LARGE = PLANS.map((p, i) => ({ ...p, price: i === 2 ? (n: number) => 900 + 6 * n : p.price, upTo: [50, 300, undefined][i] }));
const MAX = { maxWidth: 1080, margin: "0 auto" };

export function PlansDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: "#ececef", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Plans plans={PLANS} style={MAX} /> : null}
      {v === "two" ? <Plans plans={[PLANS[0]!, PLANS[2]!]} yearlyOff={0} style={{ ...MAX, maxWidth: 760 }} /> : null}
      {v === "euro" ? <Plans currency="EUR" locale="de-DE" ink="#1d3bff" accent="#ffffff" accentInk="#1d3bff" plans={PLANS} style={MAX} /> : null}
      {v === "large" ? <Plans maxPeople={1000} defaultPeople={120} plans={LARGE} style={MAX} /> : null}
    </main>
  );
}

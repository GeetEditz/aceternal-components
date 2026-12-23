"use client";

import { useVariant } from "@/lib/use-variant";
import { MeetingTime } from "@/registry/meetingtime/meetingtime";

const VARIANTS = ["default", "far", "early", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const CITIES = [{ name: "Lisbon", zone: "Europe/Lisbon" }, { name: "New York", zone: "America/New_York" }, { name: "Cape Town", zone: "Africa/Johannesburg" }];
const FAR = [{ name: "Los Angeles", zone: "America/Los_Angeles" }, { name: "Berlin", zone: "Europe/Berlin" }, { name: "Mumbai", zone: "Asia/Kolkata" }, { name: "Tokyo", zone: "Asia/Tokyo" }];
const MAX = { maxWidth: 620 };

export function MeetingTimeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#111113" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <MeetingTime date="2027-03-10" defaultTime={9.5} cities={CITIES} paper="#f4f4f5" style={MAX} /> : null}
      {v === "far" ? <MeetingTime date="2027-03-10" defaultTime={8} cities={FAR} paper="#f4f4f5" style={MAX} /> : null}
      {v === "early" ? <MeetingTime date="2027-03-10" hours={[7, 16]} hour12 locale="en-US" cities={CITIES} paper="#f4f4f5" style={MAX} /> : null}
      {v === "dark" ? <MeetingTime date="2027-03-10" defaultTime={14} ink="#f4f4f5" paper="#111113" good="#3ddc91" cities={CITIES} style={MAX} /> : null}
    </main>
  );
}

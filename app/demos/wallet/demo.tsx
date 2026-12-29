"use client";

import { useVariant } from "@/lib/use-variant";
import { Wallet } from "@/registry/wallet/wallet";
import { DemoMain } from "@/lib/demo-tile";

const VARIANTS = ["default", "two", "ink", "loyalty"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const mark = (a: string, b: string) => <svg width="42" height="26" viewBox="0 0 42 26" aria-hidden><circle cx="13" cy="13" r="12" fill={a} /><circle cx="28" cy="13" r="12" fill={b} fillOpacity=".85" /></svg>;
const CARDS = [
  { id: "travel", name: "Travel", digits: "4417", expires: "09/29", background: "linear-gradient(135deg,#1d3bff,#0f23b0)", mark: mark("#fff", "#9db0ff") },
  { id: "daily", name: "Everyday", digits: "8052", expires: "02/30", background: "linear-gradient(135deg,#2a2a2f,#0c0c0e)", mark: mark("#ff5b2e", "#ffb224") },
  { id: "work", name: "Company", digits: "1190", expires: "11/28", background: "linear-gradient(135deg,#d6f774,#b5e032)", color: "#111113", mark: mark("#111113", "#6b7f16") },
  { id: "save", name: "Savings", digits: "7736", expires: "06/31", background: "linear-gradient(135deg,#ff7a4f,#f04514)", color: "#111113", mark: mark("#111113", "#fff") },
];
const DARK = CARDS.map((c) => ({ ...c, background: "linear-gradient(135deg,#303036,#0c0c0e)", color: "#fff", mark: undefined }));
const SHOPS = [
  { id: "coffee", name: "Corner Coffee", digits: "0912", expires: "7 of 10", background: "#5b3420" },
  { id: "books", name: "Paper & Co", digits: "3388", expires: "240 points", background: "#0f6b4a" },
  { id: "bike", name: "Bike Workshop", digits: "5521", expires: "Member", background: "#ffb224", color: "#111113" },
];

export function WalletDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <DemoMain style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Wallet cards={CARDS} /> : null}
      {v === "two" ? <Wallet cards={CARDS.slice(0, 2)} /> : null}
      {v === "ink" ? <Wallet cards={DARK} /> : null}
      {v === "loyalty" ? <Wallet label="Loyalty cards" hint="Tap to switch" cards={SHOPS} /> : null}
    </DemoMain>
  );
}

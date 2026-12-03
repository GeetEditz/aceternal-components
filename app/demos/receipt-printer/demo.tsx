"use client";

import { useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { ReceiptPrinter } from "@/registry/receipt-printer/receipt-printer";

const VARIANTS = ["default", "light", "manual", "fixed"] as const;

const CAFE = {
  title: "Aceternal Café",
  subtitle: "Table 4 · 12:48",
  items: [
    { label: "Flat white", value: "4.20" },
    { label: "Almond croissant", value: "3.80" },
    { label: "Sparkling water", value: "2.50" },
  ],
  total: { label: "Total", value: "10.50" },
  footer: "Thank you. Come again.",
  barcode: "0042 1248",
};

export function ReceiptPrinterDemo() {
  const v = useVariant(VARIANTS);
  const [play, setPlay] = useState(0);
  if (!v) return <div className="min-h-dvh bg-[#f6f5f1]" />;
  return (
    <main className="flex min-h-dvh flex-col items-center bg-[#f6f5f1] px-6 pt-14 pb-40 text-neutral-900">
      {v === "default" ? <ReceiptPrinter {...CAFE} start="mount" play={play} /> : null}
      {v === "light" ? (
        <ReceiptPrinter
          start="mount"
          play={play}
          width={270}
          body="#e9e6df"
          paper="#ffffff"
          title="Order #2417"
          items={[
            { label: "Pull Tab", value: "$0" },
            { label: "Running Head", value: "$0" },
            { label: "Shipping", value: "free" },
          ]}
          total={{ label: "Paid", value: "$0.00" }}
          footer="Open source, MIT."
        />
      ) : null}
      {v === "manual" ? (
        <>
          <button
            type="button"
            onClick={() => setPlay((p) => p + 1)}
            className="mb-8 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700"
          >
            Pay $10.50
          </button>
          <ReceiptPrinter {...CAFE} start="manual" play={play} speed={1.3} />
        </>
      ) : null}
      {v === "fixed" ? <ReceiptPrinter {...CAFE} start="mount" play={play} tearable={false} speed={0.8} /> : null}
      {v !== "manual" ? (
        <button type="button" onClick={() => setPlay((p) => p + 1)} className="mt-16 rounded-full border border-black/20 px-4 py-2 font-mono text-xs hover:bg-black/5">
          Print again
        </button>
      ) : null}
    </main>
  );
}

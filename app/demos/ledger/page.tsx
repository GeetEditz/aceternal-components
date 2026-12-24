import type { Metadata } from "next";

import { LedgerDemo } from "./demo";

export const metadata: Metadata = { title: "Ledger demo", robots: { index: false } };

export default function Page() {
  return <LedgerDemo />;
}

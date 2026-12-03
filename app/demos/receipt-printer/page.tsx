import type { Metadata } from "next";

import { ReceiptPrinterDemo } from "./demo";

export const metadata: Metadata = { title: "Receipt Printer demo", robots: { index: false } };

export default function Page() {
  return <ReceiptPrinterDemo />;
}

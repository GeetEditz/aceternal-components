import type { Metadata } from "next";

import { SplitBillDemo } from "./demo";

export const metadata: Metadata = { title: "SplitBill demo", robots: { index: false } };

export default function Page() {
  return <SplitBillDemo />;
}

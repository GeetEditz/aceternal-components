import type { Metadata } from "next";

import { AmountDemo } from "./demo";

export const metadata: Metadata = { title: "Amount demo", robots: { index: false } };

export default function Page() {
  return <AmountDemo />;
}

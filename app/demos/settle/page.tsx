import type { Metadata } from "next";

import { SettleDemo } from "./demo";

export const metadata: Metadata = { title: "Settle demo", robots: { index: false } };

export default function Page() {
  return <SettleDemo />;
}

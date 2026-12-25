import type { Metadata } from "next";

import { TrendCardDemo } from "./demo";

export const metadata: Metadata = { title: "TrendCard demo", robots: { index: false } };

export default function Page() {
  return <TrendCardDemo />;
}

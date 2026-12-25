import type { Metadata } from "next";

import { PriceChartDemo } from "./demo";

export const metadata: Metadata = { title: "PriceChart demo", robots: { index: false } };

export default function Page() {
  return <PriceChartDemo />;
}

import type { Metadata } from "next";

import { PriceMapDemo } from "./demo";

export const metadata: Metadata = { title: "PriceMap demo", robots: { index: false } };

export default function Page() {
  return <PriceMapDemo />;
}

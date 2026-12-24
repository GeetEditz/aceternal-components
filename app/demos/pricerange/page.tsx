import type { Metadata } from "next";

import { PriceRangeDemo } from "./demo";

export const metadata: Metadata = { title: "PriceRange demo", robots: { index: false } };

export default function Page() {
  return <PriceRangeDemo />;
}

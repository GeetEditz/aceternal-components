import type { Metadata } from "next";

import { DateRangeDemo } from "./demo";

export const metadata: Metadata = { title: "DateRange demo", robots: { index: false } };

export default function Page() {
  return <DateRangeDemo />;
}

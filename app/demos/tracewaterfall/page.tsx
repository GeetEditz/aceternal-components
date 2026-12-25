import type { Metadata } from "next";

import { TraceWaterfallDemo } from "./demo";

export const metadata: Metadata = { title: "TraceWaterfall demo", robots: { index: false } };

export default function Page() {
  return <TraceWaterfallDemo />;
}

import type { Metadata } from "next";

import { LatencyDemo } from "./demo";

export const metadata: Metadata = { title: "Latency demo", robots: { index: false } };

export default function Page() {
  return <LatencyDemo />;
}

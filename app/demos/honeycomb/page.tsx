import type { Metadata } from "next";

import { HoneycombDemo } from "./demo";

export const metadata: Metadata = { title: "Honeycomb demo", robots: { index: false } };

export default function Page() {
  return <HoneycombDemo />;
}

import type { Metadata } from "next";

import { HopDemo } from "./demo";

export const metadata: Metadata = { title: "Hop demo", robots: { index: false } };

export default function Page() {
  return <HopDemo />;
}

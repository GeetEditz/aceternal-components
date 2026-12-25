import type { Metadata } from "next";

import { ScrubberDemo } from "./demo";

export const metadata: Metadata = { title: "Scrubber demo", robots: { index: false } };

export default function Page() {
  return <ScrubberDemo />;
}

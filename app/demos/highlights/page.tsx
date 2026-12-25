import type { Metadata } from "next";

import { HighlightsDemo } from "./demo";

export const metadata: Metadata = { title: "Highlights demo", robots: { index: false } };

export default function Page() {
  return <HighlightsDemo />;
}

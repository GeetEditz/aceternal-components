import type { Metadata } from "next";

import { HangingFootnoteDemo } from "./demo";

export const metadata: Metadata = { title: "Hanging Footnote demo", robots: { index: false } };

export default function Page() {
  return <HangingFootnoteDemo />;
}

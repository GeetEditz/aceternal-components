import type { Metadata } from "next";

import { InlineDiffDemo } from "./demo";

export const metadata: Metadata = { title: "InlineDiff demo", robots: { index: false } };

export default function Page() {
  return <InlineDiffDemo />;
}

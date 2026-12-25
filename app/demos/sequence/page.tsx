import type { Metadata } from "next";

import { SequenceDemo } from "./demo";

export const metadata: Metadata = { title: "Sequence demo", robots: { index: false } };

export default function Page() {
  return <SequenceDemo />;
}

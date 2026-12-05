import type { Metadata } from "next";

import { PinnedStepsDemo } from "./demo";

export const metadata: Metadata = { title: "Pinned Steps demo", robots: { index: false } };

export default function Page() {
  return <PinnedStepsDemo />;
}

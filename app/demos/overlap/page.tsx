import type { Metadata } from "next";

import { OverlapDemo } from "./demo";

export const metadata: Metadata = { title: "Overlap demo", robots: { index: false } };

export default function Page() {
  return <OverlapDemo />;
}

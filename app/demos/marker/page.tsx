import type { Metadata } from "next";

import { MarkerDemo } from "./demo";

export const metadata: Metadata = { title: "Marker demo", robots: { index: false } };

export default function Page() {
  return <MarkerDemo />;
}

import type { Metadata } from "next";

import { PebblesDemo } from "./demo";

export const metadata: Metadata = { title: "Pebbles demo", robots: { index: false } };

export default function Page() {
  return <PebblesDemo />;
}

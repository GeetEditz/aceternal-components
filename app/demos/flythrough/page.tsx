import type { Metadata } from "next";

import { FlythroughDemo } from "./demo";

export const metadata: Metadata = { title: "Flythrough demo", robots: { index: false } };

export default function Page() {
  return <FlythroughDemo />;
}

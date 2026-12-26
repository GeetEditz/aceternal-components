import type { Metadata } from "next";

import { SmoulderDemo } from "./demo";

export const metadata: Metadata = { title: "Smoulder demo", robots: { index: false } };

export default function Page() {
  return <SmoulderDemo />;
}

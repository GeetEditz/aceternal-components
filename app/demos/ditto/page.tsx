import type { Metadata } from "next";

import { DittoDemo } from "./demo";

export const metadata: Metadata = { title: "Ditto demo", robots: { index: false } };

export default function Page() {
  return <DittoDemo />;
}

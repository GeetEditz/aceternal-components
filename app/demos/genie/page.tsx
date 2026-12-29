import type { Metadata } from "next";

import { GenieDemo } from "./demo";

export const metadata: Metadata = { title: "Genie demo", robots: { index: false } };

export default function Page() {
  return <GenieDemo />;
}

import type { Metadata } from "next";

import { TransitDemo } from "./demo";

export const metadata: Metadata = { title: "Transit demo", robots: { index: false } };

export default function Page() {
  return <TransitDemo />;
}

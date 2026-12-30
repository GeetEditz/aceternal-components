import type { Metadata } from "next";

import { PrintsDemo } from "./demo";

export const metadata: Metadata = { title: "Prints demo", robots: { index: false } };

export default function Page() {
  return <PrintsDemo />;
}

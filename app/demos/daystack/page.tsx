import type { Metadata } from "next";

import { DaystackDemo } from "./demo";

export const metadata: Metadata = { title: "Daystack demo", robots: { index: false } };

export default function Page() {
  return <DaystackDemo />;
}

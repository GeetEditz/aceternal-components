import type { Metadata } from "next";

import { SumsDemo } from "./demo";

export const metadata: Metadata = { title: "Sums demo", robots: { index: false } };

export default function Page() {
  return <SumsDemo />;
}

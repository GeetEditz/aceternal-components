import type { Metadata } from "next";

import { DripDemo } from "./demo";

export const metadata: Metadata = { title: "Drip demo", robots: { index: false } };

export default function Page() {
  return <DripDemo />;
}

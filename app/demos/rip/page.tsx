import type { Metadata } from "next";

import { RipDemo } from "./demo";

export const metadata: Metadata = { title: "Rip demo", robots: { index: false } };

export default function Page() {
  return <RipDemo />;
}

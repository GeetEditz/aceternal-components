import type { Metadata } from "next";

import { GateDemo } from "./demo";

export const metadata: Metadata = { title: "Gate demo", robots: { index: false } };

export default function Page() {
  return <GateDemo />;
}

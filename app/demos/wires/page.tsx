import type { Metadata } from "next";

import { WiresDemo } from "./demo";

export const metadata: Metadata = { title: "Wires demo", robots: { index: false } };

export default function Page() {
  return <WiresDemo />;
}

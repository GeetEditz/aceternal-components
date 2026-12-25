import type { Metadata } from "next";

import { ConsensusDemo } from "./demo";

export const metadata: Metadata = { title: "Consensus demo", robots: { index: false } };

export default function Page() {
  return <ConsensusDemo />;
}

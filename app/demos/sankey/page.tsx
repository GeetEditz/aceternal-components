import type { Metadata } from "next";

import { SankeyDemo } from "./demo";

export const metadata: Metadata = { title: "Sankey demo", robots: { index: false } };

export default function Page() {
  return <SankeyDemo />;
}

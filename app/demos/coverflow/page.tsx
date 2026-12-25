import type { Metadata } from "next";

import { CoverFlowDemo } from "./demo";

export const metadata: Metadata = { title: "CoverFlow demo", robots: { index: false } };

export default function Page() {
  return <CoverFlowDemo />;
}

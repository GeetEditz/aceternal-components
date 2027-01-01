import type { Metadata } from "next";

import { TreelineDemo } from "./demo";

export const metadata: Metadata = { title: "Treeline demo", robots: { index: false } };

export default function Page() {
  return <TreelineDemo />;
}

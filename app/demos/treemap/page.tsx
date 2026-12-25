import type { Metadata } from "next";

import { TreemapDemo } from "./demo";

export const metadata: Metadata = { title: "Treemap demo", robots: { index: false } };

export default function Page() {
  return <TreemapDemo />;
}

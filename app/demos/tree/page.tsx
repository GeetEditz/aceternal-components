import type { Metadata } from "next";

import { TreeDemo } from "./demo";

export const metadata: Metadata = { title: "Tree demo", robots: { index: false } };

export default function Page() {
  return <TreeDemo />;
}

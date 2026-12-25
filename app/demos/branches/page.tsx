import type { Metadata } from "next";

import { BranchesDemo } from "./demo";

export const metadata: Metadata = { title: "Branches demo", robots: { index: false } };

export default function Page() {
  return <BranchesDemo />;
}

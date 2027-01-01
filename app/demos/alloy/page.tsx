import type { Metadata } from "next";

import { AlloyDemo } from "./demo";

export const metadata: Metadata = { title: "Alloy demo", robots: { index: false } };

export default function Page() {
  return <AlloyDemo />;
}

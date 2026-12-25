import type { Metadata } from "next";

import { UsageMeterDemo } from "./demo";

export const metadata: Metadata = { title: "UsageMeter demo", robots: { index: false } };

export default function Page() {
  return <UsageMeterDemo />;
}

import type { Metadata } from "next";

import { RunningHeadDemo } from "./demo";

export const metadata: Metadata = { title: "Running Head demo", robots: { index: false } };

export default function Page() {
  return <RunningHeadDemo />;
}

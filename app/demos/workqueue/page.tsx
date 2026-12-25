import type { Metadata } from "next";

import { WorkQueueDemo } from "./demo";

export const metadata: Metadata = { title: "WorkQueue demo", robots: { index: false } };

export default function Page() {
  return <WorkQueueDemo />;
}

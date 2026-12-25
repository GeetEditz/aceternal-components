import type { Metadata } from "next";

import { PlanTrackDemo } from "./demo";

export const metadata: Metadata = { title: "PlanTrack demo", robots: { index: false } };

export default function Page() {
  return <PlanTrackDemo />;
}

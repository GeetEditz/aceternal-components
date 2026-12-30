import type { Metadata } from "next";

import { SleepStagesDemo } from "./demo";

export const metadata: Metadata = { title: "SleepStages demo", robots: { index: false } };

export default function Page() {
  return <SleepStagesDemo />;
}

import type { Metadata } from "next";

import { BusyTimesDemo } from "./demo";

export const metadata: Metadata = { title: "BusyTimes demo", robots: { index: false } };

export default function Page() {
  return <BusyTimesDemo />;
}

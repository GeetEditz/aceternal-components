import type { Metadata } from "next";

import { TimeSplitDemo } from "./demo";

export const metadata: Metadata = { title: "TimeSplit demo", robots: { index: false } };

export default function Page() {
  return <TimeSplitDemo />;
}

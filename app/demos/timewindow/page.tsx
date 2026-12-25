import type { Metadata } from "next";

import { TimeWindowDemo } from "./demo";

export const metadata: Metadata = { title: "TimeWindow demo", robots: { index: false } };

export default function Page() {
  return <TimeWindowDemo />;
}

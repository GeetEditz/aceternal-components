import type { Metadata } from "next";

import { DayPlanDemo } from "./demo";

export const metadata: Metadata = { title: "DayPlan demo", robots: { index: false } };

export default function Page() {
  return <DayPlanDemo />;
}

import type { Metadata } from "next";

import { LoadPlannerDemo } from "./demo";

export const metadata: Metadata = { title: "LoadPlanner demo", robots: { index: false } };

export default function Page() {
  return <LoadPlannerDemo />;
}

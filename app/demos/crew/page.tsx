import type { Metadata } from "next";

import { CrewDemo } from "./demo";

export const metadata: Metadata = { title: "Crew demo", robots: { index: false } };

export default function Page() {
  return <CrewDemo />;
}

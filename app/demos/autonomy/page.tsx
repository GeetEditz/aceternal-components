import type { Metadata } from "next";

import { AutonomyDemo } from "./demo";

export const metadata: Metadata = { title: "Autonomy demo", robots: { index: false } };

export default function Page() {
  return <AutonomyDemo />;
}

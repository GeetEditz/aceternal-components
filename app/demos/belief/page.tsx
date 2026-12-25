import type { Metadata } from "next";

import { BeliefDemo } from "./demo";

export const metadata: Metadata = { title: "Belief demo", robots: { index: false } };

export default function Page() {
  return <BeliefDemo />;
}

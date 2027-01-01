import type { Metadata } from "next";

import { RunwayDemo } from "./demo";

export const metadata: Metadata = { title: "Runway demo", robots: { index: false } };

export default function Page() {
  return <RunwayDemo />;
}

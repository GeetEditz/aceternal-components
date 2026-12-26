import type { Metadata } from "next";

import { GhostTextDemo } from "./demo";

export const metadata: Metadata = { title: "GhostText demo", robots: { index: false } };

export default function Page() {
  return <GhostTextDemo />;
}

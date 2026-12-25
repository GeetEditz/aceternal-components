import type { Metadata } from "next";

import { AgentTreeDemo } from "./demo";

export const metadata: Metadata = { title: "AgentTree demo", robots: { index: false } };

export default function Page() {
  return <AgentTreeDemo />;
}

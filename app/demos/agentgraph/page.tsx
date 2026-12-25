import type { Metadata } from "next";

import { AgentGraphDemo } from "./demo";

export const metadata: Metadata = { title: "AgentGraph demo", robots: { index: false } };

export default function Page() {
  return <AgentGraphDemo />;
}

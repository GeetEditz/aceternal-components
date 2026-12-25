import type { Metadata } from "next";

import { ToolDotsDemo } from "./demo";

export const metadata: Metadata = { title: "ToolDots demo", robots: { index: false } };

export default function Page() {
  return <ToolDotsDemo />;
}

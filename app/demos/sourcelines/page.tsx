import type { Metadata } from "next";

import { SourceLinesDemo } from "./demo";

export const metadata: Metadata = { title: "SourceLines demo", robots: { index: false } };

export default function Page() {
  return <SourceLinesDemo />;
}

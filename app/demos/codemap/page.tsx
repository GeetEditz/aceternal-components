import type { Metadata } from "next";

import { CodeMapDemo } from "./demo";

export const metadata: Metadata = { title: "CodeMap demo", robots: { index: false } };

export default function Page() {
  return <CodeMapDemo />;
}

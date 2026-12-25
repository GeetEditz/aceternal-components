import type { Metadata } from "next";

import { CitedAnswerDemo } from "./demo";

export const metadata: Metadata = { title: "CitedAnswer demo", robots: { index: false } };

export default function Page() {
  return <CitedAnswerDemo />;
}

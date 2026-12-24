import type { Metadata } from "next";

import { QuestionsDemo } from "./demo";

export const metadata: Metadata = { title: "Questions demo", robots: { index: false } };

export default function Page() {
  return <QuestionsDemo />;
}

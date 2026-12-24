import type { Metadata } from "next";

import { PollDemo } from "./demo";

export const metadata: Metadata = { title: "Poll demo", robots: { index: false } };

export default function Page() {
  return <PollDemo />;
}

import type { Metadata } from "next";

import { NudgeDemo } from "./demo";

export const metadata: Metadata = { title: "Nudge demo", robots: { index: false } };

export default function Page() {
  return <NudgeDemo />;
}

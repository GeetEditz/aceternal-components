import type { Metadata } from "next";

import { StatusPillDemo } from "./demo";

export const metadata: Metadata = { title: "StatusPill demo", robots: { index: false } };

export default function Page() {
  return <StatusPillDemo />;
}

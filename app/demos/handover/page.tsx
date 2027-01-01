import type { Metadata } from "next";

import { HandoverDemo } from "./demo";

export const metadata: Metadata = { title: "Handover demo", robots: { index: false } };

export default function Page() {
  return <HandoverDemo />;
}

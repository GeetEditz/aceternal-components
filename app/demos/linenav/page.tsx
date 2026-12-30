import type { Metadata } from "next";

import { LineNavDemo } from "./demo";

export const metadata: Metadata = { title: "LineNav demo", robots: { index: false } };

export default function Page() {
  return <LineNavDemo />;
}

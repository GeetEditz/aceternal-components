import type { Metadata } from "next";

import { PlansDemo } from "./demo";

export const metadata: Metadata = { title: "Plans demo", robots: { index: false } };

export default function Page() {
  return <PlansDemo />;
}

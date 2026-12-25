import type { Metadata } from "next";

import { RootCauseDemo } from "./demo";

export const metadata: Metadata = { title: "RootCause demo", robots: { index: false } };

export default function Page() {
  return <RootCauseDemo />;
}

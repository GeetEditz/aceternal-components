import type { Metadata } from "next";

import { TearoffDemo } from "./demo";

export const metadata: Metadata = { title: "Tearoff demo", robots: { index: false } };

export default function Page() {
  return <TearoffDemo />;
}

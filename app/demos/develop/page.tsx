import type { Metadata } from "next";

import { DevelopDemo } from "./demo";

export const metadata: Metadata = { title: "Develop demo", robots: { index: false } };

export default function Page() {
  return <DevelopDemo />;
}

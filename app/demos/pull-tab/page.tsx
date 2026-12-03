import type { Metadata } from "next";

import { PullTabDemo } from "./demo";

export const metadata: Metadata = { title: "Pull Tab demo", robots: { index: false } };

export default function Page() {
  return <PullTabDemo />;
}

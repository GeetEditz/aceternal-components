import type { Metadata } from "next";

import { ReachDemo } from "./demo";

export const metadata: Metadata = { title: "Reach demo", robots: { index: false } };

export default function Page() {
  return <ReachDemo />;
}

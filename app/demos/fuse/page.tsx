import type { Metadata } from "next";

import { FuseDemo } from "./demo";

export const metadata: Metadata = { title: "Fuse demo", robots: { index: false } };

export default function Page() {
  return <FuseDemo />;
}

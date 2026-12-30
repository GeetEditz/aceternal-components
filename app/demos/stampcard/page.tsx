import type { Metadata } from "next";

import { StampCardDemo } from "./demo";

export const metadata: Metadata = { title: "StampCard demo", robots: { index: false } };

export default function Page() {
  return <StampCardDemo />;
}

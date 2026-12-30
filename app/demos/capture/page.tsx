import type { Metadata } from "next";

import { CaptureDemo } from "./demo";

export const metadata: Metadata = { title: "Capture demo", robots: { index: false } };

export default function Page() {
  return <CaptureDemo />;
}

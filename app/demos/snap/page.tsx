import type { Metadata } from "next";

import { SnapDemo } from "./demo";

export const metadata: Metadata = { title: "Snap demo", robots: { index: false } };

export default function Page() {
  return <SnapDemo />;
}

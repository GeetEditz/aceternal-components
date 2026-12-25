import type { Metadata } from "next";

import { PreviewRowDemo } from "./demo";

export const metadata: Metadata = { title: "PreviewRow demo", robots: { index: false } };

export default function Page() {
  return <PreviewRowDemo />;
}

import type { Metadata } from "next";

import { PlatformDemo } from "./demo";

export const metadata: Metadata = { title: "Platform demo", robots: { index: false } };

export default function Page() {
  return <PlatformDemo />;
}

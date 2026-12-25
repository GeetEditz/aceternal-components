import type { Metadata } from "next";

import { VersionsDemo } from "./demo";

export const metadata: Metadata = { title: "Versions demo", robots: { index: false } };

export default function Page() {
  return <VersionsDemo />;
}

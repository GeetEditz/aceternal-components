import type { Metadata } from "next";

import { ZipFileDemo } from "./demo";

export const metadata: Metadata = { title: "ZipFile demo", robots: { index: false } };

export default function Page() {
  return <ZipFileDemo />;
}

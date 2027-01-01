import type { Metadata } from "next";

import { ZipupDemo } from "./demo";

export const metadata: Metadata = { title: "Zipup demo", robots: { index: false } };

export default function Page() {
  return <ZipupDemo />;
}

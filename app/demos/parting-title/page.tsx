import type { Metadata } from "next";

import { PartingTitleDemo } from "./demo";

export const metadata: Metadata = { title: "Parting Title demo", robots: { index: false } };

export default function Page() {
  return <PartingTitleDemo />;
}

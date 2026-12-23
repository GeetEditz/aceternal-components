import type { Metadata } from "next";

import { StretchDemo } from "./demo";

export const metadata: Metadata = { title: "Stretch demo", robots: { index: false } };

export default function Page() {
  return <StretchDemo />;
}

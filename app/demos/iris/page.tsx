import type { Metadata } from "next";

import { IrisDemo } from "./demo";

export const metadata: Metadata = { title: "Iris demo", robots: { index: false } };

export default function Page() {
  return <IrisDemo />;
}

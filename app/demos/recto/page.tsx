import type { Metadata } from "next";

import { RectoDemo } from "./demo";

export const metadata: Metadata = { title: "Recto demo", robots: { index: false } };

export default function Page() {
  return <RectoDemo />;
}

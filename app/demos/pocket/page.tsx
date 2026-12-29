import type { Metadata } from "next";

import { PocketDemo } from "./demo";

export const metadata: Metadata = { title: "Pocket demo", robots: { index: false } };

export default function Page() {
  return <PocketDemo />;
}

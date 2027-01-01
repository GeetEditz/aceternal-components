import type { Metadata } from "next";

import { MeldDemo } from "./demo";

export const metadata: Metadata = { title: "Meld demo", robots: { index: false } };

export default function Page() {
  return <MeldDemo />;
}

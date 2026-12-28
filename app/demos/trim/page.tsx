import type { Metadata } from "next";

import { TrimDemo } from "./demo";

export const metadata: Metadata = { title: "Trim demo", robots: { index: false } };

export default function Page() {
  return <TrimDemo />;
}

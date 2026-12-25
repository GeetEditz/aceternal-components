import type { Metadata } from "next";

import { SmartStackDemo } from "./demo";

export const metadata: Metadata = { title: "SmartStack demo", robots: { index: false } };

export default function Page() {
  return <SmartStackDemo />;
}

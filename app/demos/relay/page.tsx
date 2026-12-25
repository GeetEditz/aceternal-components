import type { Metadata } from "next";

import { RelayDemo } from "./demo";

export const metadata: Metadata = { title: "Relay demo", robots: { index: false } };

export default function Page() {
  return <RelayDemo />;
}

import type { Metadata } from "next";

import { DialDemo } from "./demo";

export const metadata: Metadata = { title: "Dial demo", robots: { index: false } };

export default function Page() {
  return <DialDemo />;
}

import type { Metadata } from "next";

import { RollTextDemo } from "./demo";

export const metadata: Metadata = { title: "Roll Text demo", robots: { index: false } };

export default function Page() {
  return <RollTextDemo />;
}

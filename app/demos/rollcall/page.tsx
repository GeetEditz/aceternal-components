import type { Metadata } from "next";

import { RollCallDemo } from "./demo";

export const metadata: Metadata = { title: "RollCall demo", robots: { index: false } };

export default function Page() {
  return <RollCallDemo />;
}

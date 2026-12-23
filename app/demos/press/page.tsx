import type { Metadata } from "next";

import { PressDemo } from "./demo";

export const metadata: Metadata = { title: "Press demo", robots: { index: false } };

export default function Page() {
  return <PressDemo />;
}

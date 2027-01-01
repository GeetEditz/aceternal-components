import type { Metadata } from "next";

import { ScratchDemo } from "./demo";

export const metadata: Metadata = { title: "Scratch demo", robots: { index: false } };

export default function Page() {
  return <ScratchDemo />;
}

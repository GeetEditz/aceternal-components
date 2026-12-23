import type { Metadata } from "next";

import { BiteDemo } from "./demo";

export const metadata: Metadata = { title: "Bite demo", robots: { index: false } };

export default function Page() {
  return <BiteDemo />;
}

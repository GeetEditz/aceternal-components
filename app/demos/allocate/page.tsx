import type { Metadata } from "next";

import { AllocateDemo } from "./demo";

export const metadata: Metadata = { title: "Allocate demo", robots: { index: false } };

export default function Page() {
  return <AllocateDemo />;
}

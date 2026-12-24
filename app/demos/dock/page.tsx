import type { Metadata } from "next";

import { DockDemo } from "./demo";

export const metadata: Metadata = { title: "Dock demo", robots: { index: false } };

export default function Page() {
  return <DockDemo />;
}

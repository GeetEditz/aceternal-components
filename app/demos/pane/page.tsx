import type { Metadata } from "next";

import { PaneDemo } from "./demo";

export const metadata: Metadata = { title: "Pane demo", robots: { index: false } };

export default function Page() {
  return <PaneDemo />;
}

import type { Metadata } from "next";

import { WidgetsDemo } from "./demo";

export const metadata: Metadata = { title: "Widgets demo", robots: { index: false } };

export default function Page() {
  return <WidgetsDemo />;
}

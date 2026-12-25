import type { Metadata } from "next";

import { WidgetBoardDemo } from "./demo";

export const metadata: Metadata = { title: "WidgetBoard demo", robots: { index: false } };

export default function Page() {
  return <WidgetBoardDemo />;
}

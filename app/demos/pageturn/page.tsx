import type { Metadata } from "next";

import { PageTurnDemo } from "./demo";

export const metadata: Metadata = { title: "PageTurn demo", robots: { index: false } };

export default function Page() {
  return <PageTurnDemo />;
}

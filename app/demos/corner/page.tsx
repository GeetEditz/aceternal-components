import type { Metadata } from "next";

import { CornerDemo } from "./demo";

export const metadata: Metadata = { title: "Corner demo", robots: { index: false } };

export default function Page() {
  return <CornerDemo />;
}

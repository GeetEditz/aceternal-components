import type { Metadata } from "next";

import { BottomSheetDemo } from "./demo";

export const metadata: Metadata = { title: "BottomSheet demo", robots: { index: false } };

export default function Page() {
  return <BottomSheetDemo />;
}

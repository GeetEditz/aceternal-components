import type { Metadata } from "next";

import { PickerDemo } from "./demo";

export const metadata: Metadata = { title: "Picker demo", robots: { index: false } };

export default function Page() {
  return <PickerDemo />;
}

import type { Metadata } from "next";

import { ModelPickerDemo } from "./demo";

export const metadata: Metadata = { title: "ModelPicker demo", robots: { index: false } };

export default function Page() {
  return <ModelPickerDemo />;
}

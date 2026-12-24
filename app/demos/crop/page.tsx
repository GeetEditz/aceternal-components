import type { Metadata } from "next";

import { CropDemo } from "./demo";

export const metadata: Metadata = { title: "Crop demo", robots: { index: false } };

export default function Page() {
  return <CropDemo />;
}

import type { Metadata } from "next";

import { PhotoZoomDemo } from "./demo";

export const metadata: Metadata = { title: "PhotoZoom demo", robots: { index: false } };

export default function Page() {
  return <PhotoZoomDemo />;
}

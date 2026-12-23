import type { Metadata } from "next";

import { LightboxDemo } from "./demo";

export const metadata: Metadata = { title: "Lightbox demo", robots: { index: false } };

export default function Page() {
  return <LightboxDemo />;
}

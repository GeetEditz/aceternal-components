import type { Metadata } from "next";

import { EyedropperDemo } from "./demo";

export const metadata: Metadata = { title: "Eyedropper demo", robots: { index: false } };

export default function Page() {
  return <EyedropperDemo />;
}

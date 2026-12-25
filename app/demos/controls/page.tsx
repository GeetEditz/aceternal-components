import type { Metadata } from "next";

import { ControlsDemo } from "./demo";

export const metadata: Metadata = { title: "Controls demo", robots: { index: false } };

export default function Page() {
  return <ControlsDemo />;
}

import type { Metadata } from "next";

import { KeyboardDemo } from "./demo";

export const metadata: Metadata = { title: "Keyboard demo", robots: { index: false } };

export default function Page() {
  return <KeyboardDemo />;
}

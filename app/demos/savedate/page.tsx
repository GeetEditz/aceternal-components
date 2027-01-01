import type { Metadata } from "next";

import { SaveDateDemo } from "./demo";

export const metadata: Metadata = { title: "SaveDate demo", robots: { index: false } };

export default function Page() {
  return <SaveDateDemo />;
}

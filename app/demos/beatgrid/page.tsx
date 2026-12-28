import type { Metadata } from "next";

import { BeatGridDemo } from "./demo";

export const metadata: Metadata = { title: "BeatGrid demo", robots: { index: false } };

export default function Page() {
  return <BeatGridDemo />;
}

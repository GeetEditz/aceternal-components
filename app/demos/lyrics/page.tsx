import type { Metadata } from "next";

import { LyricsDemo } from "./demo";

export const metadata: Metadata = { title: "Lyrics demo", robots: { index: false } };

export default function Page() {
  return <LyricsDemo />;
}

import type { Metadata } from "next";

import { NowPlayingDemo } from "./demo";

export const metadata: Metadata = { title: "NowPlaying demo", robots: { index: false } };

export default function Page() {
  return <NowPlayingDemo />;
}

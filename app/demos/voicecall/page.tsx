import type { Metadata } from "next";

import { VoiceCallDemo } from "./demo";

export const metadata: Metadata = { title: "VoiceCall demo", robots: { index: false } };

export default function Page() {
  return <VoiceCallDemo />;
}

import type { Metadata } from "next";

import { VoiceNoteDemo } from "./demo";

export const metadata: Metadata = { title: "VoiceNote demo", robots: { index: false } };

export default function Page() {
  return <VoiceNoteDemo />;
}

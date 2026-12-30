import type { Metadata } from "next";

import { TimedNotesDemo } from "./demo";

export const metadata: Metadata = { title: "TimedNotes demo", robots: { index: false } };

export default function Page() {
  return <TimedNotesDemo />;
}

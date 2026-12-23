import type { Metadata } from "next";

import { MeetingTimeDemo } from "./demo";

export const metadata: Metadata = { title: "MeetingTime demo", robots: { index: false } };

export default function Page() {
  return <MeetingTimeDemo />;
}

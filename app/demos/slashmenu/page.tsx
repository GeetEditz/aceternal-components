import type { Metadata } from "next";

import { SlashMenuDemo } from "./demo";

export const metadata: Metadata = { title: "SlashMenu demo", robots: { index: false } };

export default function Page() {
  return <SlashMenuDemo />;
}

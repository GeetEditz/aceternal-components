import type { Metadata } from "next";

import { HuddleDemo } from "./demo";

export const metadata: Metadata = { title: "Huddle demo", robots: { index: false } };

export default function Page() {
  return <HuddleDemo />;
}

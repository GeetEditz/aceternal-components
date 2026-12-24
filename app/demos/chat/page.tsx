import type { Metadata } from "next";

import { ChatDemo } from "./demo";

export const metadata: Metadata = { title: "Chat demo", robots: { index: false } };

export default function Page() {
  return <ChatDemo />;
}

import type { Metadata } from "next";

import { CopyLinkDemo } from "./demo";

export const metadata: Metadata = { title: "CopyLink demo", robots: { index: false } };

export default function Page() {
  return <CopyLinkDemo />;
}

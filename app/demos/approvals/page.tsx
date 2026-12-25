import type { Metadata } from "next";

import { ApprovalsDemo } from "./demo";

export const metadata: Metadata = { title: "Approvals demo", robots: { index: false } };

export default function Page() {
  return <ApprovalsDemo />;
}

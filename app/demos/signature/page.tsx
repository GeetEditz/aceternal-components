import type { Metadata } from "next";

import { SignatureDemo } from "./demo";

export const metadata: Metadata = { title: "Signature demo", robots: { index: false } };

export default function Page() {
  return <SignatureDemo />;
}

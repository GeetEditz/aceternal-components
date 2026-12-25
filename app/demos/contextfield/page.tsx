import type { Metadata } from "next";

import { ContextFieldDemo } from "./demo";

export const metadata: Metadata = { title: "ContextField demo", robots: { index: false } };

export default function Page() {
  return <ContextFieldDemo />;
}

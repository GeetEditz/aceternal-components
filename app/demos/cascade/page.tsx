import type { Metadata } from "next";

import { CascadeDemo } from "./demo";

export const metadata: Metadata = { title: "Cascade demo", robots: { index: false } };

export default function Page() {
  return <CascadeDemo />;
}

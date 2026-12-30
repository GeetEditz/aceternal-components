import type { Metadata } from "next";

import { DrawAreaDemo } from "./demo";

export const metadata: Metadata = { title: "DrawArea demo", robots: { index: false } };

export default function Page() {
  return <DrawAreaDemo />;
}

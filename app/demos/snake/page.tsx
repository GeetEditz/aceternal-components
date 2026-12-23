import type { Metadata } from "next";

import { SnakeDemo } from "./demo";

export const metadata: Metadata = { title: "Snake demo", robots: { index: false } };

export default function Page() {
  return <SnakeDemo />;
}

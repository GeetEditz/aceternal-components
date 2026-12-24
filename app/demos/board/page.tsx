import type { Metadata } from "next";

import { BoardDemo } from "./demo";

export const metadata: Metadata = { title: "Board demo", robots: { index: false } };

export default function Page() {
  return <BoardDemo />;
}

import type { Metadata } from "next";

import { RoomsDemo } from "./demo";

export const metadata: Metadata = { title: "Rooms demo", robots: { index: false } };

export default function Page() {
  return <RoomsDemo />;
}

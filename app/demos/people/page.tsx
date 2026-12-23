import type { Metadata } from "next";

import { PeopleDemo } from "./demo";

export const metadata: Metadata = { title: "People demo", robots: { index: false } };

export default function Page() {
  return <PeopleDemo />;
}

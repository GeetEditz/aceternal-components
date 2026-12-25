import type { Metadata } from "next";

import { SearchbarDemo } from "./demo";

export const metadata: Metadata = { title: "Searchbar demo", robots: { index: false } };

export default function Page() {
  return <SearchbarDemo />;
}

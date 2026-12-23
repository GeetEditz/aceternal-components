import type { Metadata } from "next";

import { AddToCartDemo } from "./demo";

export const metadata: Metadata = { title: "AddToCart demo", robots: { index: false } };

export default function Page() {
  return <AddToCartDemo />;
}

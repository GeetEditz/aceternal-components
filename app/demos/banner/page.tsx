import type { Metadata } from "next";

import { BannerDemo } from "./demo";

export const metadata: Metadata = { title: "Banner demo", robots: { index: false } };

export default function Page() {
  return <BannerDemo />;
}

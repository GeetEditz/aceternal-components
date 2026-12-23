import type { Metadata } from "next";

import { WalletDemo } from "./demo";

export const metadata: Metadata = { title: "Wallet demo", robots: { index: false } };

export default function Page() {
  return <WalletDemo />;
}

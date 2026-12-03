import type { Metadata } from "next";

import { NotificationStackDemo } from "./demo";

export const metadata: Metadata = { title: "Notification Stack demo", robots: { index: false } };

export default function Page() {
  return <NotificationStackDemo />;
}

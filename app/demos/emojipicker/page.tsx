import type { Metadata } from "next";

import { EmojiPickerDemo } from "./demo";

export const metadata: Metadata = { title: "EmojiPicker demo", robots: { index: false } };

export default function Page() {
  return <EmojiPickerDemo />;
}

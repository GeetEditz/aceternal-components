import type { Metadata } from "next";

import { MoodSliderDemo } from "./demo";

export const metadata: Metadata = { title: "MoodSlider demo", robots: { index: false } };

export default function Page() {
  return <MoodSliderDemo />;
}

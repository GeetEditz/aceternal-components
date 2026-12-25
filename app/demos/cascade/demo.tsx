"use client";

import { onDark } from "@/lib/demo-colors";
import { useVariant } from "@/lib/use-variant";
import { Cascade, type CascadeProps } from "@/registry/cascade/cascade";

const BASE: CascadeProps = {
  sure: [
    0, 0.996, 0.613, 0.597, 0.844, 0.443, 0.635, 0.579, 0.87, 0.595, 0.547, 0.657, 0.72, 0.916, 0.773, 0.936, 0.756, 0.965, 0.642, 0.539, 0.815,
    0.592, 0.749, 0.631, 0.881, 0.537, 0.472, 0.177, 0.778, 0.721, 0.984, 0.984, 0.847, 0.102, 0.381, 0.674, 0.889, 0.997, 0.658, 0.953, 0.565,
    0.398, 0.802, 0.754, 0.816, 0.66, 0.918, 0.748, 0.54, 0.77, 0.697, 0.983, 0.74, 0.68, 0.587, 0.846, 0.523, 0.37, 0.656, 0.883, 0.744, 0.468,
    0.816, 0.592, 0.474, 0.913, 0.813, 0.748, 0.304, 0.763, 0.666, 0.889, 1, 0.659, 0.826, 0.492, 0.575, 0.966, 0.356, 0.843, 0.912, 0.487, 0.688,
    0.965, 0.729, 0.38, 0.864, 0.822, 0.702, 0.379, 0.6, 0.992, 0.611, 0.511, 0.359, 0.681, 0.952, 0.497, 0.282, 0.677, 0.672, 0.236, 0.58, 0.506,
    0.867, 0.613, 0.291, 0.301, 0.639, 0.18, 0.778, 0.788, 0.879, 0.795, 0.533, 0.637, 0.199, 0.772, 0.467, 0.925, 0.679, 0.922, 0.619, 0.514, 0.735,
    0.915, 0.67, 0.782, 0.606, 0.667, 0.39, 0.626, 0.252, 0.562, 0.802, 0.654, 0.637, 0.426, 0.976, 0.483, 0.56, 0.697, 0.685, 0.81, 0.604, 0.982,
    0.625, 0.146, 0.709, 0.625, 0.99, 0.39, 0.828, 0.615, 0.291, 0.894, 0.828, 0.312, 0.539, 0.546, 0.59, 0.28, 0.981, 0.284, 0.726, 0.769, 0.128,
    0.93, 0.781, 0.97, 0.459, 0.947, 0.358, 0.552, 0.489, 0.555, 0.884, 0.916, 0.729, 0.23, 0.768, 0.669, 0.856, 0.92, 0.731, 0.957, 0.568, 0.815,
    0.76, 0.88, 0.509, 0.847, 0.501, 0.93, 0.872, 0.655, 0.508, 0.506, 0.682, 0.878,
  ],
  stages: [
    { id: "a", name: "Quick model", note: "answers first", color: "#1f3bff", cost: 0 },
    { id: "b", name: "Strong model", note: "when it is not sure", color: "#6b4fd8", cost: 0.009 },
    { id: "c", name: "People", note: "the rest", color: "#e8431a", cost: 0.4 },
  ],
};
const NIGHT = onDark(BASE);
const VARIANTS = ["default", "dark", "careful", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#121214", careful: "#ffffff", warm: "#f4ecdc" };

export function CascadeDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const props: CascadeProps = v === "dark" ? { ...NIGHT, ...{ ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" } } : v === "careful" ? { ...BASE, defaultLimit: 0.85 } : v === "warm" ? { ...BASE, ...{ ink: "#1d1a14", paper: "#f4ecdc", accent: "#0b6b55" } } : BASE;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)", padding: "clamp(24px, 6vh, 64px) clamp(16px, 5vw, 56px)", background: PAGE[v], color: v === "dark" ? "#f4f4f5" : "#111113", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ width: "min(1000px, 100%)", display: "grid", justifyItems: "center", gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Cascade key={v} {...props} />
      </div>
    </main>
  );
}

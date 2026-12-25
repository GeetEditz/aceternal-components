/* Demo pages use the same data on light and dark pages. On dark, its colours get lighter. */
const NIGHT: Record<string, string> = {
  "#1f3bff": "#5b74ff", "#0b7a50": "#14915f", "#0b8a5a": "#14915f", "#6b4fd8": "#8a72f0", "#a86800": "#c07d0c", "#b37400": "#c07d0c",
  "#2a2a30": "#73737e", "#26262b": "#73737e", "#111113": "#73737e",
};
export function onDark<T>(v: T): T {
  if (typeof v === "string") return (NIGHT[v] ?? v) as T;
  if (Array.isArray(v)) return v.map(onDark) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, onDark(x)])) as T;
  return v;
}

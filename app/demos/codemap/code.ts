import type { CodeFile, CodeTask } from "@/registry/codemap/codemap";

/* A flower shop, as a repository. */
const up = (s: string) => s.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
const pick = <T,>(a: T[], n: number) => a[n % a.length]!;

const view = (n: string, i: number) => {
  const N = up(n), prop = pick(["title", "count", "price", "label"], i), icon = pick(["Leaf", "Sun", "Drop", "Seed"], i);
  return pick([
    `import { ${icon} } from "../icons";\n\ntype Props = {\n  ${prop}: string;\n  onPick?: () => void;\n};\n\nexport function ${N}(props: Props) {\n  const { ${prop}, onPick } = props;\n\n  return (\n    <button onClick={onPick}>\n      <${icon} />\n      <span>{${prop}}</span>\n    </button>\n  );\n}`,
    `import { useState } from "react";\nimport { cx } from "../lib/cx";\n\nexport function ${N}({ items }) {\n  const [open, setOpen] = useState(0);\n\n  if (!items.length) {\n    return <p>Nothing here yet</p>;\n  }\n\n  return (\n    <ul className="${n}">\n      {items.map((item, i) => (\n        <li\n          key={item.id}\n          className={cx(i === open && "on")}\n          onClick={() => setOpen(i)}\n        >\n          {item.name}\n        </li>\n      ))}\n    </ul>\n  );\n}`,
    `import { money } from "../lib/money";\n\nexport function ${N}({ ${prop}, value }) {\n  const shown = money(value);\n\n  return (\n    <div className="${n}">\n      <strong>{${prop}}</strong>\n      <span>{shown}</span>\n    </div>\n  );\n}`,
    `import { useEffect, useRef } from "react";\n\nexport function ${N}({ children }) {\n  const box = useRef(null);\n\n  useEffect(() => {\n    const el = box.current;\n    if (!el) return;\n    el.focus();\n    return () => el.blur();\n  }, []);\n\n  return (\n    <section ref={box} tabIndex={-1}>\n      {children}\n    </section>\n  );\n}`,
  ], i);
};
const lib = (n: string, i: number) => pick([
  `const cache = new Map();\n\nexport function ${n}(key, make) {\n  if (cache.has(key)) {\n    return cache.get(key);\n  }\n\n  const value = make();\n  cache.set(key, value);\n  return value;\n}\n\nexport function clear() {\n  cache.clear();\n}`,
  `const RATES = {\n  DE: 0.07,\n  FR: 0.1,\n  NL: 0.09,\n};\n\nexport function ${n}(land, net) {\n  const rate = RATES[land] ?? 0.2;\n  return Math.round(net * (1 + rate));\n}`,
  `export async function ${n}(path, body) {\n  const res = await fetch(path, {\n    method: "POST",\n    body: JSON.stringify(body),\n  });\n\n  if (!res.ok) {\n    throw new Error("No answer");\n  }\n\n  return res.json();\n}`,
], i);
const api = (n: string, i: number) => pick([
  `import { db } from "../server/db";\n\nexport async function GET(req) {\n  const id = req.params.get("id");\n  const row = await db.${n}.find(id);\n\n  if (!row) {\n    return new Response(null, {\n      status: 404,\n    });\n  }\n\n  return Response.json(row);\n}`,
  `import { db } from "../server/db";\nimport { signedIn } from "../server/auth";\n\nexport async function POST(req) {\n  const user = await signedIn(req);\n  const data = await req.json();\n\n  const row = await db.${n}.insert({\n    ...data,\n    by: user.id,\n    at: Date.now(),\n  });\n\n  return Response.json(row);\n}`,
], i);
const server = (n: string, i: number) => pick([
  `import { pool } from "./pool";\n\nexport async function ${n}(sql, values) {\n  const con = await pool.connect();\n\n  try {\n    const out = await con.query(sql, values);\n    return out.rows;\n  } finally {\n    con.release();\n  }\n}`,
  `import { queue } from "./queue";\n\nexport function ${n}(order) {\n  const van = order.zone === "city"\n    ? "bike"\n    : "van";\n\n  return queue.push({\n    type: "${n}",\n    van,\n    at: order.day,\n    to: order.address,\n  });\n}`,
], i);
const test = (n: string) => `import { render } from "./kit";\nimport { ${up(n)} } from "../components/${n}";\n\nbeforeEach(() => {\n  document.body.innerHTML = "";\n});\n\ntest("shows the name", () => {\n  const view = render(<${up(n)} />);\n  view.getByText("White tulips");\n});\n\ntest("can be picked", async () => {\n  const pick = spy();\n  const view = render(\n    <${up(n)} onPick={pick} />\n  );\n  await view.click("White tulips");\n  expect(pick).toHaveBeenCalled();\n});`;

const list = (dir: string, ext: string, names: string, make: (n: string, i: number) => string): CodeFile[] => names.split(" ").map((n, i) => ({ path: `${dir}/${n}.${ext}`, code: make(n, i) }));
export const FILES: CodeFile[] = [
  ...list("components", "tsx", "bouquet stem vase wrap ribbon basket bunch season petal card price stock colour size note photo gallery search filter sort menu header footer button field dialog drawer toast tabs badge rating review calendar slot address map steps total coupon receipt", view),
  ...list("lib", "ts", "money cache post dates zones tax seasons weight cx track words", lib),
  ...list("server", "ts", "db deliver auth pool queue mail stock-watch print", server),
  ...list("api", "ts", "orders flowers vans users coupons reviews days shops", api),
  ...list("tests", "tsx", "bouquet basket coupon slot price receipt search calendar total", test),
  ...list("emails", "tsx", "thanks on-the-way late-order refund birthday welcome", view),
];

const NOTES = [
  "\n// Peonies only last a few days\nconst fresh = days(order.cut) < 4;\nif (!fresh) {\n  return pick(order.shop);\n}",
  "\nconst room = await slots(day);\nif (room < 1) {\n  throw new Error(\"That day is full\");\n}",
  "\nexport const care = {\n  water: \"every two days\",\n  light: \"no direct sun\",\n  cut: 45,\n};",
  "\nfunction ribbon(colour) {\n  return colour ?? \"cream\";\n}",
  "\nawait mail.send(\"thanks\", {\n  to: order.email,\n  flowers: order.items.length,\n});",
];
const EDITS = ["  const price = money(total, \"EUR\");", "  if (!order) return null;\n  const day = order.day ?? today();", "  const inSeason = season(new Date());\n  const left = stock.get(id) ?? 0;"];

/** Endless work: read a file, write in it, now and then take something out again. */
export function shift(seed = 7, within = "") {
  const files = FILES.filter((f) => f.path.startsWith(within));
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const added = new Map<string, { line: number; lines: number }>(), plan = new Map<string, CodeTask[]>();
  return (agent: string): CodeTask => {
    const mine = plan.get(agent) ?? [];
    plan.set(agent, mine);
    if (!mine.length) {
      const old = [...added], back = old.length > 7 ? old[0]! : null, f = back ? FILES.find((x) => x.path === back[0])! : files[Math.floor(r() * files.length)]!, size = f.code.split("\n").length, at = 2 + Math.floor(r() * Math.max(1, size - 8));
      mine.push({ file: f.path, kind: "read", line: Math.max(0, at - 5), lines: 6 });
      if (back) { added.delete(back[0]); mine.push({ file: f.path, kind: "remove", ...back[1] }); }
      else if (r() < 0.68 && !added.has(f.path)) { const code = pick(NOTES, Math.floor(r() * 50)); added.set(f.path, { line: size, lines: code.split("\n").length }); mine.push({ file: f.path, kind: "write", line: size, code }); }
      else mine.push({ file: f.path, kind: "edit", line: at, code: pick(EDITS, Math.floor(r() * 50)) });
    }
    return mine.shift()!;
  };
}
export const AGENTS = [{ id: "ada", name: "Ada" }, { id: "bo", name: "Bo" }, { id: "cleo", name: "Cleo" }];

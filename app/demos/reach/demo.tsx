"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Drive, Figma, Gemini, Mark, Slack } from "@/lib/agent-marks";
import { Reach, type ReachGrant, type ReachItem, type ReachNode } from "@/registry/reach/reach";

const Line = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const Face = ({ of, c }: { of: string; c: string }) => <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="12" fill={c} /><text x="12" y="16.800" textAnchor="middle" fontSize="13.500" fontWeight="650" fill="#fff">{of}</text></svg>;

const PEOPLE: ReachNode[] = [["Maya", "#6d5bd0"], ["Leo", "#b4582a"], ["Priya", "#a3315f"], ["Sam", "#2f7d6b"]].map(([name, c]) => ({ id: name!, name: name!, icon: <Face of={name![0]!} c={c!} /> }));
const AGENTS: ReachNode[] = [
  { id: "claude", name: "Claude", icon: <Mark of="claude" fill="#d97757" /> }, { id: "gpt", name: "GPT", icon: <Mark of="openai" /> },
  { id: "cursor", name: "Cursor", icon: <Mark of="cursor" /> }, { id: "gemini", name: "Gemini", icon: <Gemini /> },
];
const APPS: ReachNode[] = [
  { id: "github", name: "GitHub", icon: <Mark of="github" /> }, { id: "slack", name: "Slack", icon: <Slack /> }, { id: "drive", name: "Drive", icon: <Drive /> }, { id: "notion", name: "Notion", icon: <Mark of="notion" /> },
  { id: "airtable", name: "Airtable", icon: <Mark of="airtable" fill="#18bfff" /> }, { id: "linear", name: "Linear", icon: <Mark of="linear" fill="#5e6ad2" /> }, { id: "figma", name: "Figma", icon: <Figma /> },
];
const ABILITIES: ReachNode[] = [
  { id: "read", name: "Read", weight: 0.2, icon: <Line d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12zM12 9.200a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600z" /> }, { id: "edit", name: "Edit", weight: 1, icon: <Line d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z" /> },
  { id: "send", name: "Send", weight: 1.8, icon: <Line d="M21 3 3 10l7.500 3.500L14 21zM21 3 10.500 13.500" /> }, { id: "delete", name: "Delete", weight: 3, icon: <Line d="M4 6.500h16M9 6.500V4h6v2.500M6 6.500 7 20.500h10l1-14M10 10.500v6M14 10.500v6" /> },
];
const NAMES: Record<string, string> = {
  github: "web,api,docs,mobile,billing,design-system,infra,website,emails,auth,search,jobs,sdk,cli,status,playground,icons,legacy",
  slack: "#general,#support,#launches,#design,#sales,#incidents,#hiring,#random,#finance,#press,#partners,#feedback,#ops,#board",
  drive: "Contracts,Invoices,Payroll,Backups,Taxes,Vendors,Press kit,Roadmap,Interviews,Budget,Offer letters,Board deck,Insurance,Photos,Brand,Leases,Audits,Travel,Research,Old site,Templates,Archive",
  notion: "Handbook,Wiki,Roadmap,Meeting notes,Hiring,Playbooks,Specs,Research,Brand,Policies,Retros,Archive", airtable: "Customers,Leads,Inventory,Content,Events,Suppliers,Assets,Budget,Surveys,Old CRM",
  linear: "Web,Mobile,Platform,Growth,Design,Support,Bugs,Triage", figma: "Website,App,Icons,Brand,Slides,Research,Ads,Archive",
};
/** by, agent, app, can, how many, how many of them in the last thirty days */
const GRANTS: ReachGrant[] = "Maya gpt drive delete 22 3,Priya gpt airtable delete 10 2,Priya claude github delete 9 3,Priya gpt slack send 14 5,Sam gemini notion delete 6 1,Leo cursor github delete 6 2,Priya claude slack send 9 4,Sam cursor linear delete 4 1,Sam gemini slack send 6 2,Leo cursor github edit 12 7,Priya gpt airtable edit 8 3,Priya claude github edit 9 5,Maya claude github read 18 8,Leo cursor github read 14 6,Maya claude notion read 12 5,Maya gpt drive read 16 4,Maya gpt drive edit 6 3,Sam cursor figma read 8 2,Sam gemini figma read 7 2,Sam gemini linear read 8 2,Priya claude drive read 10 3,Sam gemini airtable read 8 2,Priya claude linear edit 6 3,Leo cursor slack read 12 2".split(",").map((line, g) => {
  const [by, agent, app, can, all, used] = line.split(" ") as [string, string, string, string, string, string], id = `${agent}-${app}-${can}`, names = NAMES[app]!.split(",");
  const items: ReachItem[] = Array.from({ length: +all }, (_, i) => ({ id: `${id}-${i}`, name: names[i]!, used: i < +used ? [11, 14, 21, 3, 6, 18, 25, 1][(i + g) % 8] : i < +all * 0.55 ? 52 + ((i * 11 + g) % 36) : i > +all * 0.85 ? undefined : 95 + ((i * 23 + g) % 90) }));
  return { id, by, agent, app, can, items };
});
const ALL = { people: PEOPLE, agents: AGENTS, apps: APPS, abilities: ABILITIES, grants: GRANTS };
const UNUSED = GRANTS.flatMap((g) => g.items.filter((i) => i.used === undefined || i.used > 30).map((i) => i.id));
/** Only what Maya and Sam gave. */
const LESS = GRANTS.filter((g) => g.by === "Maya" || g.by === "Sam"), has = (k: "by" | "agent" | "app" | "can") => (n: ReachNode) => LESS.some((g) => g[k] === n.id);

const VARIANTS = ["default", "clean", "dark", "small"] as const;

export function ReachDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "dark" ? "#0d0d0d" : "#fafafa"} dark={v === "dark"} width={880}>
      {v === "default" || v === "dark" ? <Reach {...ALL} dark={v === "dark"} /> : null}
      {v === "clean" ? <Reach {...ALL} defaultOff={UNUSED} defaultGrant="gpt-slack-send" /> : null}
      {v === "small" ? <Reach title="Maya and Sam gave access" people={PEOPLE.filter(has("by"))} agents={AGENTS.filter(has("agent"))} apps={APPS.filter(has("app"))} abilities={ABILITIES.filter(has("can"))} grants={LESS} colors={["#0f9d6b", "#2b8fd6", "#7a5cf0", "#e0562a"]} defaultGrant="gemini-notion-delete" /> : null}
    </Stage>
  );
}

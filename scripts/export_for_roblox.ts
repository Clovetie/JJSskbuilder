// One-shot exporter for the Roblox port (docs/roblox-standalone-handoff.md §1.1).
// Writes tmp/roblox-export/Catalog.luau + golden.<kit>.json — copy into the
// Roblox repo (Catalog.luau → src/Shared/, goldens → src/Shared/Goldens/).
// Run: npx tsx tmp/export_for_roblox.ts
import { mkdirSync, writeFileSync, readdirSync, readFileSync } from "node:fs";
import { BLOCKS } from "../lib/blocks";
import { simulateSkill } from "../lib/simulate";
import { validateSkills } from "../lib/validate";

const OUT = "tmp/roblox-export";
mkdirSync(OUT, { recursive: true });

// catalog → valid Luau (quoted keys where the name isn't an identifier:
// "LAST HIT" must become ["LAST HIT"], never a bare `LAST HIT =`)
const toLua = (v: unknown): string => {
  if (v === null || v === undefined) return "nil";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "0";
  if (typeof v === "boolean") return String(v);
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return "{ " + v.map(toLua).join(", ") + " }";
  return (
    "{ " +
    Object.entries(v as Record<string, unknown>)
      .map(
        ([k, x]) =>
          (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : `[${JSON.stringify(k)}]`) +
          " = " +
          toLua(x)
      )
      .join(", ") +
    " }"
  );
};
writeFileSync(`${OUT}/Catalog.luau`, "-- generated from lib/blocks.ts — do not edit\nreturn " + toLua(BLOCKS) + "\n");

// golden event streams + lint codes, segmented per skill (each skill's
// stream restarts at t=0, so parity comparisons must be per skill)
let kits = 0;
for (const f of readdirSync("characters").filter((x) => x.endsWith(".json"))) {
  const kit = JSON.parse(readFileSync(`characters/${f}`, "utf8"));
  const out = {
    kit: f.replace(".json", ""),
    skills: (kit.skills as never[]).map((s) => ({
      name: (s as { name?: string }).name ?? "",
      slot: (s as { slot?: string }).slot ?? "",
      events: simulateSkill(s, { tags: {} }).events,
      codes: validateSkills([s]).issues.map((i) => i.code),
    })),
  };
  writeFileSync(`${OUT}/golden.${f.replace(".json", "")}.json`, JSON.stringify(out, null, 1));
  kits++;
}
console.log(`Catalog.luau: ${BLOCKS.length} blocks → ${OUT}/Catalog.luau`);
console.log(`goldens: ${kits} kits → ${OUT}/golden.*.json`);

import fs from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { buildCharacter } from "@/lib/character";
import type { Character } from "@/lib/types";

export const runtime = "nodejs";

const CHARACTERS_DIR = path.join(process.cwd(), "characters");

export default async function CharactersPage() {
  const files = (await fs.readdir(CHARACTERS_DIR)).filter((f) => f.endsWith(".json")).sort();

  const chars: {
    slug: string;
    name: string;
    base: string;
    author: string;
    description: string;
    skills: number;
    errors: number;
    warnings: number;
    nodes: number;
    sizeKb: number;
  }[] = [];

  for (const file of files) {
    if (!/^[a-z0-9][a-z0-9-]*\.json$/.test(file)) continue;
    try {
      const raw = await fs.readFile(path.join(CHARACTERS_DIR, file), "utf8");
      const parsed = JSON.parse(raw) as Character;
      parsed.slug = file.replace(/\.json$/, "");
      const build = buildCharacter(parsed);
      chars.push({
        slug: parsed.slug,
        name: parsed.name ?? "Unnamed",
        base: parsed.base ?? "—",
        author: parsed.author ?? "",
        description: parsed.description ?? "",
        skills: Array.isArray(parsed.skills) ? parsed.skills.length : 0,
        errors: build.issues.filter((i) => i.severity === "error").length,
        warnings: build.issues.filter((i) => i.severity === "warning").length,
        nodes: build.stats.nodes,
        sizeKb: Math.round(raw.length / 1024),
      });
    } catch {
      /* skip corrupt */
    }
  }

  return (
    <div className="page-wrap">
      <header className="page-header">
        <h1>Character roster</h1>
        <p className="sub">
          Every committed character in <code>characters/</code> — validated, simulated and ready to open in the Studio.
        </p>
      </header>

      <div className="roster-grid">
        {chars.map((c) => (
          <Link key={c.slug} href={`/characters/${c.slug}`} className="roster-card">
            <div className="roster-card-head">
              <h3>{c.name}</h3>
              <span className={`roster-verdict ${c.errors ? "bad" : "good"}`}>
                {c.errors ? `${c.errors} err` : "PASS"}
              </span>
            </div>
            <div className="roster-card-meta">
              <span className="chip">{c.base}</span>
              {c.author && <span className="chip ghost">by {c.author}</span>}
              <span className="chip ghost">{c.skills} skills</span>
            </div>
            {c.description && <p className="roster-desc">{c.description.slice(0, 120)}…</p>}
            <div className="roster-card-stats">
              <span>{c.nodes} nodes</span>
              <span>{c.warnings} warnings</span>
              <span>{c.sizeKb} KB</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

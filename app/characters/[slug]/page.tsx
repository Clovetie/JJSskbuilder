import fs from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import Link from "next/link";
import { buildCharacter } from "@/lib/character";
import type { Character } from "@/lib/types";

export const runtime = "nodejs";

const CHARACTERS_DIR = path.join(process.cwd(), "characters");

async function loadCharacter(slug: string): Promise<{ char: Character | null; raw: string }> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return { char: null, raw: "" };
  try {
    const file = path.join(CHARACTERS_DIR, `${slug}.json`);
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw) as Character;
    parsed.slug = slug;
    return { char: parsed, raw };
  } catch {
    return { char: null, raw: "" };
  }
}

export async function generateStaticParams() {
  const files = (await fs.readdir(CHARACTERS_DIR)).filter((f) => f.endsWith(".json"));
  return files.map((f) => ({ slug: f.replace(/\.json$/, "") }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function CharacterDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const { char, raw } = await loadCharacter(slug);
  if (!char) notFound();

  const build = buildCharacter(char);
  const errors = build.issues.filter((i) => i.severity === "error");
  const warnings = build.issues.filter((i) => i.severity === "warning");
  const stats = build.stats;

  // Count move-body nodes per skill
  const MOVE_KINDS = ["HITBOX", "PROJECTILE", "COUNTER", "HITCNCL"];
  const skillStats = char.skills.map((s) => {
    let moveBodies = 0;
    const walk = (nodes: any[]) => {
      for (const n of nodes) if (MOVE_KINDS.includes(n.K_NAME)) moveBodies++;
    };
    walk(s.line ?? []);
    for (const b of Object.values(s.branches ?? {})) {
      const nodes = Array.isArray(b) ? b : (b.Line ?? []);
      walk(nodes);
    }
    const branches = Object.keys(s.branches ?? {});
    return {
      name: s.name,
      slot: s.slot,
      key: s.key,
      cooldown: s.cooldown,
      moveBodies,
      branches,
      hasToxos: branches.some((b) => /Toxos/i.test(b)),
      hasDendron: branches.some((b) => /Dendron/i.test(b)),
      hasAir: branches.some((b) => /^Air/i.test(b)),
    };
  });

  return (
    <div className="page-wrap">
      <div className="detail-back">
        <Link href="/characters" className="btn small">← All characters</Link>
      </div>

      <header className="char-header">
        <div className="char-header-main">
          <h1>{char.name}</h1>
          <div className="char-header-meta">
            <span className="chip">{char.base}</span>
            {char.author && <span className="chip ghost">by {char.author}</span>}
            <span className="chip ghost">{char.skills.length} skills</span>
          </div>
        </div>
        <div className="char-header-actions">
          <Link className="btn primary" href={`/studio?character=${slug}`}>⚡ Open in Studio</Link>
        </div>
      </header>

      {char.description && <p className="char-desc">{char.description}</p>}
      {char.mechanic && (
        <div className="char-mechanic">
          <span className="kicker">Mechanic</span>
          <p>{char.mechanic}</p>
        </div>
      )}

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-label">Verdict</span>
          <span className={`stat-value ${errors.length ? "bad" : "good"}`}>
            {errors.length ? "FAIL" : "PASS"}
          </span>
          <span className="stat-sub">{errors.length} error(s)</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Warnings</span>
          <span className="stat-value warn">{warnings.length}</span>
          <span className="stat-sub">cosmetic only</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Skills</span>
          <span className="stat-value">{stats.skills}</span>
          <span className="stat-sub">{stats.nodes} nodes total</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Cast time</span>
          <span className="stat-value">{stats.castSeconds}s</span>
          <span className="stat-sub">total timeline</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Damage</span>
          <span className="stat-value">{stats.totalDamage}</span>
          <span className="stat-sub">across all skills</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Size</span>
          <span className="stat-value">{(raw.length / 1024).toFixed(0)} KB</span>
          <span className="stat-sub">JSON</span>
        </div>
      </div>

      <section className="section">
        <h2>Skill roster</h2>
        <div className="skill-grid">
          {skillStats.map((s) => (
            <div key={s.name} className="skill-card">
              <div className="skill-card-head">
                <span className={`slot-badge slot-${s.slot?.toLowerCase() ?? "unknown"}`}>
                  {s.slot ?? "—"}
                </span>
                <span className="skill-card-name">{s.name}</span>
                {s.slot === "SKILL" && (
                  <span className="skill-card-key">K{s.key} · {s.cooldown}s</span>
                )}
              </div>
              <div className="skill-card-stats">
                <span className="move-count">{s.moveBodies} move bodies</span>
                <div className="mode-tags">
                  {s.hasToxos && <span className="mode-tag toxos">Toxos</span>}
                  {s.hasDendron && <span className="mode-tag dendron">Dendron</span>}
                  {s.hasAir && <span className="mode-tag air">Air</span>}
                </div>
              </div>
              <div className="branch-count">{s.branches.length} branches</div>
            </div>
          ))}
        </div>
      </section>

      {errors.length > 0 && (
        <section className="section">
          <h2>Validation errors</h2>
          <div className="fail-banner">{errors.length} error(s) must be fixed before export.</div>
          {errors.map((e, i) => (
            <div key={i} className="issue error">
              <span className="rule">{e.code}</span>
              {e.message}
              {e.skill && <div className="loc">{e.skill}</div>}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

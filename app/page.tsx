import Link from "next/link";
import fs from "node:fs/promises";
import path from "node:path";
import { buildCharacter } from "@/lib/character";
import type { Character } from "@/lib/types";

export const runtime = "nodejs";

const CHARACTERS_DIR = path.join(process.cwd(), "characters");

async function getFeatured() {
  try {
    const files = (await fs.readdir(CHARACTERS_DIR)).filter((f) => f.endsWith(".json"));
    const chars: { slug: string; name: string; base: string; skills: number; errors: number }[] = [];
    for (const file of files) {
      if (!/^[a-z0-9][a-z0-9-]*\.json$/.test(file)) continue;
      try {
        const raw = await fs.readFile(path.join(CHARACTERS_DIR, file), "utf8");
        const parsed = JSON.parse(raw) as Character;
        const build = buildCharacter(parsed);
        chars.push({
          slug: file.replace(/\.json$/, ""),
          name: parsed.name,
          base: parsed.base,
          skills: parsed.skills?.length ?? 0,
          errors: build.issues.filter((i) => i.severity === "error").length,
        });
      } catch { /* skip */ }
    }
    // Featured = Chloros first, then the rest
    return chars.sort((a, b) => (a.slug === "chloros-grove-warden" ? -1 : b.slug === "chloros-grove-warden" ? 1 : a.name.localeCompare(b.name)));
  } catch {
    return [];
  }
}

const FEATURES = [
  {
    kicker: "Build",
    title: "Timeline editor",
    text: "Add, reorder and configure every Skill Builder node — WAIT, HITBOX, VELO, BRANCH, COUNTER… — with field docs and game-exact keys.",
  },
  {
    kicker: "Preview",
    title: "Live canvas playback",
    text: "Watch the move play out on a stud grid: hitbox flashes, lunges, VFX bursts, SFX pings — scrub to any frame.",
  },
  {
    kicker: "Test",
    title: "Lint + simulate",
    text: "Stable rule IDs (E_*/W_*), stun-coverage checks, branch-target verification and a deterministic event log with duration, damage and DPS.",
  },
  {
    kicker: "Agents",
    title: "HTTP-first API",
    text: "POST /api/skills/validate · /simulate · /encode · /decode. Any agent can build, test and export a working KLUv/... code without a browser.",
  },
];

const CURL = `# lint a document an agent just drafted
curl -s $STUDIO/api/skills/validate \\
  -H 'content-type: application/json' \\
  -d '{"skills":[{"name":"Test Jab","slot":"SKILL","key":1,"cooldown":4,
       "line":[{"K_NAME":"WAIT","TIME":0.12},
               {"K_NAME":"HITBOX","SIZE":"5, 5, 5","POSITION":"0, 0, 3",
                "DAMAGE":6,"STUN":0.4,"ATTACK TYPE":"Melee"}],
       "req":[],"prop":[]}]}'

# → {"ok":true,"report":{"ok":true,"issues":[...],"stats":{...}}}

# when it passes: encode a paste-ready import code
curl -s $STUDIO/api/skills/encode ... -d '{"skills":[...]}' → {"code":"KLUv/..."}`;

export default async function Home() {
  const featured = await getFeatured();

  return (
    <>
      <section className="hero">
        <h1>
          Build, preview & test <span className="grad">Jujutsu Shenanigans skills</span> — in the browser.
        </h1>
        <p className="lede">
          JJS Skill Studio is an agent-first workshop for the JJS Skill Builder: a research-backed node
          reference, a visual timeline editor, canvas hitbox preview, a deterministic simulator with a
          transparent lint report, and one-click export of game-ready <code>KLUv/...</code> import codes.
        </p>
        <div className="cta-row">
          <Link className="btn primary" href="/studio">
            ⚡ Open the Studio
          </Link>
          <Link className="btn" href="/characters">
            🎭 Character roster
          </Link>
          <Link className="btn" href="/docs">
            📚 Research & format spec
          </Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section featured-section">
          <div className="section-head">
            <h2>Featured characters</h2>
            <Link href="/characters" className="section-link">View all →</Link>
          </div>
          <div className="featured-grid">
            {featured.slice(0, 4).map((c) => (
              <Link key={c.slug} href={`/characters/${c.slug}`} className="featured-card">
                <div className="featured-card-head">
                  <h3>{c.name}</h3>
                  <span className={`verdict-dot ${c.errors ? "bad" : "good"}`} title={c.errors ? `${c.errors} errors` : "validated"} />
                </div>
                <div className="featured-card-meta">
                  <span className="chip">{c.base}</span>
                  <span className="chip ghost">{c.skills} skills</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="cards">
        {FEATURES.map((f) => (
          <div className="card" key={f.title}>
            <div className="kicker">{f.kicker}</div>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        ))}
      </section>

      <section className="section">
        <h2>Agents can drive the whole loop</h2>
        <p className="sub">
          No headless browser needed — validation, simulation and KLUv encoding are plain JSON endpoints
          (see <a href="https://github.com/Clovetie/JJSskbuilder/blob/arena/7398f854-jjsskbuilder/AGENTS.md">AGENTS.md</a>).
        </p>
        <pre className="codeblock">{CURL}</pre>
      </section>

      <section className="section">
        <h2>Why this exists</h2>
        <p className="sub">
          The community has code hubs, ID lists and desktop tools — but no open, web-native place where a
          builder (human <em>or agent</em>) can draft a move, see it play, get a real pass/fail report, and
          paste a working code into the game. That gap is what this repo fills. Full competitive notes live
          in <Link href="/docs">docs/research/04-competitive-analysis.md</Link>.
        </p>
      </section>
    </>
  );
}

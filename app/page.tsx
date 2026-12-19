import Link from "next/link";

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

export default function Home() {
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
          <Link className="btn" href="/docs">
            📚 Research & format spec
          </Link>
          <a className="btn ghost" href="/api/blocks" target="_blank" rel="noreferrer">
            🤖 API discovery
          </a>
        </div>
      </section>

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

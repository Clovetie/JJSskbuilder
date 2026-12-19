# AGENTS.md — building JJS skills with this repo

You are an AI agent working with **JJS Skill Studio**. This guide is the contract for building, testing and exporting *Jujutsu Shenanigans* skills programmatically.

## What a "skill" is here

A **document** = `ParsedSkill[]`. Each skill has a `slot` (`SKILL` | `SPECIAL` | `AWAKENING` | `MELEE` | `CHASE`) and a `line` of ordered blocks that fire top-down with a 0.01 s buffer between them. `WAIT` blocks stall for their `TIME`. The canonical TypeScript shape lives in `lib/types.ts`; the field-level docs live in `lib/blocks.ts` and `docs/research/03-block-reference.md`.

```jsonc
{
  "name": "Test Jab",
  "slot": "SKILL",
  "key": 1,            // SKILL only: key slot 1..8
  "cooldown": 4,       // seconds
  "line": [
    { "K_NAME": "SFX",    "ID": 4571259077 },
    { "K_NAME": "WAIT",   "TIME": 0.12 },
    { "K_NAME": "HITBOX", "SIZE": "5, 5, 5", "POSITION": "0, 0, 3",
      "DAMAGE": 6, "STUN": 0.4, "ATTACK TYPE": "Melee" }
  ],
  "req": [],
  "prop": []
}
```

**Rules that break movesets if you ignore them:**

1. `K_NAME` values are exact — `VELO`, `HITCNCL`, `SETMELEE`… never "correct" the spelling.
2. `WAIT.TIME` must be ≥ 0.05 (below that the game may skip it).
3. Stun must cover the gap to your next hitbox (the linter's `W_STUN_GAP` tells you the number).
4. Branch labels must match a skill name or branch label character-for-character (`E_BRANCH_MISSING`).
5. Unique `KEY` per SKILL slot (`E_DUPLICATE_KEY`) — except a complementary
   awakening pair: one entry with `AWK` (hide in awakening) + one with `AWK2`
   (hide in base) may share a key; that is how moveset swaps ship.
6. `SIZE` / `POSITION` / `FORCE` are strings: `"x, y, z"`.
7. Always run validate → fix → encode. Never ship a code with `errors > 0`.

## HTTP API

Base path = wherever the app is running (local: `http://localhost:3000`, deployed: your Vercel URL).

| Endpoint | Method | Body | Returns |
| --- | --- | --- | --- |
| `/api/blocks` | GET | — | Block catalog + game data (sounds, states, anims, bases) |
| `/api/presets` | GET | — | Four ready-made documents (`PRESETS`) |
| `/api/skills/validate` | POST | `{ skills }` | `{ report: { ok, issues[], stats } }` |
| `/api/skills/simulate` | POST | `{ skill }` | `{ report, sim: { events[], durationSec, totalDamage, dps, notes[] } }` |
| `/api/skills/encode` | POST | `{ skills }` | `{ code: "KLUv/...", report }` |
| `/api/skills/decode` | POST | `{ code }` | `{ skills, report }` |
| `/api/characters` | GET | — | `{ characters: [{ slug, name, base, author, skills }] }` from `characters/*.json` |
| `/api/characters` | POST | `{ character, tags? }` | Full build: `{ ok, issues, report, simulations[], stats, code }` |
| `/api/characters/[slug]` | GET | `?tags=Flames=5` | One committed character + live report/sims |

### Making your own character

A character = metadata + `skills`. The unit that ships is a file,
`characters/<slug>.json` (see `characters/README.md`).

```bash
# 1. draft → build (validate + simulate every slot + encode)
curl -s $STUDIO/api/characters -H 'content-type: application/json' \
  -d '{"character": {"name":"My Fighter","base":"Vessel (Yuji)","author":"me",
       "skills":[ ... ]}, "tags": "Flames=5"}'
# → { ok, issues[], simulations[{name,sim}], stats, code: "KLUv/..." }

# 2. iterate until ok:true (no E_* issues), then commit
#    the object as characters/my-fighter.json
```

**Reference roster** (see `characters/README.md`): `ashborn-flame-sorcerer.json` —
a flame fighter whose every hit stacks `Flames` on the opponent
(`TAG … ADD, LAST HIT: 1`) and whose attacks open with cascading
`TAG CHECK ">=10" → "Infernal Lance"`, `">=5" → "Empowered …"` — a passing
check **replaces the normal path** (the community variant pattern), so tier
order in the line decides which variant fires; Cinder Slam also carries a
`HITCNCL` hit-confirm branch. `frostbound-warden.json` freeze-locks: at 5
`Frost` stacks its finishers Shatter with **no further stacking**.
`volt-strider.json` cycles a self-tag (`LAST HIT: -1`) through
`==0/==1/==2` checks whose branches `SET` the next mode. Replay Ashborn with
`GET /api/characters/ashborn-flame-sorcerer?tags=Flames=5`
and watch `simulations[].sim.events` show `check Flames >=5 → PASS`.

### Game-shape rules (what the exporter must emit — verified on real codes)

These are the export bugs that make the game silently drop content while the
editor looks fine. The codec (`lib/klvu.ts`) enforces all of them; keep the
character files compliant:

1. **Branches**: body key is **`Branch` (singular)**, values are
   **`{Line, Req}` objects** — never `Branches`/bare arrays (see
   `docs/research/02-klvu-code-format.md`).
2. **Exactly 4 `MELEE` entries per character**, no `KEY` on them — the game
   reads the chain top-down: M1, M1, M1, ragdoll finisher. `W_MELEE_COUNT`
   fires otherwise.
3. **Animation cancel**: a timeline that ends mid-animation gets its anim
   hard-cut with no fadeout. Append a trailing `WAIT` covering
   `animEnd − timelineEnd` (rounded up to 0.05) — `W_ANIM_CUT`'s hint gives
   the exact number. Roster rule: zero `W_ANIM_CUT`.
4. **Real values only**: `ATTACK TYPE` ∈ `Melee/Bullet/Explosion/Swarm/Domain`
   (no `"Projectile"` → use `Bullet`); `EFFECT` ∈ the 47 native names
   (`lib/gamedata.ts → VISUAL_EFFECTS` — no `Explosion/Spark/Lightning/Aura`).
5. **Entry fields**: SKILL gets entry-level `TOOL TIP`; SPECIAL/CHASE get
   `COOLDOWN`; MELEE gets neither `KEY` nor `COOLDOWN`.

### Tag semantics (TAG node — 8 boxes)

| Field | Meaning |
| --- | --- |
| `TAG` | Variable name — must match across nodes |
| `VALUE` | Add amount / set amount / check target |
| `TIME` | Seconds the tag persists (decay is not scheduled inside one cast by our simulator) |
| `CHECK` | `""` off · `"true"` = `==VALUE` · or comparison `">=5"`, `"<1"`, `"!=0"` |
| `ADD/REMOVE` | `"Add"` / `"Remove"` mutation direction |
| `SET` | Force the value instead of adding |
| `BRANCH` | Branch fired when a CHECK passes (check replaces the rest of the line) |
| `LAST HIT` | `-1` = self · `1` = last person you hit |

Simulator: seed with `tags: { "Flames": 5 }` (API) or the studio's
"Pre-set tag stacks" input; `sim.tags` shows the store **after** the cast.

### Animations & visuals (polish pass)

Full guide: **`docs/research/06-animations-visuals.md`** (researched in-game
semantics + recipes). The short version:

- **ANIM:** `ANIM_USE: [set, index]` (set = origin character oldest→newest),
  `PREVIEW: [start, end]` = trim window. Calibration loop: `ANIM → WAIT
  0.12–0.25 → HITBOX + impact SFX`, with the WAIT tuned to the impact-frame
  timestamp (bundled in `lib/gamedata.ts → ANIMS`; all 515 native IDs at
  jjsskillbuilder.com/animation-ids). `FADE IN/OUT 0.08–0.15` when chaining;
  `LOOPED` only for stances; never end a timeline mid-animation.
- **VISUAL:** effect spawns at the **limb center** (limb frame = effect
  frame). `SIZE`/`ALT SIZE` are multipliers (final = SIZE × ALT SIZE);
  `OPACITY 0 → ALT OPACITY 1` fades a flash out; `COLOR`/`ALT COLOR` are
  `"r, g, b"` fades. Hit-confirm standard: `Glow` + `LIMB: Humanoid Root
  Part` + `SIZE 0.95` + `LAST HIT 1`, on the same frame as HITBOX + SFX.
- Palettes and the verified effect list live in `lib/gamedata.ts`
  (`VISUAL_RGB`, `VISUAL_EFFECTS`) and are served by `GET /api/blocks`.

### Canonical agent workflow

```bash
STUDIO=http://localhost:3000

# 1. draft → validate
curl -s $STUDIO/api/skills/validate -H 'content-type: application/json' \
  -d @draft.json          # { "skills": [ ... ] }

# 2. simulate the hero skill (event log + report)
curl -s $STUDIO/api/skills/simulate -H 'content-type: application/json' \
  -d '{"skill": { ... }}'

# 3. encode only when report.ok === true
curl -s $STUDIO/api/skills/encode -H 'content-type: application/json' \
  -d @draft.json          # → { "code": "KLUv/...", "report": {...} }
```

### Issue codes to switch on

| Code | Severity | Meaning / fix |
| --- | --- | --- |
| `E_EMPTY_DOC` / `E_EMPTY_LINE` | error | Add skills / blocks. |
| `E_MISSING_KEY` / `E_DUPLICATE_KEY` | error | Give every SKILL a unique `key` 1–8 (the AWK/AWK2 hide-pair exception is the only dup allowed). |
| `E_WAIT_SHORT` | error | `TIME < 0.05` → raise it. |
| `E_SFX_NO_ID` | error | SFX needs a positive Roblox audio id. |
| `E_ANIM_NO_USE` | error | ANIM needs `ANIM_USE: [set, index]`. |
| `E_VISUAL_NO_EFFECT` / `E_VISUAL_BAD_COLOR` | error | Name a native effect; colors must be `"r, g, b"` 0–255. |
| `W_VISUAL_UNKNOWN_EFFECT` | warning | Effect not in the verified list — misspellings spawn nothing. |
| `W_VISUAL_NO_LIFETIME` / `W_VISUAL_ZERO_SIZE` | warning | Invisible effect — check TIME and SIZE (a multiplier, 1 = normal). |
| `W_ANIM_NO_PREVIEW` / `W_ANIM_BAD_PREVIEW` / `W_ANIM_BAD_SPEED` | warning | No/inverted trim window or SPEED ≤ 0 — you can't time hits without PREVIEW. |
| `W_ANIM_CUT` | warning | Line ends mid-animation (anim hard-cuts, no fadeout) — append the trailing `WAIT ≥ X` from the hint. |
| `W_MELEE_COUNT` | warning (character) | M1 chain ≠ exactly 4 `MELEE` entries — the game reads 4, top-down. |
| `W_BAD_ATTACK_TYPE` | warning | `ATTACK TYPE`/`ATTACK TYPE2` outside the real 5 (`Melee/Bullet/Explosion/Swarm/Domain`). |
| `E_BRANCH_MISSING` / `E_BRANCH_EMPTY` | error | Fix the branch label (exact match) or add the branch. |
| `E_BAD_PREFIX` / `E_BAD_MAGIC` / `E_TRUNCATED` | error | KLUv code corrupted or truncated when copied. |
| `E_TAG_NO_NAME` / `E_TAG_BAD_CHECK` | error | TAG node needs a name; `CHECK` must be `"true"` or e.g. `">=5"`. |
| `E_EMPTY_BRANCH` | error | A named branch has no nodes. |
| `C_NO_NAME` / `C_EMPTY` | error | Character needs a name and at least one skill. |
| `W_STUN_GAP` | warning | Stun doesn't reach the next hitbox — the linter gives the exact number. |
| `W_NO_COOLDOWN` / `W_ZERO_COOLDOWN` | warning | Set a sane cooldown. |
| `W_HITBOX_NO_DMG` / `W_HITBOX_NO_STUN` / `W_HITBOX_ZERO_SIZE` | warning | Damaging hitbox should hurt, stun and have volume. |
| `W_UNKNOWN_BLOCK` | warning | Node not in our catalog — passed through untouched (game updates). |
| `W_TAG_NOOP` | warning | TAG mutates by 0 and has no SET — nothing changes. |
| `C_NO_COMBAT` / `C_NO_ATTACKS` | warning | Character has no HITBOX / no melee or skill slots. |
| `I_NO_SFX` | info | Moves feel flat without audio. |

The full list is generated from `lib/validate.ts` — treat that file as the source of truth.

## Simulation semantics (what `sim.events` means)

- `t` = seconds from cast; spanning events carry `end`.
- `WAIT` stalls; every other node costs ~0.01 s.
- `HITBOX` events include `damage`, `pos`, `size` (studs, relative to the user).
- `VISUAL` events include `effect` and the authored `color` (`"r, g, b"`).
- `VELO` events include `force`; the preview integrates them into user displacement.
- `BRANCH` events note the target; in-skill branches are inlined (see `notes`).
- It is a **model of JJS, not the game** — always do a final in-game test (private server → Build Mode).

## Learning the craft

Read, in order: `docs/research/01-skill-building-overview.md` → `03-block-reference.md` → `05-starter-recipes.md`. Load a preset (`GET /api/presets`), mutate it, and keep `report.ok === true` before encoding.

## Repo conventions

- Pure logic belongs in `lib/` (no React imports) so both the UI and the API share it.
- Rule ids and endpoint payloads are a public contract — add, don't break.
- Keep KLUv quirks (empty tables `[]`, `DATA` as a string, key order) inside `lib/klvu.ts` only.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

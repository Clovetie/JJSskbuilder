# 04 — Competitive Analysis: JJS Skill Tools

*Retrieved 2026-12-15. What exists, what's good, what's missing — and how JJS Skill Studio is different.*

## Landscape

| Tool | Type | Core strengths | Gaps |
| --- | --- | --- | --- |
| **[jjsbuilder.com](https://jjsbuilder.com/)** | Web hub | 267+ community moveset codes, ID databases (sound/mesh/texture/billboard/emote), character guides, community submissions, a visual **Build Planner**, and a `/editor/` with a **3D spatial preview** (orbit camera, timeline scrub, "game-format fields preserved"). Strong SEO/content engine. | Editor is a *preview/planner* — content hub first; no agent-facing API, no lint/test report, no simulation of game rules. |
| **[jjsskillbuilder.com](https://jjsskillbuilder.com/)** | Web editor | Decodes/edits `KLUv/...` codes fully in-browser, **2D hitbox playback** on a stud grid, Quick Balance (CD/DMG scaling), undo/redo, raw JSON view, **verified Sound IDs** (live-checked against Roblox Economy API, ~1,717 entries), 515 animation IDs with `ANIM_USE` coordinates, 28 presets, an AI generator page, hand-build checklists. Claims standard single-segment zstd re-encode. | Single-page tool; "AI generator" is a separate cloud page; validation limited to "0 Issues" style checks; no REST API for agents; no community gallery of *tested* builds (submissions via email). |
| **[Arayashiki](https://github.com/woogi999/arayashiki)** (GitHub) | **Desktop app** (Windows) | The technical benchmark: **lossless byte-for-byte KLUv round-trip** (preserves unknown nodes/fields, key order, JSON quirks), Blender-style node/branch UI, a **deterministic simulator** (threads, WAITs, gated branches, loops, tags, states, hitboxes, projectiles @240 Hz, ragdolls, golden tests), 3D viewport with ported JJS VFX, frame meter + event log, video export, **MCP server with 29 tools**, `sbs` CLI, in-app assistant, handbook + 37 real moves explained, gamedata extracted from the game via Studio MCP. | Windows desktop install; not a website; heavy client. Its MCP/CLI are the reference for *agent capabilities*, but agents can't call them without the app running locally. |
| **[pythonshenanigans](https://pypi.org/project/pythonshenanigans/)** (PyPI) | Python library | Generate JJS-valid character codes programmatically: all nodes/conditions/properties, skill types, branches, custom nodes, domain, fake rigs. | Library only — no preview, no validation UX, Python-side only. |
| **[tuke10.github.io](https://tuke10.github.io/)** | Tutorial site | Deep node-by-node tutorial, base64+zstd template, animation index table, practical heuristics (stun coverage, `Cancel on end`, `LAST HIT`). | Static tutorial, no tools. |
| **In-game Skill Builder** | The source of truth | Authoritative behavior, Workshop sharing. | Laggy menus (especially mobile), no offline planning, no linting, hard to iterate. |

## What the winners do well (we copy this)

1. **Decode → edit → re-encode `KLUv/` codes locally** with zero login (jjsskillbuilder, jjsbuilder/editor, Arayashiki).
2. **Visual timeline + hitbox preview** — 2D stud grid playback (jjsskillbuilder) or 3D spatial study (jjsbuilder) — before going in-game.
3. **Quick multipliers** (CD ×0.5, DMG ×1.25) with undo.
4. **Verified asset IDs** instead of dead-link lists (jjsskillbuilder checks the Roblox Economy API live).
5. **Presets/templates** lifted from real exports (Arayashiki's templates; jjsskillbuilder's 18 kits).
6. **Structured checklists** for manual in-game building.
7. **Lossless passthrough** for unknown fields (Arayashiki) — future-proof.

## Where we beat them (our wedge)

| Capability | Them | **JJS Skill Studio (this repo)** |
| --- | --- | --- |
| **Agent-native**: REST API to create/validate/encode/simulate skills, JSON schema, `AGENTS.md` | ✗ (Arayashiki's MCP needs a Windows app running) | ✓ **HTTP-first** — any agent on any OS builds a skill with `POST /api/skills/*` |
| **Test report**: semantic lint (stun coverage, branch targets, duplicate keys, empty lines, gate sanity) + pass/fail verdict | partial ("0 Issues" black box) | ✓ transparent **rule IDs, severities, line/node pointers** |
| **Simulation**: deterministic event log with timestamps, duration, damage total, DPS | Arayashiki only (desktop) | ✓ in-browser + API (`/api/skills/simulate`) |
| **Preview**: animated canvas — user/dummy, hitbox flashes, lunges, SFX/VFX timeline strip, scrub + play | static or 2D-only playback | ✓ combined **canvas preview + event log + frame scrubber** |
| **Docs bundled with tool**: full research set (format spec, block reference, recipes, competitive notes) in-repo | scattered across sites/repos | ✓ `docs/research/` ships next to the code |
| **Open, portable skill JSON** (clean schema, separate from game quirks) | raw game JSON only | ✓ canonical `SkillDoc` model ⇄ `KLUv` converter |
| **Deployable anywhere** | — | ✓ one-click **Vercel** deploy; API is serverless-ready |

## Strategy notes

- **Do lossless where it counts**: preserve unknown fields/keys on decode→encode (v1: keep a `__raw` shadow of untouched entries).
- **Lean on Arayashiki's semantics** for the simulator (WAIT buffering, HITCNCL windows, branch gating) but state clearly it's a *model, not JJS* — final truth is in-game testing.
- **Verified IDs**: adopt jjsskillbuilder's live Roblox Economy API check as a future feature (needs outbound API access; document as roadmap).
- **Content moat**: our recipes + research docs are agent-readable — agents can be pointed at `docs/research/` to learn the craft before building.

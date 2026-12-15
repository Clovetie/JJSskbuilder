# JJS Skill Studio

**Build, preview, test and export Jujutsu Shenanigans (JJS) Skill Builder movesets — in the browser, or over HTTP for agents.**

This repository is two things:

1. **A research knowledge base** on JJS skill building — the custom-move system inside the Roblox game *Jujutsu Shenanigans* — covering the `KLUv/...` code format, every timeline block, the community tool landscape, and copy-paste starter recipes ([`docs/research/`](./docs/research/README.md)).
2. **JJS Skill Studio** — an agent-first web app (Next.js, Vercel-ready) where humans and AI agents draft skills on a visual timeline, watch them play out on a canvas, get a transparent lint/simulation report, and export paste-ready `KLUv/...` import codes.

> Fan-made. Not affiliated with Roblox or the Jujutsu Shenanigans developers.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000  → open /studio
npm test         # codec + validator + simulator tests (node:test via tsx)
npm run build    # production build (also type-checks)
```

## What's inside

| Path | Purpose |
| --- | --- |
| `docs/research/` | Overview, KLUv format spec, 37-block reference, competitive analysis, recipes, sources |
| `app/studio` | The studio UI (timeline editor, preview, test, code tabs) |
| `app/api/*` | Agent-facing REST endpoints — see [`AGENTS.md`](./AGENTS.md) |
| `lib/klvu.ts` | `KLUv/...` ⇄ JSON codec (Node native zstd) |
| `lib/validate.ts` | Semantic linter with stable rule ids (`E_*`, `W_*`, `I_*`) |
| `lib/simulate.ts` | Deterministic timeline simulator (event log, damage, DPS) |
| `lib/presets.ts` | Four starter builds (M1 chain, Black Flash, Counter, Air Variant) |
| `lib/blocks.ts` | Block catalog: fields, defaults, docs — powers the editor and `GET /api/blocks` |
| `characters/` | Agent-built characters — metadata + full slot documents (see `characters/README.md`); listed by `GET /api/characters` |
| `characters/ashborn-flame-sorcerer.json` | Reference character: stacks a `Flames` tag on the opponent, unlocks empowered moves at 5 stacks |

## The loop

```
draft (UI or API) → validate (lint) → simulate (preview/test) → encode KLUv → paste in-game
```

- **Preview** — canvas playback of hitboxes, lunges, VFX and SFX with a scrubbable event timeline.
- **Test** — stun-coverage checks, branch-target verification, duplicate key detection, empty-line/gate sanity, plus a deterministic event log with duration, total damage and DPS.
- **Export** — `POST /api/skills/encode` returns a `KLUv/...` string the game can import (private server → Build Mode → Import).

## Deploying to Vercel

The app is a standard Next.js project with no special build config:

```bash
vercel deploy          # or connect the repo in the Vercel dashboard
```

API routes run on the Node runtime and use Node's built-in zstd (`engines.node >= 22.15`), so there are no native dependencies.

## Further reading

- [Research index](./docs/research/README.md)
- [Agent guide](./AGENTS.md)
- [Competitive analysis](./docs/research/04-competitive-analysis.md)

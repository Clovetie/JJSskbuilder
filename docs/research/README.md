# JJS Skill Building — Research Index

Research on **JJS skill building** — the custom-move system inside *Jujutsu Shenanigans* (JJS), a Roblox game — and the ecosystem of tools that has grown around it. This folder is the knowledge base that powers **JJS Skill Studio** (the web app at the repo root).

| Doc | What it covers |
| --- | --- |
| [01 — Skill Building Overview](./01-skill-building-overview.md) | What JJS Skill Builder is, how Build Mode works, the timeline/node mental model, and the full build workflow. |
| [02 — KLUv Code Format](./02-klvu-code-format.md) | The `KLUv/...` moveset import code: base64 + Zstandard JSON, outer schema, Roblox encoder quirks, round-trip rules. |
| [03 — Block Reference](./03-block-reference.md) | Every Skill Builder node/block, its fields, defaults, and semantics (WAIT, HITBOX, VELO, BRANCH, …). |
| [04 — Competitive Analysis](./04-competitive-analysis.md) | The existing websites/tools (jjsbuilder.com, jjsskillbuilder.com, Arayashiki, pythonshenanigans) — what they do, what they lack, and how we beat them. |
| [05 — Starter Recipes](./05-starter-recipes.md) | Four copy-paste beginner builds (Custom M1, Black Flash, Counter, Air Variant) that ship as presets in the studio. |
| [Sources](./SOURCES.md) | Every URL consulted, with retrieval dates. |

## TL;DR for agents

- JJS custom moves are **timelines of ordered blocks** (`Line`), grouped into **skills** (key slots 1–8, Special, Awakening, Melee, Chase).
- Everything exports as one string: **`KLUv/` + base64(zstd(JSON))**. Decode it, edit it, re-encode it — that is the whole interchange format.
- The fastest safe loop: **build → lint (validate) → simulate (preview/test) → export KLUv → paste in-game**. Skill Studio implements this loop in the browser and over HTTP (see `AGENTS.md`).
- Community wisdom: *stun must cover the gap until the next hitbox; "Cancel on end" is almost always on; use `LAST HIT` for hit-confirmation effects; never rename a node's true `K_NAME`.*

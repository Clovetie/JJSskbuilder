# JJS Skill Building — Research Index

Research on **JJS skill building** — the custom-move system inside *Jujutsu Shenanigans* (JJS), a Roblox game — and the ecosystem of tools that has grown around it. This folder is the knowledge base that powers **JJS Skill Studio** (the web app at the repo root).

| Doc | What it covers |
| --- | --- |
| [01 — Skill Building Overview](./01-skill-building-overview.md) | What JJS Skill Builder is, how Build Mode works, the timeline/node mental model, and the full build workflow. |
| [02 — KLUv Code Format](./02-klvu-code-format.md) | The `KLUv/...` moveset import code: base64 + Zstandard JSON, outer schema, Roblox encoder quirks, round-trip rules. |
| [03 — Block Reference](./03-block-reference.md) | Every Skill Builder node/block, its fields, defaults, and semantics (WAIT, HITBOX, VELO, BRANCH, …). |
| [04 — Competitive Analysis](./04-competitive-analysis.md) | The existing websites/tools (jjsbuilder.com, jjsskillbuilder.com, Arayashiki, pythonshenanigans) — what they do, what they lack, and how we beat them. |
| [05 — Starter Recipes](./05-starter-recipes.md) | Four copy-paste beginner builds (Custom M1, Black Flash, Counter, Air Variant) that ship as presets in the studio. |
| [06 — Animations & Visuals](./06-animations-visuals.md) | Anim rows/preview windows, the 47 native effects, trails, glows, particles and how to time them. |
| [07 — Frameworks](./07-frameworks.md) | The eleven real game exports under `tmp/fw/` — what each teaches (M1 chain, modes, use-twice, bar…). |
| [08 — Blocks Complete](./08-blocks-complete.md) | The full block inventory cross-checked wiki × `lib/blocks.ts` × exports, projectile tag system, M4 routing, conditions/properties/variants. |
| [09 — Mechanics & Timings](./09-mechanics-timings.md) | Controls & Mechanics behavior layer: counters, damage types, ragdoll, evasion, per-move timing table (applied fixes), vessel rework + hide-prop moveset swap, dash preset. |
| [10 — Build Mode & Workshop](./10-build-mode-workshop.md) | Host-system layer: Character Block schema (= our export), Connect node, logic-block inventory, notable bugs, and the Workshop distribution path for our codes. |
| [11 — Community Codes](./11-community-codes.md) | Decoding public `KLUv/` libraries with our own lib: hide-pair/USE/FLIP patterns, catalog gaps (HighlightCore, DirectionLock, ANIM sets, HITBOX BRANCH TARGET), community build grammar. |
| [12 — Dio Brando, decoded](./12-dio-brando-decoded.md) | The 17-entry Depozz kit: SPAWN/DEATH entry semantics (`USEONDEATH`), CHASE Dash, time-stop recipe, updated catalog gaps, and the 8-chunk fetch forensics (single-char corruption symptoms + repair). |
| [13 — Overdrive, decoded](./13-overdrive-decoded.md) | The 16-entry Vessel kit (Charge input-combo special, 80 s awakening): missing-char forensics — chunk-law length audit, prefix bisection, brute-force reinsertion — plus validator pass and corpus scoreboard. |
| [14 — Game-extracted schema parity](./14-game-schema-parity.md) | Arayashiki's binary-extracted `SkillDefault` vs our block catalog: 47-effect confirmation, 12-kind field parity pass (new fields for VISUAL/PARTICLE/PROJECTILE/…, AIM/HOLD/ULT gates), 28 STATES, ANIM_SETS lookup, LAST HIT semantics. |
| [15 — Handbook semantics & patterns](./15-handbook-semantics-patterns.md) | The Arayashiki handbook cross-check: LAST HIT time-window semantics, name-form ANIM_USE (validator fix), BRANCH fall-through/comments, the pattern compendium (blocked-recoil, detector/probe ladders, clear-then-set…), physics numbers, and the new `W_UNKNOWN_FIELD` (`RUN IN SERVER` mystery). |
| [16 — Take Over, decoded](./16-takeover-decoded.md) | The single-chunk Sukuna SPECIAL grab: Domain-HITBOX split routing (Grab/Hit), 7-part GRAB ladder, nine-state lockdown, cancel chain. Plus the Johnny Joestar fetch forensics: base64 no-pad truncation, FCS ground truth, standalone-block decompression, cache-bust protocol, and the validated drop-hunt methodology. |
| [17 — Skill Builder wiki reference](./17-skill-builder-wiki.md) | Fandom Build Mode/Skill_Builder transcription: every node with wiki→JSON key map (State ×28 wired into `lib`, Conditions→gates, Properties→prop keys), attack-type counterability, variant trigger + full skill timing tables, recipes, known game bugs. Applied: `STATES`→28, `VISUAL_EFFECTS`→48 (`Strong Lightning`), ANIM `TARGET`, SFX `END`=500, wiki Mahoraga import fixture. |
| [18 — Community round 2](./18-community-round2.md) | Kenjaku VFX library + Choso Kamo WIP + Meguna move-swap + Dot's Ryu Ishigori + IDK Sukuna (Vessel) + UNLICENSED ROBOT (Puppet Master) + CorvusYT VFX & Mesh pack + Byb's Shinjuku Gojo + Kiryu Kazuma Dragon Style + Byb's Yuji Itadori WIP + M1 Killer + Loki + 16F sukuna + Rose's 15F + 15-Finger Sukuna + yuji black flashes + Honored vessel + Yuji itadori v2.5 + Meguna(shadow vessel) + Space's Meguna (WIP) decoded: entry kinds beyond SKILL (SPECIAL/CHASE/MELEE/AWAKENING), DATA-less section markers (`[MESHS]` → empty-body import fix), `TOOL TIP`/`Prop.VAR`, typed `ULTGIB AMOUNT` (`-inf`/`inf`) and `CONNECT.RANGE` envelopes, `Req` gates incl. `BAR`/`ULT`-gated and ungated awakenings, `RUN IN SERVER` corpus → 10 kits/633 nodes, community import lint baselines (19 distinct; 20 pages — §20 canonical-equals §13, key-order non-canonicity), fence-split capture recipe + FCS/probe oracle rules (incl. the lexicographic-glob concat trap), the structure-green/payload-broken repair recipe (NPC-remix ground truth, node-diff), and the single-char-hidden-in-entropy bisection recipe (JSON.parse gate). |
| [Sources](./SOURCES.md) | Every URL consulted, with retrieval dates. |

## TL;DR for agents

- JJS custom moves are **timelines of ordered blocks** (`Line`), grouped into **skills** (key slots 1–8, Special, Awakening, Melee, Chase).
- Everything exports as one string: **`KLUv/` + base64(zstd(JSON))**. Decode it, edit it, re-encode it — that is the whole interchange format.
- The fastest safe loop: **build → lint (validate) → simulate (preview/test) → export KLUv → paste in-game**. Skill Studio implements this loop in the browser and over HTTP (see `AGENTS.md`).
- Community wisdom: *stun must cover the gap until the next hitbox; "Cancel on end" is almost always on; use `LAST HIT` for hit-confirmation effects; never rename a node's true `K_NAME`.*

# 01 — JJS Skill Building: Overview

*Last reviewed: 2026-12-15. Compiled from community wikis, guides, and tool documentation. Menu labels change with game updates — verify in-game.*

## What is JJS?

**Jujutsu Shenanigans (JJS)** is a Roblox fighting game inspired by *Jujutsu Kaisen*. Beyond its stock roster, JJS ships a **Build Mode** that lets players create entirely custom characters and moves — this creation system is collectively called **the Skill Builder**.

## The three layers

| Layer | What it is |
| --- | --- |
| **Build Mode** | The broader private-server environment: place blocks, fly (noclip), teleport to a selected block (`F`), color-pick, undo per player. Entered with **M** on PC (Build icon on mobile) inside a private server with build permissions. |
| **Skill Builder** | The **timeline editor for one ability**: an ordered list of nodes that fire top-to-bottom when the move is used. |
| **Character Block** | The setup that assembles a full custom fighter: M1s (melee chain), Skills 1–8, Special, Awakening, Chase (dash), plus tooltips, cooldowns and icons. A **Moveset Block** only replaces/extends a single skill. |

A **Workshop** (in-game) exists for browsing community maps/movesets — distinct from pasting an encoded import string.

## The mental model

1. **Timeline (`Line`)** — ordered nodes, executed top-down, buffered from one another by ~0.01 s by default.
2. **Node (block)** — one action: wait, animate, sound, hitbox, velocity, branch, state, visual…
3. **User vs Target** — `-1` in a `Target` field means *the move's user*; otherwise targets are the players being attacked, or (via `LAST HIT`) the most recent opponent struck.
4. **Branches** — named sub-timelines inside the same skill. Used for hit-confirmed follow-ups (`HITBOX` → `BRANCH`), randomized variants (`RANDOM`), and conditional paths (`HITCNCL` flip logic).
5. **Conditions & Properties** — `Req` (when the move may start: health thresholds, in-domain flags, air/ground) and `Prop` (misc toggles) sit beside `Line` in the skill's data.
6. **Variants** — aerial/hold variants of base-game moves, enabled per node with `ENABLE VARIANTS`.

## Slots a Character Block exposes

| Slot | Meaning |
| --- | --- |
| `SKILL` ×8 | Main abilities, key binds 1–8, each with `COOLDOWN`, `NAME`, tooltip (`DATA` extras) |
| `SPECIAL` | The special-key ability |
| `AWAKENING` | Ultimate/awakening timeline (overrides the base character's) |
| `MELEE` | The M1 chain — one timeline per melee hit (`Melee1`, `Melee2`, …) |
| `CHASE` | The forward-dash override (can be any move, not just a dash) |

## Standard build workflow

1. Join a **free private server** with Build Mode enabled → press **M** → enable **Free Build**.
2. Place a **Moveset/Character block** → choose **Custom** to open the Skill Builder timeline.
3. **Core timing first**: startup animation → `WAIT` → `HITBOX` (damage/stun) → recovery. One working move before a full kit.
4. **Polish second**: `SFX`, `VISUAL`, `ANIM`, meshes/textures, particles.
5. **Test in game**, change one thing at a time. If the move fails, strip visuals, confirm the hit, then re-add layers.
6. Share via the **export code** (`KLUv/...`) — see [02 — KLUv Code Format](./02-klvu-code-format.md).

## Hard-won community rules

- **Stun coverage**: stun should always bridge the time from one hitbox to the next (or until the skill ends) or the combo drops.
- **`Cancel on end`** on `STATE` blocks should *almost always* be enabled.
- **Node identifiers are exact**: renaming a node's `K_NAME` (e.g. writing `VELOCITY` instead of `VELO`) silently breaks the whole skill.
- **Complete data**: missing skill fields (`NAME`, tooltip, `DATA`, `COOLDOWN`) break imports even when the JSON parses.
- **A valid container ≠ a valid skill**: a perfectly compressed base64/zstd JSON can still be semantically wrong — validate structure, not just encoding.
- **`LAST HIT`** drives hit-confirmation: glow effects, blood particles, pulls, teleports behind the victim.
- **`PREVIEW` on `ANIM`** carries `[start, end]` animation timestamps — used to line up waits and hitboxes with animation frames.
- **Visual block sizes are multipliers**, not Vector3s (except mesh `SIZE2`, which is a real Vector3).

## Version context

- Skill Builder shipped in **V1.57** (Free Build); Character Blocks are the newer generation.
- Community tooling tracked versions through **V1.84** (Dec 2026): import compatibility of older codes is *not* guaranteed after updates — always re-test pasted codes in-game.
- Build Mode gains features in waves (sound `Speed/Start/End`, per-player Undo, new shapes); browser editors' undo/import compatibility is separate from the game's.

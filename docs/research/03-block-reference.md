# 03 — Skill Builder Block Reference

Field names are the **exact JSON keys** written by the game (`K_NAME` = node kind). Field counts below come from the community block survey (37 node kinds). Never rename an identifier.

## Slot types (`K_NAME` of a skill entry)

| Slot | Fields | Notes |
| --- | --- | --- |
| `SKILL` | `NAME`, `KEY`, `COOLDOWN`, `ADD`, `TOOL TIP`, `DATA` | Main abilities on keys 1–8; `TOOL TIP` is entry-level |
| `SPECIAL` | `NAME`, `COOLDOWN`, `DATA` | Special-key move — `COOLDOWN` required |
| `AWAKENING` | `NAME`, `DURATION`, `DELAY`, `COLOR?`, `DATA` | Ultimate timeline |
| `MELEE` | `NAME`, `DATA` | **No `KEY`** — the game reads exactly **4** entries top-down as M1 1→4 (light, light, light, ragdoll finisher) |
| `CHASE` | `NAME`, `COOLDOWN`, `DATA` | Forward-dash override (Q+W) |

Skill bodies carry `Line`/`Req`/`Prop` plus `Branch: {label: {Line, Req}}`
(**singular** key, object values — see `02-klvu-code-format.md`).

## Timeline blocks

| Block | Fields | Key parameters & semantics |
| --- | --- | --- |
| **WAIT** | 1 | `TIME` — halts the timeline for N seconds. Floor ≈ 0.05 s. Typical M1 gaps: 0.12–0.35 s. |
| **HITBOX** | 23 | `SIZE` ("x, y, z" studs), `POSITION` (relative to HumanoidRootPart), `DAMAGE`, `STUN`, `ATTACK TYPE`, `PREVIEW`, plus health/domain gates, blockability, ragdoll, and **branch-on-hit** fields (`BRANCH`, `BRANCH TARGET`, `BRANCH FINISHER`). Game-only fields seen in exports (kept def-less so nothing is injected): `BLOCKABLE`, `360 BLOCK`, `CANCEL ENEMY`, `CLEAR KNOCKBACK`, `HIT RAGDOLL`, `STUN ANIM`, `IGNORE WAKEUP` (disable for accurate M1s), `DEBREE` (2 = default fidelity), `ROTATION`, `PROJECTILE TAG`. Red bounding box = the hit area (user excluded). |
| **ANIM** | 7 | `ANIM_USE: [set, index]` (character set = ordinal of the animation's origin character, index = row), `PREVIEW: [start, end]` (animation timestamps — the move should line up with these), `LOOPED`, `SPEED`, `FADE IN`. Plays for the duration of the move; ends early if the move ends (no fadeout). |
| **SFX** | 12 | `ID` (Roblox audio asset), `SPEED` (pitch), `VOLUME`, `START`, `END`, `CANCEL`. |
| **VELO** | 8 | `FORCE: "x, y, z"` (negative allowed), `TIME`, `FADE`, `TRACK`, `RAGDOLL`, `LAST HIT`. Knockback ≈ `TIME 0.2`; mobility uses longer times. Base-game dash ≈ `FORCE 0, 0, 50` + `TIME 0.1`. |
| **VISUAL** | 27 | `EFFECT` (47 native effects), `AMOUNT`, `COLOR` / `ALT COLOR` ("255, 0, 0"), `TEXTURE`, `TIME`, `LAST HIT`. **Size is a multiplier, not a Vector3.** Effects spawn at the center of the targeted limb; offset with coordinates (e.g. `-2` Y in front of a fist, `+2` Z in front of HumanoidRootPart). |
| **STATE** | 13 | `STATE` (IFrame, SpeedMultiplier, Stun, NoDash, NoBlock, NoM1…), `VALUE`, `TIME`, `CANCEL ON END` (almost always true), `DISABLE BURST`, plus export-only `STATE TAG`, `BRANCH` + `CHECK` (routing seen in real codes — verify in-game), `LAST HIT`. Essential for move-user self-control. |
| **PARTICLE** | 36 | Roblox `ParticleEmitter` on a limb — the community-preferred VFX layer (pair with 1–2 native `VISUAL`s). `EMIT COUNT` + `DURATION 0` = one burst; `DURATION > 0` = steady stream at `RATE`. `COLOR` is a colorsequence: space-separated `"r,g,b"` triples. Also `TEXTURE`, `POSITION`, `LIMB` (`"Humanoid Root Part"` = whole body), `LAST HIT`, `PROJECTILE TAG`, `BRIGHTNESS`, `LIGHT EMISSION`, `LIFETIME` (`"min, max"`), `SPEED`, `LOCK TO PART`, `RUN ON SERVER`. |
| **BRANCH** | 3 | `BRANCH` (target sub-timeline name — must match **character-for-character**), `RANDOM` (comma-separated list, no spaces: `"A,B,C"`), `LAST HIT`. |
| **HITCNCL** | 4 | `TIME` (check window — match the WAIT above it), `FLIP` (green = pass when hit / halt+endlag when not; red = inverted), `ENDLAG`, `BRANCH` (redirect instead of endlag). The single most important combo-logic node. |
| **LOOP** | 3 | `LOOP BACK` (how many nodes to rewind), `LOOP AMOUNT`, `HOLD` (hold-charged moves while key held). Put a short WAIT at the loop top. |
| **PROJECTILE** | 30 | `PROJECTILE TAG`, `CANCEL PROJECTILE`, `ID CHECK`, spawn position, `SPEED`, `TIME`, `DAMAGE`, `SIZE`, `ATTACK TYPE`. Traveling slashes/beams/orbs; tags link with other blocks. |
| **COUNTER** | 12 | `ATTACK TYPE2` (one of the 5 attack types, comma-list allowed: `"Melee,Domain"`), `TIME` (parry window), `STUN`, `CANCEL ENEMY`, `BRANCH`, `REFLECT`, `CONTINUE`, `BRANCH TARGET`. Native parry that negates incoming hits and can trigger a riposte branch. |
| **TAG** | 8 | `TAG` (variable name), `VALUE`, `TIME` (persistence), `CHECK` (toggle — fires `BRANCH` on match; comparisons like `>=5` supported), `ADD/REMOVE`, `SET` (force value), `BRANCH`, `LAST HIT` (`-1` = self, `1` = last person hit). Shared-variable system: skills mutate the same named value, other skills `CHECK` it to unlock variants — e.g. Sukuna's chant sequence. A passing check replaces the rest of the default line. |
| **TELEPORT** | 6 | `POSITION`, `ROTATION`, `LAST HIT`, `PROJECTILE TAG`, relative-from-branch. `LAST HIT` = appear behind the victim. |
| **GRAB** | 6 | `BODY PART`, `BODY PART2`, `POSITION`, `ROTATION`, `TIME`, `LAST HIT`. |
| **LOOK** | 8 | `TIME`, `SMOOTHNESS`, `HORIZONTAL ONLY`, `LAST HIT`, relative-from-branch. Camera/face control. |
| **SETCD** | 2 | `KEY`, `COOLDOWN` — reset/override a slot's cooldown mid-move (combo-reset tech). |
| **SETMELEE** | 3 | `COMBO`, `OFFSET`, `LAST HIT` — advance/reposition the M1 chain. |
| **SKILL** | 6 | `MOVE` (base-game skill), `SPEED` (0 = pause), `CANCEL LAST`, `ENABLE VARIANTS`, `HOLD FOR` (e.g. Piercing Blood 2 s, Earthquake 0.45 s). Embeds another character's move. |
| **SPECIAL** | 4 | `SPEC`, `SPEED`, `CANCEL LAST`, `ENABLE VARIANTS` — embed a base-game special inside a timeline. |
| **HP / HPGIB / EVGIB / DUR / BAR** | 1–2 | `AMOUNT` (+ `CAN KILL` on HPGIB) — health deltas, gib effects, durability, meter bars. |
| **JUMP / DOMAIN / ULT / HOLD / AIM / AIR** | 1 | Flag nodes, mostly `FLIP` toggles: jump impulse, domain gate, ultimate trigger, hold gate, aim assist, **air requirement** (air-only variants: `FLIP: false` = only while airborne). |

## `Req` — start conditions

- Health gates (cast only above/below N HP), in-domain / not-in-domain, air/ground, variant enables.
- Mirrors the health/domain gates found on HITBOX (`Has Health`, `Is In Domain`).

## `Prop` — properties

Misc per-skill toggles (properties are **global across branches** of the same skill — changing them affects every branch).

## Attack types (HITBOX / PROJECTILE / COUNTER)

The game knows exactly **five** `ATTACK TYPE` values — counters key off them,
and an invalid value silently breaks counter interactions:

`Melee` · `Bullet` · `Explosion` · `Swarm` · `Domain`

There is **no `"Projectile"`** — projectiles use `Bullet`. The validator flags
anything else as `W_BAD_ATTACK_TYPE`.

## Semantics worth memorizing

- **`LAST HIT`** (seconds or flag depending on block): applies the block *relative to the most recent opponent struck* instead of the user — pulls, ragdolls, blood particles, behind-back teleports.
- **`Target: -1`** = the user.
- **Buffer**: nodes run top-down with ~0.01 s between them; explicit `WAIT`s dominate real timing.
- **`PREVIEW` on `ANIM`** = animation length window; use it to time hitboxes to frames.
- **Hit ⇒ branch**: HITBOX's branch fields + HITCNCL enable hit-confirmed finishers; verify branch labels match exactly or the timeline stalls.
- **Stun discipline**: `STUN` must cover the time until your next hitbox (or the skill's end), or the combo drops.

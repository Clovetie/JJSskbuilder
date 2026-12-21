# 14 — Game-extracted schema: cross-checking every block against SkillDefault

**Source:** Arayashiki — `github.com/ryanschwarting/Arayashiki` (cloned 2026-12-15,
local untracked copy `tmp/arayashiki/`). Two files matter:

- `core/gamedata.js` — **extracted from the game binary**: `NODE_DEFAULTS`
  (every builder node kind's fields, in game order, with type, default and
  description), `STATES` (28), `EFFECTS` (47), `ANIM_SETS` (25 characters ×
  anim tables), `ATTACK_TYPES` (5), `PROP_DEFAULTS` (13), `MOVES`, `SPECIALS`.
- `core/schema.js` — `REQ_KINDS` (9 gates with labels), `SKILL_FIELDS` (entry
  schema: KEY slots, 9 passives, 15 separators), `TYPE_OF_CODE`,
  `EASING_STYLES`/`EASING_DIRECTIONS`, `PROP_FLAGS` hints, `animOf`, and the
  `LAST_HIT_NOTE`.

This is the **third independent source family** after the fandom wiki (docs 03,
08) and the builder sites (docs 10–13): where they disagree, the game's own
`SkillDefault` wins. Tools: `tmp/araya_diff.ts` (block catalog vs game kinds),
`tmp/census_fields.ts` (field census over 4 decoded community kits + game),
`tmp/dump_defaults.ts` (raw per-kind tables).

## What already matched (independent validation)

| Check | Result |
|---|---|
| VISUAL effects | **47 = 47 exact** — our pinned catalog is byte-for-byte the game list |
| ATTACK_TYPES | 5 = 5 exact |
| PROP_DEFAULTS | 13 = docs 11 prop-key list |
| Corpus fields ⊆ game fields | true for every node kind in all 4 kits (Overdrive, Dio, Meguna, Yuji) |
| STATE enum in `blocks.ts` | all 28 game states already present |

## Parity pass on `lib/blocks.ts` (shipped with this doc)

Corpus + game agreed on every disputed field; the roster told us what was safe
to remove (0 uses). All edits are UI/catalog only — `lib/klvu.ts` never reads
`blocks.ts`, so encode/round-trip is untouched; def-less fields are not
injected by the Studio's `defaultBlock`.

| Kind | Removed (bogus) | Added (game fields) |
|---|---|---|
| ANIM | `TARGET` (string) | `LAST HIT` (num, game default −1) — roster: **147** real nodes carry it, 47 legacy `TARGET` nodes keep working via passthrough |
| HITBOX | `LAST HIT` (0 uses anywhere; `LAST HIT` exists only on 12 other kinds) | `CAN KILL`, `SINGLE TARGET` (roster already used both, 87 nodes each — copied in by presets) |
| LOOK | `TARGET` (1 legacy use) | — (all 8 game fields were already there) |
| JUMP | `FORCE` impulse (0 uses; **roster has FLIP ×7**) | `FLIP` — game JUMP is a Req-family gate (`FLIP` only); upward motion belongs in VELO |
| VISUAL | `CANCEL` (not a game VISUAL field — the mechanic is PARTICLE `CANCEL` + `CANCEL TAG`) | 12: `ALT POSITION`, `ROTATION`, `ALT ROTATION`, `SIZE 2`, `ALT SIZE 2`, `RUN ON SERVER`, `CLIENT SIDED`, `CANCEL ON INTERRUPT`, `RELATIVE FROM BRANCH`, `CAN COLLIDE`, `EASING STYLE`, `EASING DIRECTION` → **27 = game**; `TEXTURE` str → **num** (roster writes numbers) |
| SFX | — | `CLIENT SIDED`, `LAST HIT` → **12 = game** (matches the docs-03 count) |
| VELO | — | `RELATIVE FROM BRANCH` → **8 = game**; `RAGDOLL` bool → **num** (roster: `0.4 0.75 1.2 1.3 1.5`) |
| TELEPORT | — | `RELATIVE FROM BRANCH`, `IGNORE WALLS` (game default true) → **6 = game** |
| BAR | — | `FLIP` (bar-amount gate; `AMOUNT` default stays our 0, game default is 5 — noted, not changed) |
| DUR | — | `DURABILITY` (num, game default 1; def-less so new DUR nodes stay bare, as real exports emit them) |
| PARTICLE | — | **23** (→ 38 = game): `PART SIZE`, `SIZE`, `TRANSPARENCY`, `SQUASH`, `ROTATION`, `ROT SPEED`, `ACCELERATION`, `DRAG`, `LIGHT INFLUENCE`, `ZOFFSET`, `SPREAD ANGLE`, `ORIENTATION TYPE`, `EMISSION DIRECTION`, flipbook trio, `SHAPE`/`SHAPE INOUT`/`SHAPE PARTIAL`, `CLIENT SIDED`, `CANCEL TAG`, `CANCEL`, `CANCEL ON INTERRUPT`; `TEXTURE` str → num |
| PROJECTILE | — | **15** (→ 30 = game): `ID CHECK`, `SPAWN AT PROJECTILE TAG`, `ROTATION`, `STUN ANIM`, `IGNORE WAKEUP`, `DEBREE`, `BLOCKABLE`, `360 BLOCK`, `CANCEL ENEMY`, `CLEAR KNOCKBACK`, `CAN KILL`, `HIT RAGDOLL`, `HIT USER`, `REFLECT COUNT`, `CACHE` |
| **AIM / HOLD / ULT** (new kinds) | — | Req-family gates, `FLIP` only. Labels from game `REQ_KINDS`: AIM = "Has a target", HOLD = "Holding the key", ULT = "Awakened" — the last one is why Overdrive's awakening skills carry `Req: [{K_NAME:"ULT"}]` |

`lib/gamedata.ts` gained `EASING_STYLES` (11: Linear…Elastic) and
`EASING_DIRECTIONS` (`In`, `Out`, `InOut`) — the VISUAL enum sources.

**Bar:** `tsc --noEmit` ✓, tests **59/59** ✓, `next build` ✓; corpus validator
re-run unchanged (dio 21/79, meguna ok, overdrive 9/116, yuji 5/28 — same as
docs 13, no new `W_UNKNOWN_BLOCK`).

## Game REQ_KINDS (the 9 gates)

| id | label | condition field |
|---|---|---|
| AIR | In the air | `FLIP` |
| JUMP | Jumping | `FLIP` |
| HOLD | Holding the key | `FLIP` |
| ULT | Awakened | `FLIP` |
| AIM | Has a target | `FLIP` |
| DOMAIN | In a domain | `FLIP` |
| BAR | Awakening bar above | `AMOUNT` (def 99.99) |
| HP | Health above | `AMOUNT` (def 10) |
| DUR | Durability (uses before it's lost) | `DURABILITY` (def 1) |

`TYPE_OF_CODE`: `1` bool, `2` num, `3` str, `4/7` pair, `5` vec3, `6` color,
`8–11` str.

## Field semantics worth keeping

- **`LAST HIT`** is a **number** on ANIM/VISUAL/SFX/VELO/TELEPORT/LOOK
  (game default **−1**), described as "activates this NODE on a target hit".
  The `LAST_HIT_NOTE` adds: *"A hit only counts if its STUN wasn't 0
  (−1 marks without stunning)"* — i.e. HITBOX `STUN 0` = hit doesn't register
  at all (explains docs-13's `W_HITBOX_NO_STUN` nuance; `STUN −1` = a hit that
  doesn't stun).
- **VISUAL `SIZE 2`/`ALT SIZE 2` are vec3** with default `-1,-1,-1` (uniform
  sizing), *not* the number multipliers `SIZE`/`ALT SIZE` are.
- **`CANCEL` on PARTICLE** cancels emitters sharing its `CANCEL TAG` — this is
  the "cancel visuals" mechanic; VISUAL never had the field.
- **Entry schema (`SKILL_FIELDS`)**: `KEY` 1–4, 9 passives, 15 separators
  (separators carry `ADD` off), `AWAKENING COLOR` = two `r,g,b` gradient stops
  (our codec keeps them through `extra` — round-trips ✓).

## STATES: 28 in game, 6 in `gamedata.ts` — deliberate

Game `STATES` (28) vs our `gamedata.ts STATES` (6 community-verified:
IFrame, SpeedMultiplier, Stun, NoDash, NoBlock, NoM1). **`blocks.ts`'s STATE
enum already lists all 28** (including Cancel, NoSprint, NoJump, DirectionLock,
JumpMultiplier, LastHit, InSkill, Ragdoll, Character…), so the editor and
validator see everything; community kits use 22 of the 28. Per standing rule,
`gamedata.ts STATES` stays at 6 (visual.test pins the effect/state catalogs —
documented here instead of expanding).

## ANIM_SETS: 25 named characters, 1-based lookup

`animOf([set, index])` → `ANIM_SETS[set-1].anims[index-1]` = `{character,
path, id}`. Sets 1/2/3/8 = Gojo/Itadori/Hakari/Todo (our `ANIMS` table). All
of our catalogued pairs resolve with notes matching the game table **except**:

- `[1, 0]` — index 0 is out of the game's 1-based table (we label it "Generic
  windup"; the game presumably treats it as no-anim).
- `[1, 1]` — our note says "Generic hit follow-through"; the game table says
  **Gojo.HollowPurple** (132748613906344). Game default `ANIM_USE` is `[1,1]`.
  Needs in-game verification before either side changes.

## Known accepted deltas (not changed)

- `HITBOXGATE` stays: an alias we keep for planning; `validate.ts`
  whitelists it explicitly (in-game the health/domain gates live inside
  HITBOX fields).
- `BAR AMOUNT` default 0 (ours) vs 5 (game) — community bar kits always write
  explicit amounts; changing the editor default would alter new-node bytes
  for no functional gain.
- Our `ANIM ANIM_USE` editor default `[1,5]` vs game `[1,1]` — deliberate
  (1,5 = a usable combo anim; 1,1 = HollowPurple).
- Legacy roster nodes with `ANIM TARGET` / `LOOK TARGET` / `VISUAL CANCEL` are
  untouched data — decode/encode passes them through; the editor simply no
  longer offers those keys on new nodes.

# 10 — Build Mode section complete: logic blocks, Character Block schema, Workshop

Sources (both **fully fetched** 2026-12-15): `Build Mode` (chunks 0–4/5) and
`Build Mode/Workshop` (complete) on jujutsu-shenanigans.fandom.com. Together
with `Build Mode/Skill_Builder` (docs 08/09) this closes the wiki's whole
Build Mode section. This file is the *host-system* layer: the blocks around
the skill builder, the exact schema our characters export into, and where
codes get consumed.

## Character Block "Configure" = our document schema (verified)

The wiki's Character Block menu describes precisely what our
`ParsedSkill[]` exports — the five attributes are our five slots:

| Configure menu | Our field | Notes from the wiki |
| --- | --- | --- |
| **Skill** ×N: cooldown, tooltip, move slot | `slot:"SKILL"`, `cooldown`, `extra["TOOL TIP"]`, `key` | keys **1–8**; enabling **"Add"** overrides the chosen slot and *randomizes* which keys moves bind to → our `entry.ADD` |
| **Special**: cooldown | `slot:"SPECIAL"`, `cooldown` | |
| **Awakening**: duration + outfit delay | `slot:"AWAKENING"`, `duration`, `delay` | `delay` = how long until the Awakening Outfit gamepass outfit applies |
| **Melee** | `slot:"MELEE"` (M1–M4 chain) | |
| **Chase (front dash)**: cooldown | `slot:"CHASE"`, `cooldown` | our preset chase ships `COOLDOWN 6` = the base dash's 6 s |
| Names on all attributes | `name` | **visible only on skills and awakenings** in-game |
| Clipboard icons (bottom of Configure) | the `KLUv/...` code | import/export a whole character between players |
| "Show In List" | — | makes the character selectable in the in-game list (blue name) |

Other host blocks that host Skill Builder content: **Moveset Block**
(one move; slot 1–8, `Add` = fill the smallest empty slot, `Display Name`
overrides the move's name; typing a move's name grants moves missing from
the list), **Special Block** (cooldown only), **Awakening Block**
(name + duration only).

## Connect node (confirms docs 08's CONNECT entry)

A **Connect node** on a skill timeline broadcasts by signal ID: any
Build-Mode **Connect block** with the same signal turns on when the node is
reached during that ability. **Range** = how close the ability's user must
be; the signal's duration is set on the node itself. (Ground truth for the
cataloged `SIGNAL` / `TIME` / `RANGE` fields — still Build-Mode-only wiring,
never part of a character export.)

## Logic-block inventory (why8 catalog blocks stay unauthored)

- **Input (4)**: Touch, Prompt, Voice Relay, Connect.
- **Output (6)**: Sound, Vehicle, Team, Mover, Dummy, NPC (4 NPC
  playstyles: Aggressive / Passive / Masher / Bandit).
- **Interaction**: Damage (per-second, negative = heal, `Max HP` cap),
  Boost, Moveset, Erase, Teleport, Scale, Item, Fun, Camera, Speed,
  Special, Awakening, Accessory, Character.
- **Logic gates (5)**: AND (threshold), Light (doubles as input; `Flip` =
  switch), NOT, Timer (delay), XOR (threshold). Circuits: timed signal,
  logic loop, auto-repeater, repeater chain, logic cooldown, randomizer —
  all Build-Mode structure play, out of scope for `characters/*.json`
  (matches docs 08's "reason not authored").

## Notable issues (wiki's own)

- **Two Character Blocks selected + Configure merges them and can delete
  moves** — keep Character Blocks far apart.
- Moveset/Teleport Blocks have an interaction delay after save-load;
  fix custom-moveset teleports with a **Timer Block**.
- `Ctrl+Z` undoes server-wide, not just your action.
- Team colors must be BrickColor-adjacent; teams can't share colors.
- Building saves: 3 slots (6 with gamepass), ~4.3 MB each, 30 days of
  `Load Version` history; autosave only writes on leave.

## Workshop = where our codes get consumed

The **Workshop** (V1.72, PS menu) publishes/loads community maps and
movesets — the distribution path for anything this repo exports:

- **Movesets tab → "Custom Upload"** = paste the import code from a
  Character Block (our `KLUv/...`), then pick the base character; **Load**
  respawns you with it. Creator Clash loads movesets from here.
- Publishing a moveset requires **>50 kills**; every player gets **2 free
  upload slots** (more at $500 or 50 R$ each; deleting doesn't refund).
- Search supports `@creator`; favorites cap at 90; cards carry
  favorite/report/donate (creator gets 60%)/load.
- Workshop succeeded the old Presets menu (creator-coded → public).

**Take-away for this repo:** `characters/<slug>.json` → build →
`KLUv/...` → player pastes into Workshop *Custom Upload* or a Character
Block's clipboard import; nothing else (metadata, props) travels — so the
code itself must stay self-contained (hide-prop pairs, keys, cooldowns all
live inside it — verified in the vessel round-trip, docs 09).

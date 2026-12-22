# 15 — The Arayashiki handbook: runtime semantics & the pattern compendium

**Source:** the same repo as docs 14 (`github.com/ryanschwarting/Arayashiki`,
local `tmp/arayashiki/`), this time its prose:

- `docs/jjs-skill-builder.md` (1,524 lines) — the **working handbook**: code
  format, skill/node structure, execution model, every node's fields, the
  pattern catalogue, and its confidence tier for each claim (*confirmed* =
  real exports or checked in-game; *game code* = read from JJS's modules in
  Roblox Studio, Sept 2026; *inferred*; *guides*).
- `docs/jjs-library/` — **40 real moves** node-by-node with exact codes
  (M1 strings, dashes, grabs, barrages, projectiles, passives…).
- `docs/jjs-game/` — `animations.json` (885 game animations) and
  `sounds.json` (1,760 sounds, with the volumes JJS plays them at).

Provenance (their §12): `SkillDefault` (node/field table = our
`NODE_DEFAULTS`), `ListData` (AnimList/Moves/States), `BuilderFX` (every
VISUAL) and `HandicapController` (client SFX/PARTICLE/LOOK) were read from
the JJS place via Studio's MCP — 622 scripts. Facts below are distilled into
our `lib/blocks.ts` doc strings (22 updated this cycle) and two validator
fixes; nothing was copied wholesale.

## Semantics corrections shipped (blocks docs + validate)

| Area | Correction |
|---|---|
| **`LAST HIT` (all kinds)** | It is a **time window in seconds**, not an on/off: **`-1` and `0` both mean the user** (a zero-second window fits nobody); a **positive** value (0.1–3.6 seen) means "whoever I last hit, within that many seconds". The hit must have had **`STUN ≠ 0`** — hence detectors use `STUN -1` ("no stun but still marked") or `0.0001`. Docs previously said "0 = off" — fixed everywhere. |
| **`ANIM_USE` name form** | The game accepts a **name string** (`"Killbind"`) as well as `[set, index]`. The corpus proves it: **7 name-form nodes** (`Menacing`, `Bizarre`, `Speedster`, `Garbage`, `Spin2`, `Strongest of History`, `Cursed Instincts`). Our validator was erroring `E_ANIM_NO_USE` on them — **fixed**: names accepted (unverifiable here), pair checks unchanged. Errors: Overdrive 9→2, Dio 21→16. Also: `PREVIEW [0,0]` + SPEED 1 = cancel animation; negative SPEED plays backwards. |
| **`BRANCH`** | A **gated jump**: if the branch exists and its `Req` holds, control goes there **and never returns**; otherwise the line **continues** — so `BRANCH Base · BRANCH Downslam · BRANCH Uppercut` picks the first condition that holds. A **missing branch is a no-op**, which makes `BRANCH ">Label"` a **comment**. Labels are case-sensitive. |
| **`STATE`** | `CHECK` + `BRANCH` = "if in that state, jump" (custom-block pattern). A state with a `STATE TAG` is removed by `STATE Cancel` with the same tag. `CANCEL ON END`: builder tooltip says "cancelled when the **skill ends**" (guides read it as TIME-based — doc now states both, trusts the tooltip). States can't be interrupted: set short `TIME`s and top them up. |
| **`SFX`** | `VOLUME` default **0.5** (most sounds need 2–3); `END` 500 = to end; `CANCEL` = same `ID` only; `FADE OUT` is measured against the **whole file**, so a sound cut by `END` never fades. |
| **`VELO`** | **Sets** velocity (horizontal always; vertical unless y is exactly 0) — `"0, 0.001, 0"` pins; a **newer VELO replaces** one in progress; velocity persists after the push ends. Axes: **x left, y up, z forward**. |
| **`HITBOX` defaults** | Game defaults: SIZE `6,6,6`, POSITION `0,0,4`, DAMAGE 1, STUN 1, and BLOCKABLE / CANCEL ENEMY / CAN KILL / IGNORE WAKEUP / **SINGLE TARGET** on. `CAN KILL` off = can't drop below 1 HP (finisher variants); `STUN -1` = mark-as-hit without stunning. |
| **`TAG`** | Known bug: a plain `SET` sometimes doesn't take — the sure way is **clear-then-set** (`SET TIME 0`, then `SET`). `TIME` default 1 s; `1e38` = forever; an expired tag matches no check. |
| **`GRAB`** | The held can't be hurt for `TIME`; `TIME 0.01` = reposition only. |
| **`PROJECTILE`** | `SPEED 0` = fixed anchor; `ROTATION` x positive pitches **up** (opposite of VISUAL); `BRANCH COLLIDED` is the only ground/wall detector and **replaces your line**; `FILTER INTERVAL` = i-frames between hits. |
| **`SKILL`** | `MOVE "Cancel"` == `CANCEL LAST`; `START` begins partway into the move. |

## New validator: `W_UNKNOWN_FIELD`

`BLOCK_MAP` now mirrors the game's field table (docs 14), so validate can
flag any node field outside it — the game ignores unknown fields (their
claim, checked against their whole export set). Findings:

- **Corpus (4 kits):** exactly one offender — **`PARTICLE "RUN IN SERVER"`
  ×99 (Dio), ×278 (Overdrive), ×4 (yuji)**. The game table only has `RUN ON
  SERVER`, and no kit ever writes that. **Open question:** dead typo (nobody
  noticed — particles render client-side anyway) or a legacy key the runtime
  still accepts? Needs an in-game A/B. Until then: warned, not offered in
  the editor.
- **Roster:** legacy `ANIM TARGET` ×32 (docs 14 removed it) — warned,
  passthrough intact, zero errors.
- **Errors now:** Dio 16, Meguna 0 (`ok=true`), Overdrive 2 (`E_EMPTY_BRANCH`
  ×2), yuji 5 — all pre-existing categories.
- **Sound IDs:** 12 of our 14 `SOUND_IDS` exist in the game's `sounds.json`;
  `91186117342` and `138158731526545` are external community sounds (any
  Roblox audio plays — verify live).

## The pattern compendium (handbook §6 + jjs-library)

Confirmed on real exports unless noted. Our docs already had variants,
passive loops and use-twice; these add the rest:

- **Blocked recoil** (every M1 in both later characters): after the real
  hitbox (`BRANCH OnHit`, `BRANCH TARGET OnHitTarget`), a second **0-damage
  unblockable** hitbox in the same place with `BRANCH "Blocked"` — the real
  hit moves the line on first, so `Blocked` only runs when it was blocked.
- **Detector ladder** (fishing rod, in-game): ten 0-damage unblockable
  `STUN -1` boxes, 6…60 studs, shortest first — whichever hits drops the
  rest of the line, so *which* hitbox hit* is the distance.
- **Probe ladder for walls:** ten 0.02 s projectiles with `BRANCH COLLIDED
  "WallN"` — the collided branch replaces the line, so each `WallN` *is* the
  rest of the move. First wall wins, no tags needed.
- **Short states, topped up:** states can't be interrupted — set 0.15–0.45 s
  at a time; every branch the line can jump to sets its own.
- **Use twice / modes / changes-after-use:** `Prop VAR "<tag>"` (confirmed:
  while the tag is active the skill is **usable on cooldown** and, per
  guides, through stun) + a leading `TAG <tag> == 1 CHECK → variant`.
- **Hold-for-time:** counter tag + `HOLD` loop of `WAIT 0.01 · add 1 · CHECK
  == N → held`; letting go early falls through.
- **Comments:** `BRANCH ">Label"` (missing branch = no-op).
- **Stacks:** hit adds 1 to a tag for 8 s; `== 2` checks an enhanced
  version that clears the tag; a passive loop shows the aura.
- **Projectile anchors:** `SPEED 0` + tag + many tagged VISUALs = an effect
  built around a fixed point.
- **Auto-sheathing:** one tag (`UseKatana = "True"`, 4 s timeout) across a
  passive with wear/cancel Mesh visuals per state.
- **Percentage damage** (built, untested): `BRANCH TARGET`/`LAST HIT`
  branches run **as the target**, so `HPGIB` there changes *their* health;
  a **binary ladder** of `HP` (Has Health) conditions resolves health in
  7 hops per 100 steps.
- **Progress bar:** one tag + `VISUAL Billboard TIME 1e38` shown once per
  step, removed by `Cancel` effects naming `VISUAL TAG`s; safety rails =
  `TAG "<0"` / `">top"` checks; **clear-then-set** everywhere (the SET bug).
- **Accurate M1/dash recipes** with the usual numbers: `WAIT 0.2` → two
  hitboxes `7,7,6` at `0,0.7,4` (3 dmg, 0.75 stun) → `WAIT 0.16`; dash =
  `VELO 0,0,80` 0.5 s + detector (`STUN -1`) + `HitCheck` → real 4-dmg hit;
  finishers `0,0,40` knockback / uppercut `0,36,3` / downslam `0,-50,3`.
- **Hit-confirm** (`HITCNCL`): looks *backward* — hits/stun dealt in the
  last `TIME` s; green `FLIP` = pass on hit (jump `BRANCH`), else `ENDLAG`
  halt. Wiki: it can register hits from **outside** the move — pad with a
  `WAIT` = startup, the same value in `TIME`, then another `WAIT` after
  (ashborn pads with same-duration `VISUAL`/`TAG` nodes instead).
- **Mode cycle with a cap reset** (Chloē's special, shipped): the ladder
  checks run **before** the mutation — `gte3 → Reset` (clear-then-set back
  to 0 + base burst), and the fallthrough `ADD +1` picks its landing burst
  from the *pre-add* state. Order matters: an add-then-check reads its own
  result and would skip the cap (and every `>=3` gate with it). `ADD` is
  the shipped stack primitive (ashborn Flames, kairo Focus); a clear-then-
  `SET` ladder was the in-game suspect it replaced. Cycle
  unset→1→2→3→0→… with every variant still reachable.
- **Both-players cutscene** (ult opener, shipped on Ánthema): insert the
  block **before the mode gates** so every variant inherits it — `Screen
  Color` wash (ten-shadows Lurking Shadow curve), two black `Billboard`
  letterbox bars (`ALT POSITION y = -2y` cancels the sign slip, `z = -1`
  front layer), `GLOBAL` whoosh, opening `LOOK`, `WAIT` beat. `RUN ON
  SERVER: true` on every VISUAL = the opponent's client renders it too.

## Numbers worth keeping

Gravity **196.2** studs/s²; R6 ≈ 5 studs, HRP middle **3 studs** up
(hitbox/effect centre); a standing body box **4×5×1**; wakeup melee
protection **0.75 s** unless `IGNORE WAKEUP`; ragdoll friction 0.45 /
bounce 30%; regular ragdoll timer starts on surface contact, `TRUE
RAGDOLL` from the hit; `CLEAR KNOCKBACK` zeroes momentum and ends ragdoll;
`FOV` tweens to `69 + AMOUNT` and **stays** (pair with `AMOUNT 0` to
restore); Billboard `y` needs `ALT POSITION y = -2×y` (a JJS sign slip) and
its `z` is a draw layer (negative = in front); BuilderFX clamps sizes 40 /
times 10 / counts 20 under the `CC1` attribute; `EASING` lists are the 11
styles × 3 directions (now in `gamedata.ts`).

## Entry & property addenda

`KEY 99` = passives (always-on) and separators (`ADD false`, no `DATA`) —
see docs 14. `Prop VAR` semantics above. Passives carry **both `NOSTUN` and
`NOCANCEL`** (they run forever — must not stun you or be cut off) plus `AWK`
+ `AWK2`. `DMG`/`KNOCK` (numbers, default 1), `INV`, `USEONDEATH` appear in
no export yet — documented, untested.

## Open questions (carried)

1. **`RUN IN SERVER`** — typo or legacy key? (in-game A/B needed)
2. Theirs: does a branch **return** when it ends (everything fits "no")?
   Is `HP AMOUNT` health or a percentage? How do name-form `ANIM_USE`s
   resolve?
3. Ours (docs 14): `ANIMS [1,0]` (out of table) and `[1,1]` (our note vs
   Gojo.HollowPurple) — in-game verification.
4. Does the game ignore unknown node fields entirely (their claim) —
   would make `RUN IN SERVER` inert.
5. ashborn Cinder Slam: the hitbox's `BRANCH "Down Hit"` should move the
   line on a real hit (§6), yet `HITCNCL → "Cinder Confirm"` sits *after*
   it — reachable only if that jump doesn't fire or branches return (and a
   return would blow the 0.25 s window). Which is it in-game?

## Chloē archetype ports (roster → Chloē)

Skill `key`s cap at 4 across the roster (census: 1×26, 2×12, 3×12, 4×8;
nothing ships a key5+), and Chloē's four keys are already double-bound
(base + Bloom≥4 finisher). So foreign skills **merge into existing
entries** instead of taking new keys. Sources are `characters/*.json`
kits only — never `lib/presets.ts` (the site starters = "inbreeding").
The user's framing: other characters' skills smushed in for polish.

1. **frostbound Counter Frost → Kórmion Rake's startup** (`parryWindow`):
   `STATE IFrame 0.55` + `COUNTER {ATTACK TYPE2: Melee, TIME 0.55, STUN: 1.2,
   CANCEL ENEMY: true, BRANCH: "Rake Riposte"}` + `WAIT 0.1`, prepended to
   every mode's ground line (after the CD/fin gates — finisher casts skip
   it, as intended). The riposte branch carries the kit's mode ladder
   (Lyssa wind lash / Toxos `spikeStab` wedges / Dendron Swarm+Cylinder)
   plus a Bloom petal, so the counter feeds the same economy as every hit.
   frostbound's own counter used matched IFrame/TIME (0.85/0.85); the port
   keeps the 1:1 window at Rake's faster tempo.
2. **ten-shadows Toad → Dendra Fall's apex** (`snareSetup`): a 0-dmg,
   stun-0.5 contact `HITBOX` spliced in at line index 6 (between the
   vine-trail visuals and the slam hit) with `BRANCH: "Vine Snare"`. The
   branch is Toad's exact recipe — thorn SFX → `VELO 0,0,-14` yank →
   `GRAB RightHand→Head TIME 0.5 LAST HIT 1` → `WAIT 0.5` →
   `STATE Stun 0.6` → `SETMELEE COMBO 1 OFFSET 0` (chain reset) — then the
   mode ladder pays out (Lyssa root-cage Cylinder / Toxos spikeStab /
   Dendron Swarm + Wind Expand) with a Bloom petal.
   On a missed box the line falls through to the normal slam (branch only
   fires on a real hit), and the Toxos/Dendron mode branches never run the
   L line, so the grab is exclusive to base Lyssa — same double-bind shape
   as the rest of the kit.

Sim/validator support for the ported nodes already existed (`COUNTER`,
`GRAB`, `SETMELEE` cases in `simulate.ts`; the COUNTER branch-target check
in `validate.ts`), so the ports needed no tool changes — only the kit and
the archetype regression test (parry window, riposte ladder, snare chain,
both by name).

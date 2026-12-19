#08 — Complete Skill Builder block inventory

Cross-checked three ways on 2026-12-15: **(a)** the wiki's own block table
(`jujutsu-shenanigans.fandom.com/wiki/Build_Mode/Skill_Builder`, main source),
**(b)** `lib/blocks.ts` (field-exact catalog served by `GET /api/blocks`),
**(c)** K_NAME enumeration over the eleven real framework exports in
`tmp/fw/`. Where they disagree, the export wins for field names, the wiki
wins for semantics. `docs/research/03-block-reference.md` keeps the field
gory details; this file is the map.

## Every block kind, and where it stands

| Block | Kind | In roster? | Ground truth | Notes |
| --- | --- | --- | --- | --- |
| WAIT | timing | ✅ 292 | wiki + exports + survey | floor ≈0.05 s |
| HITBOX | combat | ✅142 | wiki + exports (23 fields) | branch-on-hit: `BRANCH` / `BRANCH TARGET` / `BRANCH FINISHER`; `PROJECTILE TAG` rides a projectile; `LINK USER`/`HIT USER` new to catalog |
| PROJECTILE | combat | ✅18 | wiki (30 fields) + exports | **tag system**: any VISUAL/SOUND/HITBOX/PARTICLE with the same `PROJECTILE TAG` (and placed *after* the projectile) follows it; `AIM LAST HIT` homing, `CONTINUE` pierce, `BRANCH COLLIDED` on walls, `FILTER INTERVAL` re-hit delay |
| COUNTER | combat | ✅2 (Manji Kick, Rime Riposte) | wiki (12 fields) | `REMOVE ON HIT`, `REFLECT` (projectiles bounce back), `CONTINUE` = counter but still take damage |
| HITCNCL | logic | ✅1 (Cinder Slam) | exports | hit-confirm window; `FLIP` green=pass-on-hit |
| TAG | logic | ✅118 | wiki + exports (8 boxes) | CHECK outranks Add/Set; a passing check **replaces the rest of the line**; `LAST HIT:-1` self |
| BRANCH | logic | ✅21 | wiki + exports | `RANDOM "A,B,C"` = random route |
| LOOP | logic | ❌ → ✅ now | exports (fire/parry/wind: AMOUNT 5–50) | rewinds `LOOP BACK` nodes × `LOOP AMOUNT`; short WAIT at loop top; `HOLD` = charge-while-held |
| SETCD | utility | ❌ → ✅ now | usetwice export | `KEY:-1` = the casting skill itself; combo-reset tech |
| SETMELEE | utility | ❌ → ✅ now | survey | jump the M1 chain (`COMBO`/`OFFSET`) — e.g. confirm the rest of the set after a pull |
| STATE | state | ✅355 | wiki: **28 options** | full list now in the catalog: Cancel/Stun/IFrame/NoM1/NoSprint/NoJump/NoDash/NoBlock/NoParkour/NoMass/NoDeath/DisableChase/Block/DirectionLock/**SpeedMultiplier**/JumpMultiplier/DamageMultiplier/HealthMultiplier/KnockbackMultiplier/Scale/CameraMaxZoomDistance/Wakeup/Projection/Bleed/LastHit + checks InSkill/Ragdoll/**Character** (VALUE = a name) |
| VELO | movement | ✅118 | wiki (8 fields) | `TRUE RAGDOLL` = no ragdoll cancel, doesn't pause mid-air; `RAGDOLL:-1` cancels; `TRACK` follows facing |
| TELEPORT | movement | ✅11 | wiki (6 fields) | `LAST HIT` = appear behind victim; `PROJECTILE TAG` = teleport to the projectile |
| GRAB | combat | ❌ → ✅ now | wiki + blocks.ts | stick a target limb to yours for TIME — tongue grabs, slams |
| LOOK | feedback | ❌ → ✅ now | survey + blocks.ts | camera/face toward `LAST HIT` — aim-holds (serpent flight) |
| JUMP | movement | ✅ (M4 route gate) | export + wiki | branch-entry Req: `FLIP:false` = holding jump → the Uppercut route gate |
| AIR | state | ✅ (M4 route gate) | export + wiki variants | branch-entry Req: `FLIP:false` = airborne → the Downslam route gate |
| SKILL | embed | ✅ (Down Hit debris) | wiki + exports | embed a base-game move (`MOVE`, `SPEED`, `START`, `HOLD FOR` = hold-variant trigger: Max Elephant/Earthquake/Piercing Blood; `MOVE:"Cancel"` halts prior nodes). Every Down Hit runs the real M4 Pebble Throw trick |
| SPECIAL | embed | ❌ (cataloged) | wiki | embed a base-game special |
| CONNECT | logic | ❌ (cataloged) | wiki | Build-Mode Connect Blocks signal wiring (`SIGNAL`/`TIME`/`RANGE`) — never in character exports |
| PARTICLE | feedback | ✅47 | survey + exports (36 fields, 225 uses in frameworks) | community-preferred VFX layer; `PROJECTILE TAG` rider; `EMIT COUNT`+`DURATION 0` = burst |
| VISUAL | feedback | ✅276 | wiki (27 fields) + exports | **field is `BODY PART` (`HumanoidRootPart`), never `LIMB`** — zero LIMB keys in 83 export VISUALs; roster migrated. 47 native effects (incl. **Billboard**, **Cancel**, Field Of View — they are *effects*, not blocks); `VISUAL TAG` + `CANCEL` clears tagged effects; `EASING STYLE/DIRECTION`; `TEXTURE` only on Overlay/Billboard/Mesh |
| SFX | feedback | ✅214 | wiki (12 fields) | `GLOBAL`, `PROJECTILE TAG` rider, fades |
| HP | utility | ❌ (cataloged) | export `{AMOUNT, FLIP}` | HP delta / health gate |
| HPGIB | utility | ✅3 | survey + exports | heal with kill-flag — awakening heals (Vessel45, Insanity15) |
| ULTGIB | utility | ❌ (cataloged) | real exports | ultimate-gauge delta (`-15` spend, `-1000` lock) |
| EVGIB | utility | ❌ (cataloged) | **m1 export** `{AMOUNT:10}` | evasion charges — the wake-up minigame we trimmed from the M1 import |
| DUR | utility | ❌ (cataloged) | **bar export** (bare node) | durability flag |
| BAR | utility | ❌ (cataloged) | survey | meter-bar delta |
| DOMAIN | state | ❌ (cataloged) | survey | domain gate/trigger flag (`FLIP`) |
| HITBOXGATE | planning | ❌ never author | blocks.ts | alias only — real gates live inside HITBOX (`Has Health`, `Is In Domain`) |

**Coverage after this pass:** roster now authors **20 of the 28 catalog
blocks** (was15); the rest are cataloged with their ground truth and a reason
they're not authored (ambiguous flag semantics, Build-Mode-only wiring, or no
wiki-backed move that needs them).

## Projectile mastery (the tag system)

```
PROJECTILE {PROJECTILE TAG: "nue", SPEED, TIME, DAMAGE, SIZE, ATTACK TYPE}
   ↓ same tag, placed AFTER the projectile node
PARTICLE  {PROJECTILE TAG: "nue", …}   ← sparks ride the projectile
VISUAL    {PROJECTILE TAG: "nue", …}   ← glow rides the projectile
SFX       {PROJECTILE TAG: "nue", …}   ← sound follows the shot
HITBOX    {PROJECTILE TAG: "nue", …}   ← hitbox anchored to the shot
```
Roster deployments this pass: ashborn's Ember Lance fire trail, Ten Shadows'
Nue lightning sparks and Great Serpent poison trail — all now ride their
projectiles instead of spawning on the user.

## The fourth M1's routing (Uppercut / Downslam / neutral)

Wiki (**Controls & Mechanics**, main source): the finisher's variation depends on the user's
**vertical movement** —

| Route | Trigger | Behavior |
| --- | --- | --- |
| **Neutral M4** | no vertical velocity | knock the enemy backwards; shortest ragdoll |
| **Uppercut** | moving upwards (jumping / holding jump) | uptilt, knocks enemy airborne; longest ragdoll |
| **Downslam** | moving downwards (falling after a jump) | grounds the enemy — **unblockable**, bypasses ragdoll |

The builder side of that contract, verified from the real M4 export:

```jsonc
Line: [ {BRANCH "DownSlam"}, {BRANCH "Uppercut"}, {BRANCH "M4"} ]   // route table
Branch "DownSlam": { Req: [{K_NAME:"AIR",  FLIP:false}], Line: [...] }  // airborne
Branch "Uppercut": { Req: [{K_NAME:"JUMP", FLIP:false}], Line: [...] }  // holding jump
Branch "M4":       { Req: [],                Line: [...] }              // neutral, always passes
```

A taken route replaces the rest of the line. Each route's HITBOX carries its hit-confirm
branch (`Down Hit` / `Up Hit` / `M4 Hit`) and victim branch (`Down Victim` / `Up Victim` /
`M4 Victim`). **Roster status**: all seven M1s now carry the Req gates and both missing
route-hit branches; the simulator skips gated routes (no player state to evaluate) and
plays the neutral M4, noting the skip — so the preview shows the same thing a stationary
player would get. `Down Hit` reproduces the real export's debris trick: reverse-played
`Pebble Throw` (`SPEED -1000, START 0.5`) halted by `SKILL "Cancel"` — the roster's first
deployed SKILL embeds.

## Conditions, properties, variants (wiki chunk 5)

- **Entry conditions** (`Req`, per ability/branch): In Air, Is Jumping, Has Target,
  Is Awakened, Has Awk Bar, Durability (use-limit), Is In Domain, Has Health, Is Holding.
- **Properties** (`Prop`): Damage/Knockback Multiplier, Invincible, Replace Skill if
  Occupied, Prevent Override, Hide in Awakening/Base, Keep When Moveset Switches,
  Use When Obtained/On Death, No Stun, No Cancel, Variant Tag.
- **Variants** require `Enable Variants` on the embedded skill; documented trigger
  timings: Black Flashes family 0.3–0.4 s after Focus Strike/Divergent Fist/Cleave Rush;
  Toad→Nue 0.3–0.4 s (Nue still summons — place a `Cancel` 0.2 s after to prohibit);
  Idle Transfiguration 0.75–1 s. Hold variants: Max Elephant as long as needed,
  Earthquake 0.75–0.9 (ideal 0.85), Piercing Blood 1.4 s+ (needs Convergence Orb).
- **Use-twice tooltips**: USE TWICE / USE AGAIN / USE THRICE / HOLD / DIRECTION / TIME /
  TOGGLE / RAGDOLL / HIT / HIT TWICE / 1-? stages — the game's own variant vocabulary.
- **Add Evasive** (EVGIB) = ragdoll-cancel meter, default 5%, **caps at 50%**.
  **Add Health** = HP, **Can Kill** flag; **Add Awakening** = +5% default, negative spends.

## Field shapes worth memorizing (real exports)

```jsonc
LOOP     { "LOOP BACK": 2, "LOOP AMOUNT": 4, "HOLD": false }
SETCD    { "KEY": -1, "COOLDOWN": 3 }        // -1 = this skill
EVGIB    { "AMOUNT": 10 }
DUR      { }                                  // bare
SKILL    { "MOVE": "Pebble Throw", "SPEED": -1000, "START": 0.5,
           "ENABLE VARIANTS": true, "HOLD FOR": 0, "CANCEL LAST": false }
AIR/JUMP { "FLIP": false }                    // flag nodes (evasion web)
```

## What got used where (this pass)

- **LOOP** → Honored One's *Rapid Punches* — the four mid-jab hits are now
  one `WAIT+HITBOX` pair replayed `LOOP BACK:2 / AMOUNT:4`.
- **SETCD** → Kairo's *Boogie Clap* — landing the clap resets key 1
  (Switch Jab) for the follow-up (Switcher combo-reset tech).
- **SETMELEE + GRAB** → Ten Shadows' *Toad* — the tongue grab holds the
  target (`GRAB`) and repositions the M1 chain (`SETMELEE`) so the rest of
  the set confirms, exactly the wiki's Toad/uppercut tech.
- **STATE SpeedMultiplier** → *Lurking Shadow* now actually doubles walk
  speed for its1.5 s (wiki: "walk speed is doubled").
- **LOOK** → *Great Serpent* faces/looks at its prey while flying (wiki:
  "flies wherever their master aims").
- **TRUE RAGDOLL** → Max Elephant's victim launch (wiki: true ragdoll).
- **PROJECTILE TAG riders** → Ember Lance / Nue / Great Serpent VFX.

## Semantics worth memorizing (wiki, this pass)

- Attack-type counterability: **Melee** counterable by everything ·
  **Bullet** by some · **Explosion/Swarm/Domain** uncounterable.
- `VISUAL` "Cancel" + `VISUAL TAG` wipes every tagged effect on that limb —
  the mode-switch cleanup pattern (rmode framework).
- `SKILL SPEED: 0` = don't play the move, only its effects visible;
  `10,000+` plays every variant at once.
- `COUNTER` disappears when the move ends — always follow with a WAIT as
  long as the window.
- `STATE Character` checks "is the target this character" (VALUE = name).
- Nodes are capped at a **150-second timeline**; branch tabs share global
  Properties.

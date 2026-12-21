#09 — Wiki completion: mechanics, timings, tips, known issues

Sources (both pages **fully fetched** 2026-12-15):
`Build_Mode/Skill_Builder` chunks 0–8/9 and `Controls_%26_Mechanics` chunks 0–5/6
(main source per research policy; no external pages needed).03/08 keep the block
inventory — this file is the *behavior* layer: how the game plays, when things
happen, and the wiki's own tricks/bugs.

## M1 / finisher numbers (Controls & Mechanics)

- Hitbox **8×8×8**, active ≈ **16 ms**, startup **0.23–0.16 s** (usually 0.2/0.23),
  landed hit stuns ≈ **0.75 s** and pulls the attacker ~1 stud; blocked = double endlag.
-4-hit set = **14 damage (3+3+4+4)**, then **2 s downtime**; the 4th hit causes
  destruction + ragdoll and routes by vertical movement (see08 — neutral/Uppercut/Downslam).
- Front dash: ~25 studs, 4 blockable melee damage, **6 s** cooldown. Side/back dash:
  ~17.5 studs, **2 s**. Wall jumps scale with HP (3 / 2 / 1 at 100–66 / 66–33 / 33–1 %).
- Health regenerates **1 HP/s** after a 1 s delay. Walk speed scales with HP (down to 90 %).

## Counters and damage types (the matrix)

Five attack types — **Melee / Bullet / Explosion / Swarm / Domain** (+ a sixth
"special" type for unmentioned abilities: neither adaptable nor counterable).
Counter coverage varies per counter: **Manji Kick (Vessel) = Melee ✓, Bullet ✓,
rest ✗** — our COUNTER already ships `ATTACK TYPE2:"Melee,Bullet"` (verified).
Full per-character classification tables exist for all 29 chars; the Ten Shadows
rows drove real fixes (below). Beam Clash = QTE between the four ult beams
(Plasma Wave, True Love Beam, Every Last Drop., Flower Beam), 10 s meter.

## Ragdoll: Regular vs True (confirms08's TRUE RAGDOLL)

- **Regular**: duration counts down only **after contact with a surface**.
- **True**: duration counts down **immediately on hit** — the `TRUE RAGDOLL` flag
  we deployed on Max Elephant's victim launch does exactly this (wiki-confirmed).
- Ragdoll Cancel / Evasive meter (the `EVGIB`/Add Evasive stat): **caps at 50 %**;
  above 50 HP it takes ~77 damage taken / 200 dealt to refill; at or below 50 HP,
  62.5 / 100 (gains 23–100 % faster); a downslam-in-ragdoll or uppercut/neutral
  M1 on wakeup fills **20 %**; soda ≈ 7.7 damage/s; kills and anti-team burst = full.
- During ragdoll, basic attacks hit only **once per ragdoll** and apply no stun
  until 0.5 s after wakeup. Directional Influence = hold a direction mid-ragdoll
  to steer knockback (~5 studs).
- Combat tag = 15 s (blocks respawn/character switch). Anti-team burst: hit by
  2+ enemies within 1.75 s → white outline; side dash = +10 HP + full evasive.
- Awakening bar fills after **~286 damage** (2000/7), press G, moveset lasts
  **~60 s** (matches our `duration: 60` awakenings); Ten Shadows has a
  **Super Awakening** (second awakening via a specific move).

## Skill Builder timing tables (chunk 6) — the Ten Shadows rows

| Move | Wiki windows | Our line (before → after this pass) |
| --- | --- | --- |
| Rabbit Escape | handsign 0–0.5, rabbits **0.51–1.75** | first swarm box 0.27 → **0.52** (WAIT 0.25→0.5) |
| Nue | handsign 0–0.4, appears **0.41+**, peak 0.9, reaches 1.4, gone 2.2 | projectile 0.27 → **0.42** (WAIT 0.25→0.4) |
| Toad | handsign 0–0.4, appears **0.41+** | tongue hit 0.33 → **0.43** (WAIT 0.3→0.4) |
| Great Serpent | jump 0–0.5, summon 1.2+, full 2.8+ | left at 0.4 — it is a **reactive branch off Nue**, not the standalone windup |
| Divine Dog | appears 0.17+, full 1+ | 0.32 / 0.78 / 1.24 — within windows, untouched |
| Shadow Swarm | summon 0–0.55, run 0.95, gone 2.95, full 3.65 | reactive branch, untouched |
| Well's Unknown Abyss | grab 1.2, lift 1.7, slam 2.1 | still skipped (wiki-skipped move) |

Other documented trigger timings: **Special triggers** (Nue ← Lurking Shadow with
**no wait**; World Cutting Slash ← Dismantle/Rush/Open 1.2; Reversal Red ←
Limitless 0.5–1.2; Incantation ×3 ← Strong Dismantle 0.6<; Garuda Rebound 1–1.4),
**Hold variants** (Max Elephant as long as needed; Earthquake 0.75–0.9 ideal 0.85;
Piercing Blood 1.4 s+ with Convergence Orb), and **Use-twice waits** (Black Flash
family 0.3–0.4; Toad→Nue 0.3–0.4 with `Cancel` at 0.2 to prohibit; Idle
Transfiguration 0.75–1). Aerial variants only trigger from **jumping before** the
move — chaining airborne counterparts in order. (External link the wiki itself
offers: ossaamm.github.io for more skill timings.)

## Damage-type classification applied (Ten Shadows rows)

| Move | Wiki type | Was | Now |
| --- | --- | --- | --- |
| Nue | **Swarm** | Bullet | ✅ fixed |
| Great Serpent | **Melee** | Bullet | ✅ fixed |
| Rabbit Escape / Max Elephant / Shadow Swarm / Divine Dog | Swarm / Explosion / Melee / Bullet | ✓ | already correct |

## Vessel rows applied (Skill_Builder timing table) + moveset swap

The wiki's per-move timing table drove the vessel rework (user's code
integrated; their bare leading `BRANCH` heads dropped — the prefix
`TAG … → variant` route already does the job, Slam-style — and their
`GRAB TIME 1.45` dropped, since the grab bug needs a trailing WAIT of the
duration which would stall the whole flurry):

| Move | Wiki timing | Shipped |
| --- | --- | --- |
| Cursed Strikes | SFX 0.3, dash 0.6, hits **1.0 / 1.15 / 1.47 / 1.73 / 1.9**, full 2.2 | ✅ five hits at those marks + user's stun-kick launch (VELO RAGDOLL 0.4) |
| Crushing Blow | windup 0.45, first slam **0.6**, grab 1, full **1.2** | ✅ hits 0.6 / 1.2 |
| Divergent Fist | Black Flash window **exactly 0.36** | ✅ first hit WAIT 0.35 → 0.36 |
| Manji Kick | SFX 0.02, anim 0.05, **dodge 0.06–0.4**, full 0.5 | ✅ WAIT 0.05 + `COUNTER` 0.34 (≈0.08–0.42) |

**Awakening moveset = hide props** (user's hint; reddit-tested recipe,
export keys owner-confirmed via arayashiki): base moves get
`AWK` (hide in awakening) + `KEEP`/`REP`/`REP2`, the same-key twin
entries `Dismantle / Rush / Open / Malevolent Shrine / Cleave` get
`AWK2` (hide in base) + the same three — the game switches movesets for
the awakening's 60 s instead of relying on line routing alone (the
`TAG` routes and the M1 `Shrine` branches stay as fallback). The
validator's `E_DUPLICATE_KEY` now allows exactly that complementary
pair. `King of Curses` sets its tag at t0 (user's fix — routes were dead
for the first ~3.3 s) and carries `REP2`.

**Dash attack** = the m1 preset's own chase from
`accurate-m1s-gon-freeccs.txt` applied to all seven `CHASE` entries (see
`characters/README.md`): gated Air/Base, detector ladder, wiki front-dash
numbers (4 dmg / 0.75 stun / 6 s cd / `NOSTUN`), per-character trails.

## The wiki's own tips (chunks 7) — recipes worth keeping

- **Grab makes the victim invulnerable** — bypass with an Add Health node
  (Can Kill for lethal); or branch on low user health and finish with a hitbox.
  **Grab bug**: if the ability ends before grab registers stun, the user teleports
  to the target — fix = **WAIT for the grab's duration** after the Grab node.
  ✅ applied to Toad's tongue grab (WAIT 0.5).
- **Hit Cancel leaks external stun** when `Time` exceeds the move's startup —
  fix = WAIT of the startup duration before it (Time = same value) + a WAIT after.
  ✅ applied as the equivalent minimal fix: Cinder Slam's window cut 0.45 → 0.25
  (≈ branch-elapsed at the node), so it can only see this move's hit.
- **Branch hub** pattern: route ground/air variants through one default branch
  with true/false air conditionals, air branch listed first — dodges "branchlag".
- **Cursed energy palette**: blue (85,170,255), pink (245,105,255), purple
  (170,85,255), dark purple (111,67,255), green (85,255,127), red (255,110,110).
- **Visual stun effect** = Glow, opacity 0.8 → alt opacity 1, time 0.15, size 0.9.
- **Flight without top speed** = LOOK (time = duration, smoothness 150–200,
  Grounded + Camera Direction on) + VELO (0,1,75) TRACK on for the same time + WAIT.
- **Cartoony explosion** = Clash, color (255,128,64), alt opacity 10, alt size 10.
- Relative VFX (Mesh, Wind Streak…) become world-absolute by adding **Alt Position**.
- Hover-then-rush air variant = VELO (0,0.1,0) for the hover, then (0,0.1,X).
- SKILL `SPEED > 10,000` (or `START`) hops to a variant/finisher after the base;
  `START ≈ 1` on Manji Kick skips to the kick. Speed 0 + Cancel = movement lock /
  forced awakening outfit (Time Cell Moon Palace trick).

## Known game issues to design around (chunk 8)

- **SOUND Fade Out is broken in-game** — never rely on it (our SFX use none ✓).
- ANIMATION nodes don't work stacked on top of other nodes (except WAIT).
- LOOK on a dummy/NPC deletes the rig. Capture unit needs a WAIT in front.
- Special cooldowns swap to the awakening's special cooldown while awakened.
- A custom move's first use always lags (builder-side delay), skills that play
  sounds after cancel, Rika can't be desummoned, specials lack Hold For (need
  ≥4 Mass Buildup nodes).
- ATTACK TYPE can be hand-edited in decoded JSON to any string (e.g. "Infinity")
  for an uncounterable hit — the "sixth type" backdoor. We keep the 5 real types.

## Other codified facts

- Dash directions, parkour (vault/climb/slide), fall roll, FOV controls
  (I/O — matches VISUAL "Field Of View" effect), shift-lock, console lock-on
  (85 studs; **Great Serpent disables lock-on camera follow** — flavor note for
  our LOOK-based serpent), mobile layout, cosmetic hiding (Visibility effect on
  HumanoidRootPart + re-show limbs).
- Awakening categories: complete characters get invuln sequence + timed moveset;
  requirements-based awakenings (Restless Gambler, Defense Attorney, Head of the
  Hei, True Cannon); "base-only" characters replace awakening with one huge move.

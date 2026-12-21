# 17 — Fandom Skill Builder reference (Build Mode/Skill_Builder)

Source: <https://jujutsu-shenanigans.fandom.com/wiki/Build_Mode/Skill_Builder>
(fetched 2026-12-15, both rendered and `action=raw` wikitext, 9 + 7 chunks).
Community content under CC-BY-SA. The page carries an **Outdated** banner —
where it conflicts with game-export evidence, the export wins (see
§Conflicts). This doc is the transcription we build against; it fills
references the builder previously lacked (full State list, variant timings,
skill timings, property/condition semantics, game bug list).
Second source (§12): the transcripts of the four skill-builder tutorial
videos embedded on `jjsbuilder.com/builds/` — builder version timeline,
UI-key mappings, the chained-move recipe, and why foreign ANIM pairs are
by design.

## 1. Builder anatomy

- Three tabs: **Timeline** (nodes), **Conditions** (usage gates),
  **Properties** (misc toggles). Name / cooldown / key bind live on the
  enclosing Moveset/Character block, not in the skill.
- Timeline is a flat node list per **branch**; the default branch cannot be
  deleted. Nodes can be reordered (⌃⌄), copied, pasted.
- **150-second accounting limit**: only nodes under 150 s count toward the
  move unless the branch has recent activity and the `No Cancel` property.
- Skill embeds come from the game's own skill list + a `Cancel` pseudo-skill
  that halts everything before it.

## 2. Node reference (wiki UI names → our JSON keys)

Our `lib/blocks.ts` `BLOCKS` already carries every wiki node; where the wiki
uses a UI label and the game JSON uses a different key, both are shown.
Fields marked ◆ were added/annotated from this page in the docs17 pass.

| Node | Fields (wiki name = default) | JSON key notes |
| --- | --- | --- |
| Wait | Time = 1 (UI default) | `TIME`; our Studio default is 0.25 (tuned for M1 gaps) |
| Skill | Speed, Cancel Last, Enable Variants (on), Hold For, Start = 0 | `SPEED`, `CANCEL LAST`, `ENABLE VARIANTS`, `HOLD FOR`, `START`, `MOVE`; `MOVE:"Cancel"` = cancel pseudo-skill. SPEED 0 = skill not performed (effects may show); SPEED ≥ 10,000 fires **every variant at once**; Start also variant-hops (e.g. ~2 s on Dismantle = instant WCS) |
| Special | Speed, Cancel Last, Variants | `SPEED`, `CANCEL LAST`, `ENABLE VARIANTS`, `SPEC`; no Hold For exists on specials (so one Mass Buildup never charges the Mass Bar — ≥4 needed) |
| Animation | Slider (= preview cut), Speed = 1, Loop, Fade In, Fade Out, Last Hit = −1 | `PREVIEW`, `SPEED`, `LOOPED`, `FADE IN`, `FADE OUT`, `LAST HIT`, plus `TARGET` ◆ (game exports ship `"-1"`; wiki page predates it, semantics unverified). Loop only loops while another node follows; a trailing anim with LOOP off plays fully |
| Sound | Volume = 0.5 (UI), Speed = 1, Start = 0, **End = 500**, Fade In/Out = 0, Cancel, Global, Projectile Tag | `ID`, `VOLUME`, `SPEED`, `START`, `END`, `FADE IN/OUT`, `CANCEL`, `GLOBAL`, `PROJECTILE TAG` (+ `CLIENT SIDED`, `LAST HIT` in exports). Wiki: **Fade Out currently broken in-game** |
| Velocity | Force = 0,0,0, Time, Fade, Track, Relative From Branch, Last Hit = −1, Ragdoll (−1 cancels), True Ragdoll | `FORCE`, `TIME`, `FADE`, `TRACK`, `RELATIVE FROM BRANCH`, `LAST HIT`, `RAGDOLL`, `TRUE RAGDOLL`. True Ragdoll = disable ragdoll cancel; does not pause ragdoll duration mid-air |
| Connect | Signal, Time, Range | `SIGNAL`, `TIME`, `RANGE` — pairs with Connect Blocks like Logic Block IDs |
| Hitbox | Position = 0,0,4, Size = 6, Rotation, Stun, Stun Anim (off), Ignore Wakeup (on; **disable for accurate M1s**), Damage, Debree, Attack Type, Blockable, 360 Block, Cancel Enemy, Clear Knockback, Can Kill, Hit Ragdoll, Hit User, Single Target, Branch, Branch Target, **Branch Finisher**, Projectile Tag, Link User | `BRANCH TARGET` = forced on the victim; **Branch Finisher** = fires when the victim *dies* (checked against damage left). Debree > 0 harms domains, ≤ 0 none, negative = instantly delete breakable material. Link User = incoming hitboxes transfer their effects onto the user |
| Branch | Branch, Random | `BRANCH`; Random = comma list with **no spaces** (`"A,B,C"`) |
| Visual | Effects, Amount, Texture, Color/Alt Color = 255,255,255, Opacity/Alt Opacity, Position/Alt Position, Rotation/Alt Rotation, Size/Alt Size = 1, Time, Last Hit = −1, Limb, Visual Tag, Projectile Tag, Run On Server, Cancel On Interrupt, Relative From Branch, Easing Style/Direction | `EFFECT` (= wiki "Effects" list, see §3), `BODY PART` (= "Limb": HumanoidRootPart/Head/Torso/arms/legs), the rest match. Opacity 1 = fully invisible, 0 = fully visible. Alt Position turns relative VFX absolute. Dismantle/Mass Hit need Position + Alt Position to appear |
| Grab | Limb, Target Limb, Position, Rotation, Time, Last Hit = 1 | `BODY PART` (= Limb), `BODY PART2` (= Target Limb), `POSITION`, `ROTATION`, `TIME`, `LAST HIT`. **Grabbed victims are invulnerable** — bypass via Add Health (±, Can Kill on to kill) |
| Projectile | Projectile Tag, Position = 0,0,4, Rotation, Size = 6, Speed = 1, Time = 1, Stun, Stun Anim, Damage, Debree, Attack Type, Blockable, 360 Block, Cancel Enemy, Clear Knockback, Can Kill, Hit Ragdoll, Hit User, Single Target ◆, Aim Last Hit, Continue, Branch, Branch Target, Branch Collided, Filter Interval = 1 | our corpus exports also carry `CACHE`, `ID CHECK`, `REFLECT COUNT`, `CANCEL PROJECTILE`, `IGNORE WAKEUP`. `CONTINUE` = pierce (off = dissipate on hit). Wiki's Single-Target sentence is garbled; no export we have ships the field |
| Counter | Attack Type (multi-select), Time = 1, Stun = 1, Cancel Enemy, Branch, Branch Target, Remove On Hit, Reflect, Continue | game JSON key is **`ATTACK TYPE2`** (comma list, e.g. `"Melee,Bullet"`) — proven by frostbound `Counter Frost` + vessel `Manji Kick`; wiki shows only the UI label. `REFLECT` in our data is a damage-fraction number, wiki describes reflect-direction behavior for projectiles |
| Tag | Tag, Value, Time, Check, Add/Remove, Set, Branch, Last Hit = −1 | `TAG`, `VALUE`, `TIME`, `CHECK`, `ADD/REMOVE` (true=Add, false=Remove), `SET`, `BRANCH`, `LAST HIT`. **Check is prioritized over Add/Remove and Set**; check + Branch sends the user (or last-hit target) to that branch on match. `LAST HIT > 0` applies the tag to the last-hit target instead |
| State | State, Value, Time, Cancel On End, Disable Burst, Last Hit = −1, Check, Branch, State Tag | `STATE`, `VALUE`, `TIME`, `CANCEL ON END`, `DISABLE BURST`, `LAST HIT`, `CHECK`, `BRANCH`, `STATE TAG`. Scale ignores Time (persists until next State node). State Tag = identifier used by the `Cancel` state. Character-check states take a name in Value (`"Vessel"`) |
| Teleport | Position, Rotation, Last Hit, Projectile Tag, Relative From Branch, Ignore Walls | keys match. Ignore Walls off = any wall blocks the path |
| Particle Emitter | Projectile Tag, Last Hit, Part Size (`0,0,0` = attachments), Texture, Emit Count (Duration 0) / Rate (Duration > 0), Duration, Color (ColorSequence `r,g,b r,g,b …`), Size (NumberSequence), Brightness, Transparency, Squash, Lifetime (max 20), Speed, Rotation, Rot Speed, Acceleration, Drag (negative = accelerate), Light Emission, Light Influence, ZOffset, Spread Angle, Position, Lock To Part, Limb, Orientation Type, Emission Direction, Flipbook Size/Mode/Framerate, Emitter Shape, Emitter Shape Inout, Shape Partial, Run on Server, Client Sided, Cancel Tag, Cancel, Cancel on Interrupt | game keys: `SHAPE` (Box/Cylinder/Disc/Sphere), `SHAPE INOUT`, `SHAPE PARTIAL`, `BODY PART`, `RUN ON SERVER`, `CLIENT SIDED`. Flipbook Mode: Loop/OneShot/PingPong/Random |
| Add Awakening | Amount = 5 % (negative drains) | `ULTGIB.AMOUNT` |
| Add Health | Amount = 5, Can Kill (off) | `HPGIB.AMOUNT/CAN KILL` |
| Add Evasive | Amount = 5 % — **meter caps at 50 %, not 100 %** (negative drains) | `EVGIB.AMOUNT` |
| Hit Cancel | Time = 1, Flip, Endlag = 1, Branch | `HITCNCL.TIME/FLIP/ENDLAG/BRANCH`. Checks stun/damage dealt in the last Time seconds; Flip = cancel when nothing hit. Known bug: can register hits from *outside* the move — pad with a WAIT of the startup duration before it, same value in Time, and another WAIT after |
| Set Cooldown | Key, Cooldown | `SETCD.KEY/COOLDOWN` |
| Loop | Loop Back = 1, Loop Amount = 3, Hold | `LOOP BACK` counts nodes upward; `HOLD` loops while the key is held |
| Look | Time, Smoothness = 40, Horizontal Only, Last Hit = −1, Relative From Branch, Projectile Tag, Camera Direction, Grounded | keys match. Smoothness 150–200 + Grounded + Camera Direction + matching Velocity (0,1,75) + Track = the wiki's flight recipe (§7) |
| Set Melee | Combo (−1 = last M1 used, 0 = NoM1-style lock for Offset seconds), Offset, Last Hit = −1 | `SETMELEE.COMBO/OFFSET/LAST HIT` |

Gates (our Conditions implementations): `AIR` (In Air), `JUMP` (Is
Jumping), `AIM` (Has Target), `ULT` (Is Awakened), `BAR` (Has Awk Bar,
default 5 %), `DUR` (Durability use-limit, default 1), `DOMAIN` (Is In
Domain), `HP` (Has Health), `HOLD` (Is Holding). All nine wiki conditions
map1:1 onto gates we already ship.

## 3. Attack-type counterability (wiki, explicit)

| Attack type | Counterable |
| --- | --- |
| Melee | by everything |
| Bullet | by some counters |
| Explosion | uncounterable |
| Swarm | uncounterable |
| Domain | uncounterable, no matter what |

## 4. Visual effect list (wiki, 46) vs ours (48)

Wiki list: Cancel, Overlay, Shake Light, Clash, Melee Trail, Beams, Wind
Streak, Star, Mesh, Light, Billboard, Wind Expand, 360 Wind, Whirl Slash,
Camera, Beam, Circle Glow, Flames, Distortion, Star Outline, Afterimage2,
Field Of View, Cylinder, Black Flash, Energy Sparks, Cleave, Blood, Block,
Ring, Burst, Sparks, Mass Hit, Wedge, Shake Heavy, Slash, Cursed Energy,
Dismantle, Rough Energy, Screen Color, Sphere, Weak Lightning, Wind Ring,
Shine, Shake Medium, Visibility, Glow.

Deltas vs `VISUAL_EFFECTS` (48): we additionally carry **Afterimage**
(game export), **Strong Lightning** (game export — the user's AuthorJJS
export ships it; the outdated wiki predates it), and spell `Field of View`
with lowercase *of* (export spelling). `EFFECT` membership in the validator
is advisory (W_VISUAL_UNKNOWN_EFFECT), never an error.

## 5. Conditions & Properties (wiki tables → our keys)

Conditions (tab): In Air, Is Jumping, Has Target, Is Awakened, Has Awk Bar,
Durability, Is In Domain, Has Health, Is Holding — see gates above. True/False
columns in the wiki describe the toggle polarity (e.g. In-Air true = ground
only, false = air only), matching our `AIR.FLIP` ("false = air only").

Properties (tab) → `prop` object keys:

| Wiki property | Key | Verified by |
| --- | --- | --- |
| Damage Multiplier | `DMG` | game_export test (Prop `DMG:"1"`) |
| Invincible | `INV` | game_export test (`INV:true`) |
| Replace Skill if Occupied | `REP` | game_export test (`REP:true`) |
| Prevent Override | `REP2` | Combat Instincts export (`REP2:true`) |
| Hide in Awakening | `AWK` | Combat Instincts export (`AWK:true`); validator propHide |
| Keep When Moveset Switches | `KEEP` | Combat Instincts export (`KEEP:true`) |
| No Stun | `NOSTUN` | Takeover special (`NOSTUN:true`) |
| No Cancel | `NOCANCEL` | Takeover special (`NOCANCEL:true`) |
| Variant Tag | `VAR` | Pursuit chase (`VAR:"uptilt"`) |
| Use When Obtained | `USE` | game_export test (`USE`) |
| Knockback Multiplier | (key unverified — likely `KB`) | no sample yet |
| Hide in Base | (unverified) | no sample yet |
| Use On Death | (unverified) | no sample yet |

Variant Tag semantics: while the named tag is active on the user, the
ability ignores cooldown and skill checks.

## 6. Variant trigger timings (wiki tables)

### "Use Twice/Again" — wait after the first embed to auto-trigger the variant

| Variant | Trigger skill | Wait (s) |
| --- | --- | --- |
| Black Flash: Focus Strike / Divergent Fist / Cleave Rush | (self) | 0.3–0.4 |
| Idle Transfiguration → Focus Strike | | 0.75–1 (distance-dependent) |
| Brute Force → Earthquake | | 0.6–0.7 |
| Reserve Balls → Shutter Doors | | 0.01–1 |
| Toad → Nue | | 0.3–0.4 (Cancel at 0.2 s to suppress Nue) |
| Body Repel → Focus Strike | | ~0.7 (TBA) |
| Revolve (self) | | < 1 (limit TBA) |
| Veilstep (self) | | none — Cancel immediately if you don't want it |
| Garuda Rebound (self) | | 1.27–1.53 (2.47–2.73 held) |
| Rika Downslam/Slam/Haymaker → True Love Beam | | 0.6 |

### "Hold" — `HOLD FOR` values

| Skill | Hold For (s) |
| --- | --- |
| Max Elephant | as long as needed |
| Earthquake | 0.75–0.9 (ideally 0.85) |
| Piercing Blood | 1.4+ (requires Convergence Orb) |
| Garuda Rebound | 0.55+ |
| Ultra Cannon | 1.2+ |

### Specials as triggers (wait between embeds)

| Variant | Trigger | Wait (s) |
| --- | --- | --- |
| World Cutting Slash | Dismantle, Rush, Open → Cleave | 1.2 (between Open and Cleave) |
| Incantation ×3 → Strong Dismantle | | < 0.6 (Incantation stacks) |
| Reversal Red / MAX → Limitless | | 0.5–1.2 / < 1.2 |
| Nue → Lurking Shadow; Slicing Exorcism → Convergence | | none |
| Rising Rage / Mass Breaker / Garuda Stab → Mass Buildup ×2 | | none |
| Garuda Rebound → Garuda Rebound | | 1–1.4 |

### Aerial variants

Triggered by **jumping before** the move; all embedded skills with aerial
variants fire their airborne counterparts in sequence. Severing Path and
Rough Energy's stronger variants need higher ground; being airborne *during*
the move (after Rush, Wing Throw…) does not trigger them.

## 7. Skill timings (wiki, ping-dependent)

Format: seconds from embed start. Use these to place WAIT/HITBOX after a
`SKILL` embed (embed START also lands on these marks).

| Move | Timing marks |
| --- | --- |
| Lapse Blue | 0–0.55 no pull; 0.8–1 full pull; 1–1.75 suspension; 1.76+ full |
| Reversal Red | 0–0.2 SFX+red light; 0.2–0.5 VFX; 0.51+ full + special window |
| Rapid Punches | 0–0.5 windup (no grab); 0.5–0.6 grab+1 punch; 3.7 no final punch; 3.7–3.8 full (final punch chance); 3.8+ full |
| Twofold Kick | 0.35+ first VFX; 0.41+ first hitbox; 0.94+ second VFX; 1.09+ second hitbox; 1.3+ full |
| Lapse Blue MAX | 0.07+ blue light; 0.53+ hitbox |
| Reversal Red MAX | 0.37+ VFX; 0.5+ SFX; 1.21+ full + special window |
| Hollow Purple | 0+ SFX; 0.10+ VFX; 1.25+ infinites smashed; 2.72+ full |
| Infinite Void | 0+ cutscene; 1.25+ Domain Expansion |
| Cursed Strikes | 0.3+ SFX; 0.6+ dash; 1+ hit1; 1.15+ hit2; 1.47+ hit3; 1.73+ hit4; 1.9+ hit5; 2.2+ full |
| Aerial Cursed Strikes | 0–0.66 ascent; 0.67+ descent (no hitbox); 0.7 hitbox |
| Crushing Blow | 0.02+ SFX; 0.45+ windup; 0.6+ first slam; 1+ grab (no 2nd slam); 1.2+ full |
| Divergent Fist | 0.3+ VFX; **0.36 exact = Black Flash window** (with another DF); 0.4+ special window; 0.5+ grab/hit VFX; 0.55+ full |
| Manji Kick | 0.02+ SFX; 0.05+ anim; 0.06–0.4 dodge; 0.5+ full |
| Dismantle | 0–0.4 windup; 0.41+ hitbox; 1.1+ full (dismantles stop) |
| Aerial Dismantle | 0–0.61 ascent; 0.62+ hitbox; 1+ full |
| Rush | 0.4666 dash; 1.1–2.1 run after first dash; 2.2 kick; 2.3–2.95 jump; 3.5 hit down; 3.9 end/fall |
| Open | 0.02 hand particles; 0.89 VFX; 2+ arrow drawn; 2.7+ arrow shot; 3.7 arrow lifetime end |
| Malevolent Shrine | 0+ cutscene; 1.25+ Domain Expansion |
| Reserve Balls | 0.11+ SFX; 0.32+ hitbox |
| Shutter Doors | 0.15 VFX; 0.435 hitbox |
| Rough Energy | 0.1+ VFX; 0.71 windup end; 0.72+ hitbox |
| Fever Breaker | 0.44 windup; 0.45 hit1; 0.5–0.8 knockback+VFX; 1–1.25 rush; 1.32–1.35 hit2+VFX; 1.40+ full |
| Lucky Volley | 0–0.4 windup; 0.405 first punch; 0.41+ flurry; 1.37 flurry end; 1.4 end-strike VFX; 1.4–1.64 windup; 1.65 end strike |
| Lucky Rushdown | 0–0.55 windup; 0.56–0.61 run (no hit); 0.62 hit1; …1.54 run (no grab); …2.2 drag; 0.75 throw windup; 0.85 throw |
| Overwhelming Luck | 0.05 VFX; 0.05–1.15 windup; 1.15–2.05 dash1; 2.1 punch1; 2.15–4.1 run; 4.17 punch2; 4.18–5.6 run; 5.7 p3; 5.9 p4; 6.27 p5; 7.17 final |
| Energy Surge | 0.05 VFX; 0.05–0.56 windup/dash; 0.57 hit1; 0.95+ pose1; 1.15+ pose2; 1.55 pre-tp; 1.6 teleport; 1.6–1.94 kick windup; 1.95 aerial kick |
| Rabbit Escape | 0–0.5 handsign; 0.51+ rabbits; 1.75 rabbits stop |
| Nue | 0–0.4 handsign; 0.41+ appears; 0.9+ peak; 1.4+ target; 2.2+ gone |
| Nue Variant | …0.75+ user ascends; 1.1+ user flies with Nue; else as Nue |
| Toad | 0–0.4 handsign; 0.41+ appears/attack continues |
| Well's Unknown Abyss | 0–0.4 handsign; 0.41+ toads; 1.2+ grab; 1.7+ lift; 2.1+ slam; 3+ gone |
| Divine Dog: Totality | first use: 0–0.16 pre; 0.17+ appears; 1+ full. **Second use cannot be activated in the Skill Builder** |
| Great Serpent | 0–0.5 jump; 1.2+ summon; 2.8+ full |
| Shadow Swarm | 0–0.55 summon; 0.95+ run; 2.95+ clones gone; 3.65+ full |
| Divine Pummel | 0–0.68 windup; 0.66 grab; 0.69–1.26 grab no slam; 1.27–1.81 slam1; 1.82–2.41 slam2; 2.42+ full |
| Ground Pitch | 0–0.38 windup; 0.39–1.81 grab; 1.82+ throw |
| Earthquake | 0–0.46 windup; 0.47+ no-hold full; 0.47–0.96 held first smash; 0.97+ full |
| Takedown | 0–0.4 windup; 0.41–0.83 teleport; 0.84+ full |
| World Slash | 0–0.16 windup/pre-VFX; 0.17–0.99 VFX1; 1–1.23 VFX2; 1–1.36 screen; 1.37+ full |
| Stockpile | 0–0.48 windup; 0.49–0.74 first hit; 0.75+ full |
| Aerial Stockpile | 0–0.38 ascent; 0.39–0.6 descent no hit; 0.61+ full (0.61 hits inconsistent) |
| Soul Fire | 0–0.45 windup; 0.46–0.58 bean1; 0.59–0.73 bean2; 0.74+ full |
| Focus Strike | 0–0.4 windup; 0.41+ full |
| Chainwhip | 0–0.45 windup; 0.46+ hit; 1.03+ full |
| Homerun | 0–0.96 windup; 0.97+ hit; 1.88+ full |
| Body Repel | 0–1.04 windup; 1.05–1.23 VFX1; 1.24–1.39 VFX2; 1.4+ full |
| Idle Transfiguration | 0–0.81 windup; 0.82–0.88 dash no hit; 0.89+ hit; 1.65+ full/run distance |

## 8. Tips, tricks & recipes (wiki)

- **Grab kill**: grabbed victims are invulnerable; bypass with Add Health
  (negative to damage, Can Kill on), or branch on low HP + finishing hitbox.
- **Cartoony explosion**: Clash effect, Color `255,128,64`, Alt Opacity 10,
  Alt Size 10.
- **Visual stun recipe**: Glow, Opacity 0.8, Alt Opacity 1, Time 0.15,
  Size 0.9.
- **Flight**: Look (Time = desired, Smoothness 150–200, Grounded +
  Camera Direction on) + Velocity same Time, Force `0,1,75`, Track on + WAIT
  at the end of the same duration.
- **Air-variant rush** (Execution/Mass Breaker style): Look + Velocity
  `0,0.1,0` for hover duration, then rush Velocity `0,0.1,X`.
- **Cursed-energy palette**: blue `85,170,255`, pink `245,105,255`, purple
  `170,85,255`, dark purple `111,67,255`, green `85,255,127`, red
  `255,110,110`.
- **Branch hub** to dodge "branchlag": default branch dispatches to ground/
  air variant branches with true/false AIR gates; put the air branch node
  before the ground one in the hub.
- **Relative → absolute VFX**: set Alt Position on Mesh/Wind Streak/Whirl
  Slash-style effects.
- **Unlimited Purple**: Lapse Blue MAX on Flash Freezing frames (always
  spawns 15 frames — cannot be cut short).
- **Cancel trick**: cancel Cursory Impact after 0.06 s = afterimage self-buff.
- **Speed tricks**: Rush at SPEED 0 = movement + rotation lock (cancel to
  unlock); SPEED > 10,000 fires all variants/finishers (anim residue —
  follow with its animation node + an immediate custom ANIM to cancel);
  Time Cell Moon Palace at SPEED 0 + immediate Cancel = awakening outfit
  without the domain popup.
- **Hit-Cancel unblockable opener**: unblockable skill embed → blockable
  HITBOX + HITCANCEL (stun dealt ⇒ blocked/miss ⇒ move ends).
- Hide cosmetics (e.g. Honored One blindfold): Visibility off on
  HumanoidRootPart, short WAIT, then Visibility on per limb.
- Community import code on the page (Mahoraga's Ritual drain passive) is
  preserved as `tests/fixtures/mahoraga_death_passive.txt` and pinned by a
  test (docs17).

## 9. Known game issues (wiki "Current Issues") — validator/handbook hints

- All custom abilities lag on first use (fixed by using the moves).
- Sounds persist after cancel for some moves (Body Disfigure, Open FURNACE,
  Plasma Wave, Strong Dismantle variants).
- Specials have no Hold For — one Mass Buildup never charges the Mass Bar
  (≥4 nodes needed; Star Rage charged variants don't need the bar at all).
- Hit Cancel can register outside hits (workaround in §2).
- Capture unit needs a WAIT in front of it.
- SOUND Fade Out is broken (annotated on the field).
- Custom special cooldown swaps to the awakening special's cooldown on
  awakening.
- Grab bugs out (teleports user to target) if the ability ends before the
  grab registers — pad with a WAIT of the grab duration.
- LOOK on a dummy/NPC deletes the rig.
- HITBOX/PROJECTILE ATTACK TYPE can be forced to a non-enum string (e.g.
  `"Infinity"`) by editing decoded JSON → uncounterable (we do not encourage
  this; validator keeps flagging it).
- ANIM nodes are cancelled at ability end only when a non-yielding node
  follows; a trailing ANIM with LOOP off plays fully (now in the
  W_ANIM_CUT hint).
- More map destruction = more move lag.

## 10. Applied in the docs17 pass

- `lib/gamedata.ts`: `STATES` 6 → **28** (full wiki State list incl. the
  three check-only conditions); `VISUAL_EFFECTS` 47 → **48** (+`Strong
  Lightning`, game-export evidence).
- `lib/blocks.ts`: ANIM `TARGET` field (game exports ship it — clears
  W_UNKNOWN_FIELD ×6 on real codes); PROJECTILE `SINGLE TARGET` (wiki);
  ATTACK TYPE docs now carry the counterability table; SKILL doc carries the
  wiki HOLD FOR timings + SPEED ≥ 10,000 variant note; SFX `END` default
  0 → **500** (game default; no export ships 0, and 0 risks silence); SFX
  FADE OUT annotated as broken in-game.
- `lib/validate.ts`: W_VISUAL_UNKNOWN_EFFECT message says 48; W_ANIM_CUT
  hint now mentions the trailing-anim full-play rule.
- Tests: visual.test pins 48; character.test title updated; new
  game_export test pins the wiki's Mahoraga import (0 errors).

## 11. Conflicts & open questions

| Topic | Wiki | Our data | Resolution |
| --- | --- | --- | --- |
| Earthquake HOLD FOR | 0.75–0.9 (ideally 0.85) | older note: 0.45 | both documented in the SKILL doc; verify in-game |
| Piercing Blood HOLD FOR | 1.4+ (Convergence Orb) | older note: 2 | both documented |
| Projectile Single Target | listed (sentence garbled) | never in any export | field added, semantics marked unverified |
| Counter Attack Type key | UI label only | `ATTACK TYPE2` (2 characters ship it) | keep `ATTACK TYPE2` until a game-built counter export proves otherwise |
| SFX Volume default | 0.5 (UI) | Studio def 1; exports ship 1–10 | keep 1 (corpus-backed); UI default ≠ data fact |
| Wait default | 1 s (UI) | Studio def 0.25 | keep 0.25 (tuned for M1 gaps) |
| Effect list | 46, "Field Of View", no Afterimage/Strong Lightning | 48 | export wins; page is Outdated |
| HITBOX defaults | Size 6, Position 0,0,4 | Studio def 5,5,5 / 0,0,3 (game defaults documented in the field doc) | Studio UX defaults unchanged; exports always carry explicit values |
| Sound END | 500 | was 0 | fixed to 500 |

Older handbook/docs11–15 findings (Arayashiki datamine, game exports) keep
precedence over this page wherever they disagree; this page fills what those
sources never covered (variants, timings, conditions/properties, bug list).

## 12. Tutorial-video transcripts (the four jjsbuilder-embedded videos)

`fetch_page` returns YouTube transcripts when the uploader left them on;
the four tutorials embedded on `jjsbuilder.com/builds/` were fetched
2026-12-15 and distilled here (URLs in SOURCES rows 61–64; channel
inventory in docs 19 §4):

| Video | Channel | Uploaded | Views | Focus |
|---|---|---|---|---|
| [How to make CUSTOM MOVESETS](https://www.youtube.com/watch?v=oP2chO50b6U) (`oP2chO50b6U`) | @cesarsalad | 2024-12-07 | **440,084** / 4,726 | block-graph era recipe (pre-Skill-Builder) |
| [CREATE YOUR OWN MOVESET!!!](https://www.youtube.com/watch?v=lCo8f4_yEjs) (`lCo8f4_yEjs`) | @popzzyy | 2025-06-02 | 133,299 / 3,116 | Skill Builder launch — cross-move animation swap |
| [ULTIMATE SKILL BUILDER TUTORIAL](https://www.youtube.com/watch?v=wCRl6Ekn7mk) (`wCRl6Ekn7mk`) | @Stovvee | 2025-07-02 | 25,511 / 402 | full walkthrough: skills, animations, variants, timeline |
| [HOW TO MAKE a custom ultimate …](https://www.youtube.com/watch?v=1WbNk-lLyXw) (`1WbNk-lLyXw`) | @TheRealYermy | 2025-08-13 | 19,312 / 255 | **Skill Builder V2** + awakening-layer recipe |

### Builder version timeline (new fact)

Three eras are visible in the transcripts alone: the **block-graph
method** (cesarsalad, Dec 2024 — Build Mode blocks wiring movesets
together), the **Skill Builder** proper (Popzzyy's June-2025 update
video — "the new Skill Builder feature in Build Mode"), and
**Skill Builder V2** (Yermy, Aug 2025 — "the new skill builder V2").
The fandom wiki (§1) documents the V2-era UI; anything older in
docs 10 predates the builder entirely.

### Block-graph era recipe (cesarsalad — the pre-Kluv distribution)

Spawn platform → **pressure plate** → **move set block** on top (moves
copied onto move keys 1–4: Divergent Fist, Dismantle, Piercing Blood,
Takedown) → **erase block** covering the spawn point (players spawn
move-less) → **teleport block** with `Input ID = move set` firing off
the same plate to drop the player into the map. A **not gate** sits
under it all as the trigger. This is "moveset vending" — how custom
kits were handed out before import codes existed, and why early
community kits are keyed to specific arena wiring.

### Skill Builder UI → our JSON keys (Stove, corroborated field by field)

- **not gate = infinite power source** for the move-set block: walking
  into the block grants the moveset with no `E` press — the canonical
  trigger wiring (cesarsalad uses the same trick).
- **Startup bar drag** (lower = faster start) → the SKILL node's
  `START`.
- **Cancel Last** — creator's own words: "cancels the other animations
  before this one to match this prompt or key frame" → `SKILL.CANCEL
  LAST`, now with a human definition.
- **Animation trim** — "select or trim a certain part of the
  animation" → that *is* `ANIM.PREVIEW [start, end]`; **speed dial**
  (he raises it to 1.2 so the borrowed anim matches rapid punches'
  cadence) → `ANIM.SPEED`.
- **Timeline bar chaining** — the key trick: watch the bar's
  timestamps, note when the first animation finishes (~1.52 s), place
  a hold keyframe there, and drop a second move in (his example:
  Reversal Red **+ Cleave in one move slot**). In our JSON that is
  `WAIT TIME` + a second `SKILL` node on the same line — the tutorial
  is the recipe behind every multi-hit entry we have dumped.
- **Variants tab** exposes variant moves; he notes some variants want
  a timing "like 0.9" — corroborates §6's variant-timing tables. The
  `release` property he pokes at ("does two in terms of attack?") he
  himself cannot explain — remains open (§11).
- **SFX import**: sound IDs come from the Roblox create page
  (Roblox-approved audio only) → the provenance of every `SFX.ID`.
- **Update gotcha**: to make an edit actually take, "step in the
  eraser block and then grab the move again — otherwise it just won't
  change" (re-grab refreshes the granted copy).
- Test loop: spawn a dummy, make it **immortal**, iterate.

### Why the corpus is full of foreign ANIM pairs (Popzzyy)

The launch video's headline demo: **swap one move's animation onto a
different move** — Hollow Purple with Fire Arrow's animation and the
reverse, "if the timing looks off, just tweak it." The builder UI
*advertises* cross-move animation borrowing, which is exactly why our
lint sees `W_ANIM_USE_UNK` pairs far outside any character's natural
set (finding 4 in docs 18): unknown pairs are the feature working as
designed, not corruption.

### Awakening-layer recipe (Yermy, V2)

Build the moveset normally (one move is enough — he uses True Love
Beam), then in the move's slot checkboxes **"click everything except
hide and awakening"**; entering the move and pressing the awakening
key shows it "right there at the bottom" of the awakened bar. That is
the UI face of our `AWK`/`AWK2` Prop flags + `KEY` slots on awakening
entries — the three-layer base/AWK/AWK2 model in docs 18 finding 2 has
a direct on-screen recipe.

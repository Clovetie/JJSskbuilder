# 20 — Community movesets taken into Chloē (and the reuse catalog)

_Status: 2026-12-15. Purpose: (1) record which **community character codes —
open-sourced online** — Chloē's kit now carries moves from, with exact
provenance; (2) leave a reusable catalog so future rounds can keep smushing
community movesets in without re-deriving anything._

**Sourcing rule (user):** take movesets from **community character code
shared openly online** (jjsbuilder.com hub, YouTube/Discord shares) — never
from this site's own `lib/presets.ts` or `characters/*.json` kits (previous
agent's content = "inbreeding"). Node **fields** remain engine syntax
evidence; the **moveset design** must come from outside the site.

Raw corpus: `tmp/community_codes/` (30+ captures; decode recipe in
`02-klvu-code-format.md`, capture forensics in `11`/`16`/`18`). Kit key
budget is **4** (roster-wide census), so every port **merges into an
existing Chloē skill** — no new entries.

## Ports shipped (PR #8 → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | Dendra Fall (L) slam `Hit` branch | **TRUE RAGDOLL victim launch** — `VELO {FORCE "0, -30, 50", TIME 0.2, RAGDOLL 1.7, TRUE RAGDOLL true, LAST HIT 0.2}`: the `LAST HIT` window applies the velocity to the target just hit, hurling them into a ragdoll that ignores ragdoll cancel | **Pre-Shinjuku Sukuna** (Vessel) — entry `Dismantle \| Max Elephant` | @Space · [jjsbuilder.com/moveset-codes/pre-shinjuku-sukuna](https://jjsbuilder.com/moveset-codes/pre-shinjuku-sukuna) · Discord share · updated 2026-07-29 · 1,987 copies · raw `tmp/community_codes/ps_code.json` | docs18 §30; 12 `TRUE RAGDOLL:true` nodes in the kit (Max Elephant, Cleave, M4, Reincarnation) |
| 2 | Bramble Vault (CHASE) `Base` tail | **SpeedMultiplier buff** — `STATE SpeedMultiplier VALUE 1.3 TIME 1.5` (`CANCEL ON END` self-expires): momentum after the vault lands. Chloē's Base already slows to 0.4 during the windup — the community kit supplies the buff direction | **IZSeal's Heian Sukuna** — entry `Physical prowess` | @IZSeal · [jjsbuilder.com/moveset-codes/izseals-heian-sukuna-jjs-moveset-code](https://jjsbuilder.com/moveset-codes/izseals-heian-sukuna-jjs-moveset-code) · YouTube demo [GlOZZeL81VY](https://www.youtube.com/watch?v=GlOZZeL81VY) · updated 2026-09-29 · 1,734 copies · raw `tmp/community_codes/iz_code.json` | docs18 §29; `SpeedMultiplier`/`JumpMultiplier` states profiled in `iz_profile.txt` |
| 3 | Ákantha Volley (T / Toxos line) | **Forward dive-blink** — `TELEPORT POSITION "0, 0, 20" IGNORE WALLS false` between the windup and the lance: blink in, then strike | **Pre-Shinjuku Sukuna** — entry `Perception Cleave \| Totality Nue` | @Space · same page as #1 · raw `tmp/community_codes/ps_code.json` | docs18 §30; the kit's `Scrapped Moves` entry carries the same blink at 27/30/45 studs |

Every port keeps Chloē's theming surface (SEA/PALE/DEEP/BARK, mode ladder,
Bloom petal where a payoff fires) and is pinned by the test *"Chloē ports
community-kit movesets (ps Max Elephant, iz Physical prowess, ps Nue)"*.

## Ports shipped (PR #9 → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 4 | Kórmion Rake `Fin` (Bloom≥4 finisher) | **Grab-cage finisher** — `GRAB {HRP→HRP, POSITION 0,0,3, ROTATION 0,180,0, TIME 0.63, LAST HIT 1}` (victim spun to face away) → slow drag-in `VELO FADE` → `STATE Stun 1` + `STATE DirectionLock 1` (`CANCEL ON END false`, `VALUE 1`, the kit's exact hold shape) → `LOOP {BACK 3, AMOUNT 8}` black-flash beat → sky launch `VELO {0,40,120, TRUE RAGDOLL, RAGDOLL 2, LAST HIT 1}`. The finisher's existing hit (8 dmg / stun 1.4) stays ahead of the cage | **yuji black flashes** — entries `Unnamed` / `blackflash` / `Finisher`, branches `land` + empty-string beat loop | Tango · Vessel · docs11 · raw `tmp/community_codes/yuji-black-flashes.txt` (decodes clean, 3 entries) | docs11 "GRAB-based finisher (TIME 0.63, HumanoidRootPart→HumanoidRootPart), STATE Stun + DirectionLock, LOOP {BACK 5, AMOUNT 10}, … VELO TRUE RAGDOLL black-flash beat" |
| 5 | Rhízōma Charge (D / plant timeline, after the seed) | **Sow-and-vanish escape blink** — `TELEPORT POSITION "0, 95, 115" ROTATION "0, 180, 0" IGNORE WALLS true` right after the seed visuals: plant, slip to the high ground facing back, growth continues on the anchored spot | **IZSeal's Heian Sukuna** — entry `Physical prowess` (same skill as port #2's haste — the community kit's full reposition package) | @IZSeal · [hub](https://jjsbuilder.com/moveset-codes/izseals-heian-sukuna-jjs-moveset-code) · [video](https://www.youtube.com/watch?v=GlOZZeL81VY) · raw `tmp/community_codes/iz_code.json` | docs18 §29; TELEPORT node profiled in `iz_profile.txt` |

Notes: Fin timing was tuned against `W_ANIM_CUT` (validator counts GRAB/STATE/VELO
as +0.01 s and double-counts ANIM duration — trailing `WAIT 0.6` clears it while
the 1.4 s stun still covers the tail for `W_STUN_GAP`). The blink sits inside
`plantTimeline`, so every grove slot carries it and the `Grove Full` deny path
does not.

## Ports shipped (round 3 overhaul → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 6 | Dendra Cataclysm (mode-form key 4) slam | **Domain-type slam** — the main HITBOX is retyped `ATTACK TYPE: Domain` (the unguardable, size-routed hitbox shape) and its `Hit` branch now runs the Seed engine instead of a plain knockdown | **IZSeal's Heian Sukuna** (Domain entry pattern) | @IZSeal · [jjsbuilder.com/moveset-codes/izseals-heian-sukuna-jjs-moveset-code](https://jjsbuilder.com/moveset-codes/izseals-heian-sukuna-jjs-moveset-code) | docs12 IZSeal decode; docs18 §29 |
| 7 | Dendra Fall + Dendra Cataclysm (Seed bar) | **3-Seed opponent bar** — hits plant `Seed` on the victim (`TAG LAST HIT 1`, add-then-check ladder per docs15: `>=2` → `Seed Two` bigger pips, `>=3` → `Seed Burst`). Root spikes (`Cylinder` VISUALs on the victim's body, `LAST HIT 1`, SIZE→ALT SIZE grow, ALT OPACITY 100 slow fade) protrude at 1/2/3 seeds; the burst opens with the Take-Over mini-lockdown (`STATE Stun 0.8` + `DirectionLock 0.7`) then launches `VELO {FORCE "0, 45, 0", TIME 0.2, RAGDOLL 0.6, TRUE RAGDOLL true}` straight up and clears the bar | handbook tag-variant pattern (docs15) + **Take Over** lockdown shape (docs16) + user spec for the burst numbers | docs15 semantics; docs16 Take Over decode (9-state lockdown miniaturized to 2 states for a 0.8 s beat) |
| 8 | Ánthema (AWAKENING) cutscene head | **Texture-pinned letterbox bars** — `Billboard` only renders its decal TEXTURE: with no `TEXTURE` the bars spawned nothing in-game while the texture-free `Screen Color` wash showed (the reported "black fade works, no cinematic bar"). Bars now pin `TEXTURE 82115534448774` tinted `COLOR 0, 0, 0` (solid black), `VISUAL TAG letterbox`; validator gained `W_VISUAL_NO_TEXTURE` so texture-less Billboard/Overlay can never ship again | community skill-builder tutorial ("If the decal does not have a Texture ID, it cannot be used") + texture catalog | [Scribd tutorial](https://www.scribd.com/document/1060818687/JJS-Skill-Builder-Tutorial) · [jjsbuilder.com/jjs-image-ids](https://jjsbuilder.com/jjs-image-ids/) ("Domain / Overlay" row) | web-verified 2026-12-23; `lib/gamedata.ts` `LETTERBOX_TEXTURE` |

Round-3 rework note: Dendra Fall's MK-spear apex hook (same-frame skillshot,
unreachable in practice) was removed; the grounded form is now an advancing
lunge slam (`VELO 0, 0, 38` + `[1, 18]` melee down) through the Seed engine.
The Dendron no-tree deny path became a grounded root slam. Pinned by the
tests *"3-Seed opponent bar…"*, *"kit uses zero invalid 'custom' visual
names (round-3 audit)"*, and the Ánthema cutscene pin.

## Ports shipped (round 4 overhaul → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 9 | Briar Hook `Hit` + Ákantha Storm (Toxos) `Vortex` | **Pull displacement** — Hook's hit branch GRAB-snaps the victim to point blank (M2 → Rip route); Storm's first Toxos orb becomes a slow vortex projectile (`BRANCH Vortex`) that on hit GRAB-pulls the victim in, strikes twice, then pays out a Seed (round-3 engine) | **Byb's Shinjuku Gojo** — `Lapse Blue` pull shape (`Cleave/Cleave Hit/CleaveTarget` branches) | @BybyBoss6666 · docs18 §9 (partial capture — pattern-level port, no code lifted) · pull SFX `411286671` from docs18 recommended sounds | docs18 §9 profile; GRAB shape mirrors the in-kit Fin cage
| 10 | Kórmion Quake (base) | **Energy Stomp finisher** — leap (`VELO 0,52,8`) → drive-down (`VELO 0,-75,4`) → radial stomp hitbox (existing 20×12×20) routing to `Hit` (Seed engine) with a proper `Blocked` recovery branch | **Overdrive** — `Energy Stomp` (FINISHER, `land/air` branches) | Depozz + @1Moises (Vessel) · docs13 | docs13 inventory (31 nodes, finisher slot) — concept port rethemed
| 11 | Grove Slam `M4` | **Tiger Drop counter** — `COUNTER {TIME 0.4, STUN 1.2, CANCEL ENEMY}` over the M4 windup routes to `Tiger Drop`: 14-dmg / 1.8-stun punish + true-ragdoll launch, and it plants a Seed | **Kiryu Kazuma Dragon Style 2.0** — `Komaki Parry` / `Tiger Drop` | community · docs18 §10 | docs18 §10 profile; COUNTER shape mirrors the in-kit Katápates window
| 12 | Ánthema `Dendron` variant | **Time-stop freeze beat** — `STATE Stun 1.15` + `DirectionLock 1.15` on the victim while `Overlay` pulses (letterbox texture tinted DEEP) + `Shake Heavy` flicker ×3 before the grove bloom; the Dio 7-pulse loop compressed to an ult beat | **Dio Brando** — `The World: Time Stop` hit branch | Depozz Shenanigans · docs12 | docs12 recipe (Stun+DirectionLock+Overlay pulses, SFX `70471993666846`)
| 13 | Bramble Vault (CHASE) `OnHit` | **Chase-to-string confirm** — `SETMELEE {COMBO 1}` appended so a landed chase rolls straight into the M1 string instead of ending neutral | **Dio Brando** — CHASE `Dash` (`land/hit/miss/hit2` branches) | Depozz Shenanigans · docs12 | docs12 slot inventory; SETMELEE shape from the shipped Seed tails

Round-4 note: the Seed engine (round 3) extended to Ákantha Storm, Kórmion
Quake, Rhízōma Wreath and Grove Slam by copying the shipped Cataclysm
`Seed Two` / `Seed Burst` branches verbatim — routes now read Wreath/Quake
seed → Dendra burst. Pinned by the test *"round-4 grafts…"*.

## Ports shipped (round 5 → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 14 | Chloē (SPECIAL) | **Mode-switch template rebuild** — probes (`TAG Mode >=3 / >=2 / >=1`, checks-first ladder) route to branches that **clear-then-SET the absolute stance** (`SET 0 TIME 0` → `SET <1|2|3> TIME 1e38`) and swap a `Billboard` stance icon (`VISUAL Cancel` by `VISUAL TAG modeicon`, then spawn; texture pinned, tinted per stance). Replaces the ADD climb + `TIME 60` stance, which never switched skills/M1s in-game (playtest): ADD mutations don't land and a 60 s tag decays to "matches no check" (docs15) | **`rmode.txt`** framework (docs07 §2) + docs15 TAG semantics | community framework pack (docs07) · Kiryu stance `TIME 999999999` precedent (docs18 §10) | docs07 §2 ("probes → branches SET the opposite value + Billboard VFX"); docs15 TAG row (clear-then-set, `1e38` = forever) |

Round-5 note: the sim-verified ADD cycle was green in tests for two rounds
while never working in-game — the simulator does not model tag expiry or the
ADD failure. Stance values are unchanged (Lyssa 1, Toxos 2, Dendron 3), so
every skill/M1 gate needed no edits; only the SPECIAL's writes changed.
Pinned by the rewritten *"Chloē's special cycles stances…"* test.

## Ports shipped (PR #18 → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 6 | Grove Slam `Up Victim` (M1 launcher payoff) | **Charged Uppercut route keystone** — victim launch swapped to play-tested `VELO FORCE "0, 90, 40" TIME 0.2 TRUE RAGDOLL RAGDOLL 2 RELATIVE FROM BRANCH`, then the **confirm-lock**: `STATE NoJump / NoBlock / NoSprint / SpeedMultiplier 0` for 0.4 s so the launcher strings into the air specials | **Overdrive** — entry `Charged Uppercut` (SKILL key 2, cd 18; line 29 + branches `target`/`fin`/`ga`) | Depozz + @1Moises (Vessel) · [overdrive…depozz](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) · raw `tmp/community_codes/overdrive.txt` (16 entries decode) | Overdrive `target` branch carries `VELO "0, 90, 40" RAGDOLL 2`; `ga` carries the 0.4 s NoJump/NoBlock/NoSprint + SpeedMultiplier 0 victim lock |

Playtest fixes shipped in the same PR (user's in-game findings): **ALT OPACITY
= fade target** (0 → 1 over `TIME`; values >1 made effects vanish instantly —
normalize pass now clamps every VISUAL), **check nodes carry only the check**
(no TIME/ADD-REMOVE/SET), **add nodes never toggle SET**, **Billboard
letterbox bars removed** from the Ánthema cutscene, and the **Q-move plant no
longer holds the caster**: `wait(7)+wait(8)+loop(3,14)` (~45 s) replaced by a
~1.5 s cast whose anchor projectile pulses itself (`DAMAGE 5 / STUN 0.6 /
FILTER INTERVAL 2` for 47 s). Tests → 70 (new provenance + semantics test).

## Ports shipped (PR #19 → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 15 | Ákantha Volley (base line) | **Discharge Barrage grab-payoff** — the flat triple-whack now finishes on `HITBOX BRANCH ga / BRANCH TARGET target` (their line's exact wiring): grab-hold (`GRAB HRP→HRP, TIME 0.63, LAST HIT 1`) → `Stun 1.2` + `DirectionLock 0.8` → ragdoll launch `VELO "0, 45, 95" TRUE RAGDOLL 2` into the air specials; victim side staggers with Overdrive's play-tested `VELO "-100, 50, 0" RAGDOLL 2` | **Overdrive** — entry `Discharge Barrage` (SKILL key 3, cd 25; line + `ga`/`target`/`VFX` branches) | Depozz + @1Moises (Vessel) · [overdrive…depozz](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) · raw `tmp/community_codes/overdrive.txt` | docs13 inventory (line HITBOX carries `BRANCH ga`); `ga` = GRAB TIME 2.5 → Stun 3 + DirectionLock 1 → VELO 0,0,100; `target` = Stun/IFrame/DirectionLock + VELO -100,50,0 RAGDOLL 2 |
| 16 | Rhízōma Charge `Hit` (was a glow flourish) | **Energized Rush confirm grammar** — dash connect now runs `ga1→con1`: leap `VELO "0, 30, 50"` → drive-down `"0, -40, 50"` → `BRANCH Confirm` barrage (micro-loop `LOOP {BACK 6, AMOUNT 5}` of 2-dmg chip hits over `Stun 0.1`) → payout `VElO "0, 0, 100" FADE`; victim side = `Rush Victim` staggers with their `"-100, 50, 0"` ragdoll launch → route continues into the air specials | **Overdrive** — entry `Energized Rush` (SKILL key 3, cd 30; branches `ga1`/`ga2`/`con1`/`con2`/`target1`) | Depozz + @1Moises (Vessel) · [overdrive…depozz](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) · raw `tmp/community_codes/overdrive.txt` | docs13; `con1` = ANIM + VELO 0,0,110 → HITBOX 15/STUN1 `BRANCH ga2` → `LOOP {BACK 9, AMOUNT 10}` → VELO 0,0,100 FADE |
| 17 | Kórmion Rake `Katápates` (+ both mode payoffs) | **Mikiri Counter riposte** — the counter step now steps **into** the thrust (`VELO "0, 6, 14"`, was a -12 back-step) with the root stomp SFX landing on it, and every mode's payoff ends `BRANCH Rake Rekka` — the staggered enemy is "left vulnerable for a followup" (free rekka stage 1 → 2) | **Sekiro: Mikiri Counter** (research, not a KLUv kit) | fextralife Mikiri wiki + sekiro-shadows-die-twice.fandom + reddit threads (session-fetched) | docs handoff §5 "Mikiri-counter posture-stomp idea"; test *"Chloē's kit takes its movesets from shipped games…"* |
| 18 | Briar Hook `Hit` | **Scorpion's free hit** — after the Lapse-Blue pull (`GRAB TIME 0.35`) the victim eats an unblockable `HITBOX 4 dmg / STUN 0.5` while they're still staggered ("impale → pull → free hit + short stun"), opening point-blank into Thorn Rip | **Scorpion's Spear** (MK, research, not a KLUv kit) | mortalkombat.fandom Hanzo Hasashi + vgcdatabase Scorpion + Glitched/Ed Boon origin piece (session-fetched) | docs handoff §5 "Scorpion spear pull"; round-6 test pins `BLOCKABLE false` |

Round-6 note: the two kit ports keep Overdrive's proven numeric idioms
(stagger `-100, 50, 0` ragdoll 2, rush `0, ±30–50` arcs) exactly as reused;
the two researched finishers only touch their one branch each. Tests → 75.

## Ports shipped (PR #20 → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 19 | Bramble Vault `OnHit` (CHASE connect) | **Detroit Impact carry** — the chase impact now grabs (`GRAB HRP→HRP 0.63, LAST HIT 1`), `DirectionLock 1.2` holds them, and the victim gets Detroit's play-tested drag `VELO "0, 0, -25" TIME 1 FADE` before `SETMELEE {COMBO 1}` still pays out into the M1 string | **Overdrive** — entry `Detroit Impact` (awakening key 1, cd 30; `dash`/`ga`/`pact` branches) | Depozz + @1Moises (Vessel) · [overdrive…depozz](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) · raw `tmp/community_codes/overdrive.txt` | docs13; `ga` = GRAB 1.6 → … → `VELO 0,0,-25 FADE` (idx53) → settle; dash line = `HITBOX {10, STUN 1, Explosion, IGNORE WAKEUP}` |
| 20 | Ákantha Volley `Toxos` | **Vector Demolisher blink-grab** — after the Nue lance: second `TELEPORT "0, 0, 8"` (their `0, 0, 5` blink-in) → `GRAB 0.8` → `Stun 1` + `DirectionLock 1` → unblockable `HITBOX 6/0.8` burst; the pinned `0, 0, 20` blink stays first | **Overdrive** — entry `Vector Demolisher ` (awakening key 2, cd 30; `ga`/`ga1`/`bar` branches) | Depozz + @1Moises (Vessel) · [overdrive…depozz](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) · raw `tmp/community_codes/overdrive.txt` | docs13; `ga` = TELEPORT → GRAB 1.5 → LOOP {BACK 17, AMOUNT 8} → `HITBOX {10, STUN 1, IGNORE WAKEUP, BLOCKABLE false}` |
| 21 | Rhízōma Charge `Fin` (Bloom ≥ 4) | **Energized Rush `ga3` grab ender** — the finisher now grabs (`GRAB TIME 1`, their exact), locks `Stun/IFrame/DirectionLock 1.2`, throws their kick `VELO "50, 25, 0"` verbatim, and pays out an unblockable 8-dmg burst | **Overdrive** — entry `Energized Rush` branch `ga3` (61 nodes) | Depozz + @1Moises (Vessel) · [overdrive…depozz](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) · raw `tmp/community_codes/overdrive.txt` | docs13; `ga3` = GRAB 1 (HRP→Right Arm) → Stun 2 + IFrame 2.1 + DirectionLock 2 → LOOP {BACK 11, AMOUNT 10} → `VELO 50,25,0` kick |
| 22 | Dendra Cataclysm `Hit` (after the Seed checks) | **Atomic Release debris loop** — the slam's fresh-seed hits drop a stay-place marker (`PROJECTILE SPEED 0, TIME 10`) + Wind Expand, then a ground field `HITBOX "30, 12, 30" 2/0.5 BLOCKABLE false` pulsing `LOOP {BACK 2, AMOUNT 12}` (their `90,20,90` ×30 pulses of 1 scaled to kit size); SETCD refund deliberately not ported (cooldown economy) | **Overdrive** — entry `Atomic Release` branch `debre` | Depozz + @1Moises (Vessel) · [overdrive…depozz](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) · raw `tmp/community_codes/overdrive.txt` | docs13; `debre` = STUN 1.7 self-lock + ANIM + stay-place marker → SETCD → `HITBOX {1, STUN 1, 90,20,90}` → LOOP {BACK 2, AMOUNT 30} |

Round-7 note: this drains the Overdrive shelf listed in handoff §11 — all16
decoded entries now have either a shipped port or an explicit skip. The
self-stun openers (`debre` STUN 1.7, `ga` Stun 3) were dropped: those are
their-ult-scale locks, not base-form feel. Tests → 76.

## Ports shipped (PR #21 → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 23 | Thorn Rip `Hit` (3rd M1 confirm) | **Blackflash** — the confirm greets the victim with the `Black Flash` burst + Mass Hit + Clash, the hit SFX lands, and their play-tested launch `VELO "0, 20, 120" TIME 0.3 RAGDOLL 2` (victim key) throws them up-forward into the air specials; Bloom banking and the petal wedges stay | **M1 Killer** — entry `Blackflash` (skill key 1, cd 0; line + `AHA` branch) | @Thuso200 (Vessel) · [M1 Killer](https://jjsbuilder.com/moveset-codes/) · raw `tmp/community_codes/m1k_full.txt` | docs18 §12: 36 nodes, `HITBOX 15 BRANCH Hit2 BRANCH TARGET AHA`, `ANIM [24,11]`, SFX `117553496202379`; the `AHA` slam-back (`-300`) skipped as extreme — launch kept verbatim |
| 24 | Ákantha Volley `Go` (grove finisher) | **Dismantle wave** — after the three 6-dmg grove pulses, `ANIM [1,12]` + their hit SFX `110594287267319` open a wide forward `HITBOX 12 / SIZE "8, 14, 26"` (scaled from `10, 40, 50` @ `0, 0, 25`), sparks + Wind Expand + Mass Hit sell it, and their launcher `VELO "0, 90, 90" TIME 0.2 RAGDOLL 1` (victim) sends them into the air routes | **M1 Killer** — entry `Dismantle` (skill key 2, cd 0; 45 nodes — the kit's longest timeline) | @Thuso200 (Vessel) · [M1 Killer](https://jjsbuilder.com/moveset-codes/) · raw `tmp/community_codes/m1k_full.txt` | docs18 §12: their loop is `VELO 0,0,100` → HITBOX 18 → LOOP {BACK 9} → `HITBOX 14 SIZE 10,40,50` → `VELO 0,90,90 RAGDOLL 1`; the dangling summon tags (`AGITO`/`MAHORAGA`) and the `Billboard` node deliberately not ported |

Round-8 note: same pass also removed **every Billboard** kit-wide (the four
stance `modeicon` icons included, user call), pinned all 85 branch/check tags
to `SET false` + `ADD/REMOVE false` explicitly (all M1s and every tag check),
and reworked Ánthema's petal rain — `BRANCH RANDOM "a,b"` two-path variation
(10 drops each, `|x|` up to 13, 0.08s gaps), Toxos three wide circles, Dendron
60 rapid falls (loop 14 → 20). Tests → 77.

## Ports shipped (PR #23 → main)

| # | Chloē skill | Move taken | Community kit | Author / source | Evidence |
| --- | --- | --- | --- | --- | --- |
| 25 | Rhízōma Wreath `Toxos` (after the 3-bullet spread) | **Web Shooters** — a fast forward shot (`PROJECTILE 8 dmg / STUN 0.65, SPEED 175, BLOCKABLE false`) routes the victim into a webbed `target` branch (STATE lock + Mesh + pull VELO), then the spread continues | **Spider-Man** — entry `Web Shooters` (skill key 1; line + `target`/`crawl` branches) | community (YouTube) · [spider-man-jjs-moveset-code](https://jjsbuilder.com/moveset-codes/spider-man-jjs-moveset-code/) · raw `tmp/community_codes/sm_full.txt` | docs18 §22; their `target` = STATE×2 + Mesh×2 + VELO + SFX; `crawl` branch not ported (their crawl idiom) |
| 26 | Ákantha Storm `Dendron` (after the AOE slams) | **Web Trap** — a placed trap shot (`PROJECTILE 11 dmg / STUN 2, SIZE 3×3×15, SPEED 175`) routes into an entangled `target` (STATE lockdown + Mesh weave) — vine-trap recolor of their web | **Spider-Man** — entry `Web Trap` (skill key 2; line + 13-node `target`) | community (YouTube) · [spider-man-jjs-moveset-code](https://jjsbuilder.com/moveset-codes/spider-man-jjs-moveset-code/) · raw `tmp/community_codes/sm_full.txt` | docs18 §22; `SKILL` chain nodes stripped (not portable); rethemed PALE/SEA |

Round-8c note (same pass, user: "remove the m1 blackflash … nothing is
gated"): Thorn Rip `Hit` restored to the plain 6-node confirm; the three
dead **Dendron-mode M1 stubs** (`[WAIT, SFX]` — the move did nothing in
Dendron stance) refilled with the real attacks/dispatch; 10 caster
self-Stun/DirectionLock payoffs stripped (victim-keyed lockdowns, grab
holds, on-block recovery and M1 frames kept); the two 1.5s loop holds
sped to 0.4s; dangling `Pebble Throw` SKILL jump removed. Tests → 78.

## The catalog — community kits decoded, ready for future ports

All captures live in `tmp/community_codes/`; docs 11/12/13/16/18 carry the
full per-kit forensics (entry inventories, node histograms, lint results).

| Kit | Author | Source URL | Raw | Standout moves for future ports |
| --- | --- | --- | --- | --- |
| Pre-Shinjuku Sukuna | @Space (Discord) | [pre-shinjuku-sukuna](https://jjsbuilder.com/moveset-codes/pre-shinjuku-sukuna) | `ps_code.json` ✅ | TRUE RAGDOLL launches ×12, forward TELEPORTs (20/27/45), `Scale` state, Mode Switch special, Ten-Shigami kit shell — **used in ports #1, #3** |
| IZSeal's Heian Sukuna | @IZSeal (YouTube) | [izseals-heian-sukuna…](https://jjsbuilder.com/moveset-codes/izseals-heian-sukuna-jjs-moveset-code) | `iz_code.json` ✅ | `SpeedMultiplier`/`JumpMultiplier` buffs, escape blink `TELEPORT "0, 95, 115"` (up-and-reverse), Domain-style `ATTACK TYPE: Domain` hitboxes — **used in port #2** |
| Dot's Ryu Ishigori | Dot (hub) | docs18 §5 (two-repair capture) | `ds_code.json` ✅ | `SpeedMultiplier`×1, TRUE RAGDOLL×1, ice-culling skill shape (Divine Dismantle / Blood Exorcism / Soul Rend / Breakstride) |
| Dio Brando | Depozz Shenanigans | [dio-brando…depozz](https://jjsbuilder.com/moveset-codes/dio-brando-jjs-moveset-code-depozz) | `dio_parts/dio.raw.json` ✅ | 17 entries: SPAWN/DEATH entries, CHASE Dash, full awakening rotation (docs12) |
| Overdrive | Depozz + @1Moises (Vessel) | [overdrive…depozz](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) | `overdrive.txt` ✅ decodes (16 entries: Gama Punch, Charged Uppercut, Discharge Barrage, Energy Stomp, Detroit Impact, Energized Rush, Atomic Release) | 16-entry Vessel kit, showcase video (docs13) |
| Take Over | community | docs16 | `takeover.txt` ✅ single-chunk | smallest clean capture; import-shape ground truth |
| Meguna Move Swap | AzureContent (Ten Shadows) | docs11 | `meguna-move-swap.txt` ✅ | SWITCH skill (`FLIP`+`K_NAME` req), hide-pair AWK/AWK2 idiom, passive `USE` entry |
| yuji black flashes | Tango (Vessel) | docs11 | `yuji-black-flashes.txt` ✅ | GRAB finisher (`TIME 0.63`), `DirectionLock` + Stun setup, VELO TRUE RAGDOLL beat, 3-entry custom M1s |
| Byb's Shinjuku Gojo | @BybyBoss6666 (Honored One) | docs18 §9 (hub `community-81a9150f-…`) | partial `sg_p0–6` ⚠ | 36 entries / 7,637 events: Lapse Blue (pull) / Reverse Red (push) / Imaginary Purple, TELEPORT×21, `HP`+`FLIP` gates — full capture lost (31 chunks, only 7 survive) |
| Choso Kamo | community (WIP) | docs18 §3 | `choso_kamo.txt` ⚠ chunked | full playable WIP, blood-manipulation skill shape |
| Kiryu Kazuma Dragon Style 2.0 | community | docs18 §10 | docs profile | awakening gated on full bar |
| Spider-Man | community (YouTube) | [spider-man-jjs-moveset-code](https://jjsbuilder.com/moveset-codes/spider-man-jjs-moveset-code/) | docs18 §22 | four custom M1s, three-layer `Suit` passive — also the source of Chloē's `anchor()` stationary-anchor recipe (SPEED 0.0001 + Swarm) |
| Ferv's Particle Library | fervente / Omori | [particle-vfx-library](https://jjsbuilder.com/moveset-codes/particle-vfx-library/) | docs18 §23 | 447 `PARTICLE` nodes, `ok=true` — VFX asset library |
| CorvusYT VFX & Mesh Pack | CorvusYT | docs18 §8 | `corvusyt_vfx_mesh_pack.txt` ✅ | mesh entries, branch color-parameters, section markers |
| Kenjaku VFX pack | joedajester | [kenjaku-vfx-mesh-pack…](https://jjsbuilder.com/moveset-codes/kenjaku-vfx-mesh-pack-visuals-only-joedajester/) | docs18 §2 | visuals-only asset library |
| IDK Sukuna | community | docs18 §6 | ⛔ **author asks not to repost** | research ground truth only — **never port from this one** |
| …29 further round-2 kits (Loki, M1 Killer, Honored vessel, Yuji v2.5, 16F/15F sukunas, Rose's 15F, UNLICENSED ROBOT, Space's Meguna, High Quality Yuta…) | various | docs18 §§7–28 | docs profiles | per-kit standouts in docs18 |

Hub with267 more entries (each detail page carries the full `KLUv/` string
in a code fence): **jjsbuilder.com/moveset-codes/** (12 pages, sorted
hottest). `jjsskillbuilder.com/moveset-codes` = 28 zstd-verified kits
(codes load client-side, not in HTML). Fetch/decode recipe: docs11
"Where the codes live" + docs16 §capture.

## Reuse checklist for the next port

1. Pick a kit from the table (⛔ skip no-repost entries).
2. Decode: `decodeCode("KLUv/…")` (`lib/klvu`) — JSON must parse (docs18 §9:
   structure-green ≠ content-green; `JSON.parse` is the first honest gate).
3. Inventory standouts (node kinds/fields vs `lib/blocks.ts`).
4. Merge into an **existing** Chloē skill (keys cap at 4); retheme colors /
   Greek names / mode ladder / Bloom economy; keep proven numeric idioms
   (ragdoll seconds, blink distances) as-is — they are play-tested numbers.
5. Add/extend a provenance test naming the source kit; run the gate battery
   (`npm test`, `npm run build`, `tmp/sim_v2.ts`, `tmp/roundtrip_audit2.ts`,
   `tmp/verify_code.ts`).
6. Append the new port row to the table above.

## JJS canonical check-tag serialization (round-8d, learned from the user's in-game fix)

A TAG node that **routes** (has `BRANCH` + fires a check) must serialize as the
game's own editor writes it — a boolean toggle, never a string expression:

```
{ "ADD/REMOVE": false, "TAG": "<tag>", "SET": false, "K_NAME": "TAG",
  "BRANCH": "<label>", "CHECK": true, "VALUE": <n>, "LAST HIT"?: kept only if != -1 }
```

- `CHECK: true` is the **toggle on**; `VALUE` holds the threshold. JJS tag
  checks are always `tag >= VALUE` — the `>=` operator is stripped by the
  editor into the boolean. Writing `CHECK: ">=n"` makes the game show the check
  **untoggled** (the "check is not toggled in the tags" bug). Always emit
  `CHECK: true` + `VALUE: n`.
- `SET: false` and `ADD/REMOVE: false` are explicitly present on a routing
  check (set/add must be false when a tag branches — "tags that branch to
  another branch MUST have only check toggled").
- `LAST HIT` is omitted when `-1` (self); keep it only for victim-keyed checks
  (e.g. `Seed` with `LAST HIT: 1`).
- Do **not** emit `CHECK: true` without a `BRANCH` — a branchless check is a
  dead no-op (check outranks set). Clear/set-then-clear stances stay **SET**
  nodes (`SET: true, TIME: 0` then `SET: true, TIME: 1e38`), not checks.

## Web-sourced mix for `verdant-calamity.json` (2026-12-24)

A **new** green/nature character was assembled by editing existing community
movesets and web-fetched assets — no moves invented from scratch.

| Web source | Author / URL | What was edited in |
| --- | --- | --- |
| **Hanami Ultimate** (Vessel) | Discord share · [jjsbuilder.com/moveset-codes/hanami-ultimate/](https://jjsbuilder.com/moveset-codes/hanami-ultimate/) | Disaster-plants palette and motif: Root Swarm, Lasso, Surging Thorns, Bud Shot, Spikes Spear, Flower Field; root/thorn/petal finisher naming. |
| **Disaster Plants (Hanami) official move & sound catalog** | [jjsbuilder.com/characters/hanami-jjs/](https://jjsbuilder.com/characters/hanami-jjs/) · [sound IDs](https://jjsbuilder.com/ids/sound-ids/?character=Hanami) | Move names + cooldowns (Root Swarm 16, Defense Response 18, Bud Shot / Special −4 s) and verified SFX `102970184623188`, `103290587422612`, `115026144285429`, `132548164020742`, `107077525770659`, `83883449987100`, `117000088170934`, `76363463402061`, `92699785397200`, `98476421854862`. |
| **Hanami JJS VFX Preset** | TheNoob · [jjsbuilder.com/particle-vfx/hanami-vfx-preset/](https://jjsbuilder.com/particle-vfx/hanami-vfx-preset/) | Decoded plant `Mesh` visuals (`TEXTURE 120135523983185`, mesh IDs `75558328501499`, `138083297868363`, `88920433570197`, `103750917612025`, `85327065912737`, `85618029791241`, `118992833670740`, `98934999195671`, `80801295483616`), particle emitter `TEXTURE 16101308455`, SFX `70368862351097` / `115236945194905`, sage trail `172, 203, 163`. |
| **JJS Skill Builder Variants / Branch guides** | [how-to-make-variants](https://jjsbuilder.com/guides/how-to-make-variants-in-jjs-skill-builder/) · [branch & hit-cancel](https://jjsbuilder.com/guides/jjs-skill-builder-branch-and-hit-cancel-guide/) · [wiki handbook](./17-skill-builder-wiki.md) | Branch hub with native `AIR` / `HOLD` gates, `LOOP HOLD` charge path, use-twice `HOLD FOR` / ready-tag variant grammar, ground/air/hold/double/finisher split. |
| **Overdrive, Pre-Shinjuku, IZSeal, M1 Killer, Sekiro, Scorpion, Spider-Man, Dio** | rows 1–26 above · [Overdrive](https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/) | Already-ported community mechanics reused by editing the shipped Chloē / Vessel / Double or Nothing / Ashborn blocks: Energized Rush confirm & ga3 grab ender, Discharge Barrage grab payoff, Detroit Impact carry, Vector Demolisher blink-grab, Atomic Release debris, Charged Uppercut true-ragdoll launch, Mikiri stomp, Scorpion free hit, Web Trap, time-stop beat. |

**Edited structure:** 4 MELEE (JJS-accurate M1 framework), 24 SKILL =
`3 stances × 4 keys × (base AWK | awakening AWK2)` with `Photosynthesis`
clear-then-SET mode ladder, 1 SPECIAL, 1 AWAKENING (`Disaster Bloom`), 1 CHASE.
Each SKILL keeps the five requested routes: ground (`Active`), aerial (`Air`,
`AIR` Req), hold (`Hold`, `HOLD` Req + `LOOP HOLD`), double tap (`Double`,
per-skill `<Skill>Ready` tag TIME 4 from row's use-twice pattern), and finisher
(`Fin` at Bloom ≥ 4 plus `<Skill> [Air|Hold|Double] Fin` hit-confirm enders).

#07 — Community framework imports (M1 preset, effects, systems)

Source: eleven KLUv codes pasted by the operator (game-exported community
frameworks). Decoded with `lib/klvu.ts`; raw codes kept in `tmp/fw/*.txt`.
These are REAL game exports — field names and values here are ground truth
for anything the wiki/animation-ids pages don't cover.

##1. `m1s.txt` — the JJS-accurate M1 preset (APPLIED to all roster chars)

Four MELEE entries `M1…M4` (default set, anims `[1,13]…[1,16]`, up `[1,17]`,
down `[1,18]`, chase `[1,19]` — confirming tuke10's "default melee" rows).

M1–M3 line (14 nodes):
```
TAG {Set M1, TIME0.7, VALUE "1"|"2"|"3"}      ← combo counter tag
STATE NoM10.34 · NoSprint0.34 · NoJump0.45 · NoDash0.2 · NoBlock0.3
VISUAL Melee Trail (Right/Left Arm, TIME0.34/0.29, EASING Exponential, ALT OPACITY100)
ANIM [1,13|14|15] PREVIEW [0,≈0.33|0.35]
WAIT0.2 · SFX4571259077 SPEED1.1 VOLUME2 END5         ← swing
HITBOX DMG 3|3|4 STUN0.7 SIZE8,8,8 BRANCH"Hit" BRANCH TARGET"Victim" STUN ANIM
HITBOX DMG0 STUN-1 BLOCKABLE:false BRANCH"Blocked" TARGET"nil"   ← block probe
ANIM recovery PREVIEW [0.2,0.33]
```
Branches: **Victim** = hit SFX (8595975878/5458/4357) + white flash
(SIZE0.91 OPACITY0.8 AMOUNT1) + VELO `0,0,8` TIME0.2 (relative);
**Hit** = VELO push + recovery ANIM; **Blocked** = STATE locks
(NoM1/NoSprint/NoJump/NoBlock) + recovery ANIM SPEED0.5.

M4 line = `BRANCH DownSlam / BRANCH Uppercut / BRANCH M4` (context routing).
Each variant: TAG Set M1=4, the5 STATE locks, flash pair, ANIM
(down `1,18` SPEED1.6 / up `1,17` / normal `1,16`), WAIT0.2, swing SFX,
HITBOX DMG4 DEBREE2 (Down: `POSITION 0,-4,4` unblockable, HIT RAGDOLL,
TARGET "Down Victim"; Up/M4: BLOCKABLE, TARGET "Up/M4 Victim"; M4 also
CAN KILL + `BRANCH "M4 Hit"`), STATE Stun + STATE NoM1, recovery ANIM
SPEED0.2–0.23, WAIT0.7–0.8. Victim branches: ragdoll/launch VELOs
(`0,-30,0` RAGDOLL1.2 + TELEPORT `0,-1,0` rot90,0,0; up `0,35,0`; M4
`0,0,50` RAGDOLL0.75) + SFX8595974357. The export also carries a wake-up
**Evasion** minigame (21 cyan flashes + EVGIB + Down/Up/DownSlam Ragdoll
sub-branches) — intentionally trimmed from our import (documented).

Applied per character (`tmp/apply_m1_preset.ts`): anims preserved per kit
(Vessel `[2,20–23]`, others `[1,13–16]`), trail/flash recolored to the
character palette, leading tag checks (Vessel's `King of Curses`), stackers
(Ashborn `Flames`), self-velo, glow, HITCNCL (Cinder Confirm) and existing
branches all preserved. Damage follows the export: **3 /3 /4 +4 finisher**
(was3.5×3+5). Roster additions: the block-probe box is exempted from
`W_HITBOX_NO_DMG` in `lib/validate.ts` (routing box, DMG0 by design).

##2. `rmode.txt` — mode-switch special (SPECIAL entry)
Two `TAG {mode, CHECK}` probes → branches `mode1`/`mode2` which SET the
opposite value + `Billboard` VFX, then a third TAG re-checks. Ready-made
pattern for stance characters (Kairo's switchstep).

##3. `hit.txt` — impact recipe pack (10 SKILLs)
`lightning hit` (Volt: PARTICLE blues `70,180,230 40,100,210` TEXTURE9232398267
+ Clash80,150,200 + Screen Color + Shake Light + HighlightCore — note
`HighlightCore` is NOT in our47-effect list, don't import it),
`block brake`, `fire hit` (Shake Light + Light255,120,30 + orange PARTICLEs),
`hevy hit` (white burst PARTICLE10365551141 + Glow), `sword hit`
(TEXTURE7814053668 spin + dark-red + Glow150,60,60), `hevy hit2`.

##4. `wind.txt` — mobility VFX pack (7 SKILLs)
`speed wind1–4/6`, `gravity`, `speed smoke` — VISUAL `Mesh`/`Beam` with
Roblox mesh-id AMOUNTs + `PARTICLE` nodes; also the only source so far for
LOOP + Field of View + Shake Light camera work.

##5–7. `fire1/2/3.txt` — fire VFX pack (8+6+2 SKILLs)
`burn` finisher recipe (SFX + Flames ×3 layered `100,50,20`/`255,120,50`/
black + Glow black), `flame hands` (per-arm PARTICLEs, blue variant branch),
`fire aura` (full-body PARTICLE web + Light255,150,50), `death smoke`,
`black tales fire`, `fire arms` (Divergent-Fist-shaped, "recolored df2"),
`frie blast`, `lava fountain` (PROJECTILE-bound particles), `flame ground`
(PROJECTILE tag anchor + ground PARTICLEs), `firball`.

##8. `blood1.txt` — blood VFX pack (9 SKILLs)
`blood1` sharp TEXTURE16668936898 `130,0,0 90,0,0` + fog241576804 +
spray4509687978; `blood2/3` variants (fog/pinning).

##9. `parry.txt` — counter/parry VFX (4 SKILLs)
Spark TEXTURE10536326678 + Energy Sparks `255,200,170`/`255,70,10` +
Screen Color + VELO `0,0,-15` FADE + SFX94049619152893 + ANIM `[22,3]`;
blue/gold variant (`180,200,255 255,160,50`); `sword parry` full sequence
(ANIM `[13,26]` → SFX71137951770600 → loop → riposte ANIM).

##10. `bar.txt` — billboard charge-bar state machine (5 entries)
`bar-value` TAG + `barchange` check chain → per-level `Billboard` textures,
overflow/underflow clamps, `start` loop. Reusable for awakening/charge meters.

##11. `usetwice.txt` — press-twice skill window (1 entry)
`TAG {check, TIME0.3, CHECK → "2. ability"}` at line start; normal cast ends
by SETting `check=1` for0.3s; second press inside the window takes the
branch (the "second move" SETs its own tag + SETCD). This is how the game
builds Divergent Fist's Black Flash / Manji Kick's forced kick variants.

### Import status
- **M1 preset + per-character impact effects: APPLIED** (all6 characters,
  `npm test`57/57,0 errors/0 warnings/zero W_ANIM_CUT).
- Effects wired into M1s: fire PARTICLE (Ashborn), Energy Sparks
  (Frostbound), lightning PARTICLE (Volt), sword-spin PARTICLE (Kairo),
  heavy-hit PARTICLE (Honored One), blood PARTICLE (Vessel) — inline after
  the probe box + again in the Victim branch (game-side), flash recolored
  per character.
- Not yet applied (candidates for next passes): rmode → Kairo stances,
  usetwice → Divergent Fist/Manji Kick second-press, bar → awakening meter,
  wind/fire/blood/parry recipes into the respective skills' finishers.

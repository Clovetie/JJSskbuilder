# 12 — Dio Brando, decoded (Depozz) + chunked-fetch forensics

Third community kit decoded with our own lib — the first **17-entry** document and the
first to carry SPAWN/DEATH entries, a CHASE-slot Dash, and a full awakening rotation.
Source: `jjsbuilder.com/moveset-codes/dio-brando-jjs-moveset-code-depozz`
(Depozz Shenanigans · Switcher base · 963 copies · updated 2026-11-10). The code string
spans **8 page chunks** (56,556 B base64 → 42,417 B zstd → 559,009 B JSON).

## Entry inventory (17)

| # | Name | Slot | KEY | CD | Lines | Tooltip | Branches |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | SPAWN | SKILL | 1 | 1 | 13 | — | `awk, sfx, aura, hhhyh, gg, pose, base` (7) |
| 2 | DEATH | SKILL | 1 | 1 | 13 | — | — |
| — | M1 / M2 / M3 | MELEE | — | — | 2 each | — | `hit2, melee, hit, knife, awk, khit` (6) |
| — | M4 | MELEE | — | — | 7 | — | **21** (`miss/normal/knife/slam/up/down × awk…`) |
| — | Dash | **CHASE** | — | 6 | 35 | — | `awk, land, hit, miss, hit2` |
| 1 | World Barrage | SKILL | 1 | 16 | 66 | — | `hit2, stand, ss, hit` |
| 2 | Space Ripper | SKILL | 2 | 20 | 29 | — | `hit` |
| 3 | Brutal Arsenal | SKILL | 3 | 14 | 2 | **JUMP** | `air, cancel, cc, hit, ga, normal, hit2` |
| 4 | Blood Impale | SKILL | 4 | 24 | 16 | — | `ga, hit` |
| — | Teleport | **SPECIAL** | — | 10 | 2 | — | `normal, awkv, again, hit, knife, stand, awk, airr` (8) |
| — | Greatest High | **AWAKENING** | — | — | 14 (dur **60**, delay 1) | — | `con2, con, pp, aura` |
| 1 | World Rampage | SKILL | 1 | 18 | 74 | — | `hit2, ga, hit` (AWK2 — base-hidden) |
| 2 | Blood Absorption | SKILL | 2 | 24 | 17 | **HEAL** | `ga, fin, hit` (AWK2) |
| 3 | "Road Roller!" | SKILL | 3 | 35 | 33 | — | `land, hit, road, alo, debre` (AWK2) |
| 4 | The World: Time Stop | SKILL | 4 | 40 | 93 | **-40% ULT** | `hitw, hit` (AWK2) |

Readings:

- **Spawn/death entries are ordinary `K_NAME: "SKILL"` entries identified by `NAME`
  (`SPAWN` / `DEATH`), both `KEY: 1`, `COOLDOWN: 1`.** SPAWN is branch-driven — its
  default line is a BRANCH dispatcher over 7 labels (aura/pose effects run off
  `base`), so "what happens on spawn" lives entirely in `Branch`. DEATH has **no
  branches** and instead carries the **`USEONDEATH` prop** — first community
  confirmation of the arayashiki-documented key (docs 11 §hide-prop table).
- **`TOOL TIP` is a usage hint, not flavor text**: `JUMP` ( Brutal Arsenal is the
  jump-canceled variant), `HEAL` (Blood Absorption), `-40% ULT` (Time Stop shaves the
  awakening bar — also visible as entry-level `extra: { "TOOL TIP": … }`).
- **Slot discipline**: base rotation skills carry `AWK` (hidden in awakening),
  awakening rotation carries `AWK2` (hidden in base) — the hide-pair does 100% of the
  mode swap; no `Branch Req` tricks needed for visibility.
- `Dash` (CHASE, cd 6) and `Teleport` (SPECIAL, cd 10) confirm our slot model:
  chase entries get COOLDOWN, no KEY; melee gets neither.

## Time Stop recipe (93 lines)

`hit` branch: `STATE Stun VALUE 1 TIME 9` + `STATE DirectionLock VALUE 1 TIME 9` →
Overlay visuals → then a **7× pulse loop** of `WAIT 1` → `SFX 70471993666846` →
`VISUAL Overlay/Shake Heavy` pairs (screen flicker while the world is frozen), closing
with two one-shot SFX (`130196490801655`, `4748344579`). `hitw` holds a single
Overlay. The kit implements "time stop" as **stun + direction-lock + overlay pulses** —
no new mechanics, all catalog blocks.

## Corpus statistics (vs docs 11)

- Kinds: `VISUAL×467 PARTICLE×272 WAIT×165 SFX×151 STATE×85 HITBOX×61 ANIM×60
  VELO×41 BRANCH×34 LOOP×26 TAG×12 PROJECTILE×10 SKILL×10 HITCNCL×6 SETCD×3
  HPGIB×3 TELEPORT×2 GRAB×2 ULTGIB×1` — `TAG`, `SKILL`, `SETCD` all exist in our
  32-block catalog (no new kinds).
- Props seen: `USE, DMG, NOSTUN, NOCANCEL, AWK, AWK2, REP, REP2, INV, KNOCK,
  USEONDEATH` — **zero unknown keys** across all three kits.
- Branch `Req` keys: `FLIP`, `K_NAME` (SPAWN's `awk` branch: `[{FLIP:false,
  K_NAME:"ULT"}]` — the awakening-state gate, same shape as Meguna's `「SWITCH」`).
- `LOOP AMOUNT` ships as a **typed value** `{m:null, t:"numeric", v:"inf"}` (SPAWN's
  aura loop) — not a bare number; keep whatever shape arrives.

### Catalog gaps (updated)

| Gap | Seen in | Status |
| --- | --- | --- |
| `STATE: DirectionLock` | yuji ×3, **Dio ×6** | in wiki's 28-option list (docs08), not in `STATES` (6) — document, don't patch |
| `STATE: NoSprint` ×12, `STATE: NoJump` ×14 | **Dio** | same: wiki-listed, `STATES`-absent |
| `ANIM_USE` out of `ANIMS` | yuji 8 pairs; **Dio 17 pairs**: `[24,3] [1,14] [2,23] [22,10] [9,1] [13,17] [13,5] [19,1] [17,6] [2,10] [12,2] [4,2] [7,13] [2,7] [15,5] [2,13] [6,22]` | **implemented this pass: `W_ANIM_USE_UNK`** |
| Awakening `DURATION: 1e44` (Meguna) | vs Dio's sane **60 s** | **implemented this pass: clamp on import** |
| Game-only node fields (PARTICLE ×24, VISUAL ×11, PROJECTILE ×14, HITBOX `SINGLE TARGET`/`CAN KILL`, TELEPORT `IGNORE WALLS`) | all kits | documented in docs03/08; kept def-less in `blocks.ts` |

## Validator pass (our rules vs the kit)

`validateSkills` on the decoded kit: **21 errors, 79 warnings** —
`E_WAIT_NAN`×10 (WAIT TIME missing/non-numeric), `E_ANIM_NO_USE`×5 (bare ANIM nodes
in `pose`/`con` branches), `E_VISUAL_BAD_COLOR`×4 (`"2255, 255, 0"` — a channel-typo
the kit actually ships), `E_EMPTY_BRANCH`×1 (`hhhyh`), `E_BRANCH_MISSING`×1 (TAG →
`nil`), plus 35× `W_ANIM_USE_UNK`. The site's "Import structure checked" is shallower
than our validator: community kits carry real defects (colors > 255) that the game
presumably clamps or ignores at runtime.

## Forensics: decoding an 8-chunk code (methodology)

`fetch_page` splits the **whole page** into ~8,000-char slices; the code portion of
each slice is extracted and concatenated (`tmp/dio_parts/p0–p7` →
`tmp/community_codes/dio-brando.txt`). One earlier-session transcription had a single
case-flipped character (`Y` for `y` at p3 offset 3296) and the symptoms were treacherous:

- base64 length stayed valid → **zstd decompressed without error** (the frame has no
  content checksum);
- output was *mostly* perfect JSON, with **structured-looking garbage** scattered from
  ~27 % onward: `false,"` → `_USE":[` (358 hits), two invalid escapes, one mangled
  `0":[` — all artifacts of zstd sequence-history copies re-reading shifted bits, not
  real data. (`_USE` nearly became a "new format" theory before the re-fetch disproved
  it — yuji/meguna have **zero** non-ANIM `_USE`.)
- Repair: re-fetch the suspect chunk, byte-diff against the saved part, replace it →
  decode clean on the first rebuild. **Rule: when decode output looks structurally
  wrong, re-fetch-and-diff chunk by chunk before believing any of it.** A wrong chunk
  also fails differently when truncation is real: `Zstandard decompression failed`.

## Recommendations (docs 11 follow-ups — shipped with this doc)

3. **`W_ANIM_USE_UNK`** — `ANIM_USE` pairs outside the curated `ANIMS` reference now
   warn (format errors still `W_ANIM_BAD_USE`; membership is advisory — the full
   515-id catalog lives at jjsskillbuilder.com/animation-ids).
4. **Awakening duration clamp** — `parseEntry` clamps AWAKENING `DURATION` to
   `[0, 3600]` s (non-finite → 0): Meguna's `1e44` becomes 3600, Dio's 60 passes
   through untouched; round-trip stable after the first encode.

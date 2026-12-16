# 13 — Overdrive, decoded (and the missing-char forensics)

**Source:** https://jjsbuilder.com/moveset-codes/overdrive-jjs-moveset-code-depozz/ —
Depozz Shenanigans with @1Moises, base **Vessel**, 537 copies, updated 2026-11-10,
showcase https://www.youtube.com/watch?v=lzRv3EcKEpY. **13 page chunks**, code =
**97,140** base64 chars after repair (was 97,139), decodes to **16 entries**
(`tmp/community_codes/overdrive.txt`, parts `tmp/overdrive_parts/o0–o12`).

Kit summary from the page: Gama Punch, Charged Uppercut, Discharge Barrage, Energy
Stomp + the **Overdrive** awakening (Detroit Impact, Vector Demolisher, Energized
Rush, Atomic Release) + custom M1s, Dash and the Charge special.

## Forensics II: the missing character (new failure mode)

Dio (docs 12) failed with a **substituted** base64 char: zstd passed (no checksum),
JSON came out with structured garbage. Overdrive failed differently:

```
FAIL: Zstandard decompression failed — most often a truncated paste
```

**A hard structural failure** — zstd itself refused the stream. The repair path
(new tools, all in `tmp/`):

1. **Length audit vs the chunk law.** `fetch_page` slices the whole page at ~8,000
   chars; every pure-code part must therefore be exactly 8,000. `o1, o2, o4–o11` = 8,000;
   **`o3` = 7,999** — one char short. That anomaly was the fingerprint: the defect
   sits inside chunk 3's span (raw page `[24000, 32000)` → code `[23174, 31174)`).
2. **Re-fetch-and-diff exonerated transcription.** Fresh fetches of chunks 0–4 were
   byte-identical to the saved parts (`o0ref`–`o4ref`, diffs all `IDENTICAL`). So the
   defect was **not** my copying — it is stable in the served page (display/pipeline
   side), which also means **re-fetching can never reveal it** (rule from docs 12
   needs this amendment: re-fetch-and-diff finds *transcription* errors only; a
   defect present in both fetches needs a different oracle).
3. **Prefix binary-search localization.** Node's `zstdDecompressSync` *tolerates*
   truncated prefixes, so decoding `buf[0..L]` for growing `L` locates where the
   structure first breaks: last OK byte **27,207**, first error **27,208** → base64
   char ≈ **36,276**. (Monotonic — verified by dense sampling, not just one bisection.)
4. **Seam scan.** Insert any char / delete one char at each of the 4 seams before the
   error point (7174, 15174, 23174, 31173) → no candidate makes zstd pass. Not a seam.
5. **Brute-force reinsertion.** `tmp/overdrive_scan.js`: for every position in the
   chunk-3 span × all 64 base64 chars, insert and test `zstd + JSON.parse`, using a
   table-driven decoder that self-tests against `Buffer.from` (~1,100 probes/s; the
   naive `slice+Buffer.from` loop manages only ~250/s and dies of GC churn).
   **HIT: insert `t` at position 30,788** (o3 offset 7,614) — one single probe of
   512K passes zstd *and* JSON. Rebuild → `decode_check` **OK, 16 entries**, length
   97,140 ≡ 0 (matching Dio's convention).

**Lessons.** (a) A single *deleted* char breaks zstd outright; a single *wrong* char
usually doesn't — same root cause (one bad char), two very different symptoms.
(b) Part length vs the 8,000-chunk law is the cheapest detector — always audit it
first. (c) "Fresh fetch == saved part" proves nothing when both carry a stable
display-side defect; only an independent oracle (zstd/JSON) can adjudicate. (d) The
zstd frame's lack of checksum cuts both ways: it tolerates substitutions (Dio) but
also lets prefix-bisection pinpoint where structure first breaks.

## Entry inventory (16)

| # | Name | Slot | cd | lines | Tooltip | Notable |
|---|------|------|----|-------|---------|---------|
| — | M1 / M2 / M3 | MELEE | — | 11 | — | branches `target\|awk\|awktarget\|.` (a literal `.` branch) |
| — | M4 | MELEE | — | 17 | — | `uptar`, `ga2`, `targets`, `.` |
| — | Dash | CHASE | 6 | 38 | — | `targtsair`, `dasv` (sic) |
| — | Charge | SPECIAL | 25 | 2 | — | `NOSTUN`; input-combo grammar: `A\|B\|C\|R\|RA\|COM\|esqs\|tp\|ga\|target…` |
| 1 | SPAWN | SKILL | 0 | 31 | — | `add=true`, props `USE,AWK,NOCANCEL,AWK2,NOSTUN` |
| 1 | Gama Punch | SKILL | 23 | 33 | FINISHER | `finish` branch |
| 2 | Charged Uppercut | SKILL | 18 | 29 | SPECIAL | empty dev branch `kjnqdjk` |
| 3 | Discharge Barrage | SKILL | 25 | 13 | — | `VFX/VFX2/FIN` |
| 4 | Energy Stomp | SKILL | 23 | 31 | FINISHER | `debre/debre2/land/air` |
| — | Overdrive | AWAKENING | — | 13 | — | **dur 80 s**, delay 0, `NOCANCEL,INV,KNOCK`; `walk\|rain\|cc\|aura` |
| 1 | Detroit Impact | SKILL | 30 | 11 | — | `pact`, `dash` |
| 2 | Vector Demolisher | SKILL | 30 | 6 | TARGET | **trailing space in the name** (`"Vector Demolisher "`) |
| 3 | Energized Rush | SKILL | 30 | 30 | — | `tyty` (sic) |
| 4 | Atomic Release | SKILL | 60 | 9 | — | `test\|stun\|stun2\|impact` |

Reading notes:

- **`add=true` on SPAWN** (the only entry with it) + `USE` — same spawn-gate pattern
  as Dio's SPAWN/DEATH pair, without the `USEONDEATH` half.
- **Tooltips are usage hints**, consistent with docs 12: `FINISHER` / `SPECIAL` /
  `TARGET` tell the player how to spend the move.
- **Charge = a charge/input special**: the `A…C / R / RA / COM / esqs` branches are a
  button-combo state machine, not hit branches — the only kit in the corpus with one.
- **Awakening duration spread across the corpus now:** Meguna 3600 (clamped from
  1e44), Dio 60, Overdrive **80** — all pass `clampAwkDuration` untouched.
- Dev-noise branch names are back (`kjnqdjk`, `tyty`, `test`, `dasv`): a reminder that
  branch names are free text and validators should only judge emptiness/usage
  (`E_EMPTY_BRANCH` fires twice here — `Charge.target2`, `Charged Uppercut.kjnqdjk`).

## Catalog status

- **ANIM:** 40 uncataloged `ANIM_USE` pairs → `W_ANIM_USE_UNK` × **56** (shipped in
  docs 12 rec 3) — this kit is the second heavy hitter after Dio (×35).
- **States beyond the 6-list:** `NoJump×10, NoSprint×2, JumpMultiplier×2 (new),
  DirectionLock×16, Cancel×1 (new)` — `JumpMultiplier` and `Cancel` join the
  documented-but-uncataloged state set (no code change: we validate states only
  against their own enum, not a whitelist).
- **Req keys:** `FLIP, K_NAME` + **`AMOUNT`** (new at Req level — seen in a counter/
  grab gate). `Req` is a generic passthrough in `klvu.ts`, so it round-trips losslessly.
- **Kinds:** all 20 known (`COUNTER×2` and `SPECIAL×1` are already in `blocks.ts`'s
  32-block inventory).
- **Effects:** none outside the 47-list (unlike Meguna's `HighlightCore`).

## Validator pass (as shipped, docs 12 tooling)

```
ok=false entries=16 errors=9 warnings=116
ERR: E_ANIM_NO_USE×7  E_EMPTY_BRANCH×2
WRN: W_ANIM_USE_UNK×56 W_ANIM_CUT×27 W_HITBOX_NO_STUN×13 W_STUN_GAP×4
     W_LOOP_NOOP×4 W_HITBOX_NO_DMG×3 W_ANIM_BAD_SPEED×2 W_LOOP_OVERREACH×2
     E_DUPLICATE_KEY×2 (warning severity) W_BRANCH_SPACES×1 W_ZERO_COOLDOWN×1
     W_VELO_ZERO×1
```

Errors, all pre-existing rules: `E_ANIM_NO_USE` on M4.`targets`, Dash.`air`,
SPAWN, Overdrive.`walk`×2, Overdrive.`rain`, Energized Rush.`ga2`; `E_EMPTY_BRANCH`
on Charge.`target2` and Charged Uppercut.`kjnqdjk`. Community kits remain noisier
than ours by construction — no new rules were needed this cycle (every firing rule
already exists; `W_ANIM_USE_UNK` and the AWK clamp from docs 12 both proved their
worth here).

## Corpus scoreboard

| Kit | Chunks | Entries | Failure mode | Fix |
|-----|--------|---------|--------------|-----|
| Dio Brando | 8 | 17 | substitution (zstd passes, JSON garbage) | re-fetch & byte-diff (docs 12) |
| Meguna move-swap | 2 | 5 | — (clean) | — |
| Yuji black flashes | 2 | 3 | — (clean) | — |
| **Overdrive** | **13** | **16** | **deletion (zstd fails)** | **length audit + prefix bisection + brute-force reinsertion** |

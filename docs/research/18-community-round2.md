# 18 — Community round 2: Kenjaku, Choso & the Meguna swap, decoded

Three more public jjsbuilder.com kits fetched, byte-verified, decoded with our
own `decodeCode`, dumped and linted: a **visuals-only asset library** (Kenjaku),
a **full playable WIP moveset** (Choso), and the **SWITCH/awakening template**
(Meguna Move Swap). Together they add the entry-schema facts we were missing,
grow the `RUN IN SERVER` corpus to five kits, and give us three import-lint
baselines for community code.

Sources: full URLs and retrieval dates in [SOURCES](./SOURCES.md) (rows 29–31).
All decoding used `lib/klvu.ts` — never a hand decoder. Probes live in
`tmp/` (gitignored): `zstd_locate.ts` (frame walker + FCS oracle + prefix probe),
`dump_kit.ts` (entry/branch/event dump), `profile_kit.ts` (per-kind field profile
vs `BLOCKS`), `validate_code.ts` (lint over a KLUv file).

## 1. Capture pipeline (reusable recipe)

Detail pages embed the whole `KLUv/…` string in one ``` fence, split across
`fetch_page` chunks. Fetch every chunk (they report `totalChunks`), strip each
page's prose, concatenate in order, then verify:

```
charset ⊆ base64, len % 4 == 0   →  structure walk (frame/blocks end exactly)
                                 →  FULL DECODE with FCS cross-check
```

| Kit | Fence split (code chars) | Total b64 | FCS content | Result |
|---|---|---|---|---|
| Kenjaku VFX pack | 7,336 / 8,000 / 4,244 | 19,580 | 132,439 | **FULL DECODE OK** (after 1 substitution repair) |
| Choso Kamo WIP | 7,363 / 8,000 ×6 / 4,877 | 60,240 | 603,712 | **FULL DECODE OK** first try |
| Meguna Move Swap | single chunk | 1,288 | 2,547 | **FULL DECODE OK** first try |

FCS gotcha: a 1- or 2-byte FCS field stores `contentSize − 256`
(`zstd_locate.ts` applies it) — a raw `readUInt16LE` looks like a mismatch
(2,291 vs 2,547) even on an intact frame.

**Forensics notes:**

- The top decode-failure risk is a transcription typo when copying chunks into
  files (Kenjaku's first attempt failed exactly that way: one substituted base64
  char at position 2,526 of the middle chunk (index 1). Recipe:
  `zstd_locate.ts` frame-walk says
  *complete copy* (substitution, not truncation) → FCS mismatch → prefix probe
  localizes the corrupt block → `cmp` old-vs-fresh refetch of that chunk →
  rewrite only the bad part → decode passes with the untouched parts.
- **Prefix probes only mean something when the full decode also fails.** A
  truncated-but-intact frame carries the full FCS, so node's zstd rejects the
  short probe with `Data corruption detected` even though the real copy is fine
  (Choso's probes fail on both tested prefixes while the full decode succeeds).
  Probe verdicts are advisory; the oracle is `FULL DECODE == FCS`.
- `node:zlib` on Node 22.22.3 ships `zstdDecompressSync`/`zstdCompressSync`;
  no system `zstd` CLI, no python `zstandard` in this sandbox.

## 2. Kit A — Kenjaku VFX Mesh Pack (visuals only)

Creator @Joedajester (YouTube `ZaLyMf3Zuz8`), updated 2026-12-04, 351 copies.
**Not a moveset** — a merge-in asset pack: 5 entries, every one `K_NAME=SKILL`,
`KEY=1`, `COOLDOWN=0` (hence `E_DUPLICATE_KEY` ×4 — expected for a library), and
branch targets that deliberately dangle (`nil`, `Hit`, `Fhit`) because the pack is
meant to be pasted into a real kit.

| Entry | Line len | Branches | Notes |
|---|---|---|---|
| Shadows vfx | 87 | explode | `Prop {AWK:true}` — first non-`[]` Prop seen on a community *entry* |
| Meshes | 0 | 4 (named) | pure branch library, empty main Line (`E_EMPTY_LINE`) |
| m1 vfx and sfx | 9 | — | |
| domain | 1 | Domain, PrHit | dangling `nil`/`Hit`/`Fhit` targets |
| shadow vfx | 37 | — | |

Events: **285** — `PARTICLE:130 VISUAL:74 TAG:21 SFX:17 WAIT:14 HITBOX:7
STATE:6 VELO:5 ANIM:3 BRANCH:3 SKILL:2 LOOP:2 ULTGIB:1`.
Lint baseline: **6 errors / 73 warnings** —
`E_WAIT_NAN, E_EMPTY_BRANCH, E_EMPTY_LINE, E_BRANCH_MISSING×3` +
`W_UNKNOWN_FIELD×34 (= RUN IN SERVER), W_TAG_NOOP×20, W_ZERO_COOLDOWN×5,
E_DUPLICATE_KEY×4, W_HITBOX_NO_DMG×3, W_ANIM_USE_UNK×2, W_STUN_GAP×2,
W_BRANCH_SPACES×1, W_HITBOX_NO_STUN×1, W_ANIM_CUT×1`.

The page footer is a **Sound-ID table** (usable by any builder): Black Flash Hit
`12764933067`, Impact1 `91186117342` (already in our corpus as an external
community sound — docs 15), M1 Swing `4571259077`, M1 Hit `8595975878`, Domain
Open `3059775781`, Red Explode `3059775624`, Lapse Blue Pull `411286671`,
Dash `4909206080`, Ground Impact `7093763783`. Related-kit links on the page:
`kenjaku-jjs-moveset`, `geto-kenjaku-moveset-code`, `jjs-kenjaku`, `kenjaku`
(Ten Shadows), `kid-goku-jjs-moveset-code`, `corvusyt-jjs-vfx-mesh-pack-code`.

## 3. Kit B — Choso Kamo [WIP]

Remix of a Meguna original, user submission, updated 2026-11-21, 365 copies.
A full playable kit in progress: **15 entries, 1,327 events**.

Entry kinds beyond `SKILL` (all firsts for our corpus of decoded kits):

| K_NAME | Count | Entries | Entry-level fields present |
|---|---|---|---|
| SKILL | 9 | Piercing Blood, Flowing Red Scale, Supernova, Fure Of the Blood, Excorsism, `2`, `3`, `4`, SPAWN | `NAME, K_NAME, KEY, COOLDOWN, ADD` (+ `TOOL TIP` on all but SPAWN) |
| SPECIAL | 1 | Blood Mark | `NAME, K_NAME, COOLDOWN` (no KEY/ADD) |
| CHASE | 1 | Dash | `NAME, K_NAME, COOLDOWN` |
| MELEE | 4 | `1`,`2`,`3`,`4` (the M1 chain) | `NAME, K_NAME` only — no KEY/COOLDOWN/ADD |

- **`TOOL TIP` is free text** (8 entries): `HOLD`, `SPECIAL`, `PLACEHOLDER`
  ×2, `Drains ult` — an authoring hint channel our roster schema doesn't model
  yet.
- **`Prop` keys seen on entries**: `AWK`, `AWK2`, `VAR` (values `Bleed`,
  `Twice`, `""`), `NOSTUN`, `NOCANCEL`, `USE`. `Excorsism` carries
  `{VAR:"Bleed", AWK2:true}`; `3` carries `{NOSTUN:true, AWK2:true}`.
- **SPAWN passive**: `Req [{K_NAME:"DUR"}]`, `Prop {NOCANCEL, USE, NOSTUN}`,
  branches Check/Special/B. Check/Blood.
- Skill cooldowns 12–27 s; `2`/`4` are `PLACEHOLDER` slots (WIP markers);
  `Blood Mark` has `COOLDOWN 15` and three dangling `nil` TAG targets.
- **MELEE branch labels are Portuguese** (`P.Alvo`, `A.Alvo`, `P.Usuário`,
  `Padrão`, `Downslam`, `Uppercut`, `D. Erro`, `U. Erro`…) — original-author
  residue; branch labels are cosmetic but must be kept verbatim for round-trips.
- Events by kind: `VISUAL:359 PARTICLE:282 WAIT:135 SFX:148 ANIM:93 STATE:80
  TAG:64 VELO:53 HITBOX:37 BRANCH:32 SKILL:14 HPGIB:5 HITCNCL:5 LOOP:4
  LOOK:3 SPECIAL:3 GRAB:3 COUNTER:2 PROJECTILE:1 SETMELEE:1 SETCD:1
  TELEPORT:1 ULTGIB:1`.
- Lint baseline: **14 errors / 239 warnings** —
  `E_BRANCH_MISSING×12` (TAG CHECK → `OnWakeUp` ×5, `nil` ×5, `H. Chase`,
  `P. Acerto` HITCNCL, …) + `E_EMPTY_BRANCH×2` (empty `Hold`/`Hit` targets);
  `W_ANIM_USE_UNK×86, W_UNKNOWN_FIELD×74 (= RUN IN SERVER), W_ANIM_CUT×32,
  W_TAG_NOOP×21, W_VISUAL_UNKNOWN_EFFECT×7, W_STUN_GAP×6, W_HITBOX_NO_DMG×6,
  W_VISUAL_ZERO_SIZE×3, W_HITBOX_NO_STUN×1, W_VELO_ZERO×1,
  E_DUPLICATE_KEY×1, W_ZERO_COOLDOWN×1 (SPAWN)`.
- Page footer Sound IDs: Piercing Blood Startup `9125615451`, Clap
  `18259558246`, Fire `124532419231032`, Hit `4086202171`, Convergence
  `2227416952`, Blood Burst `3739364168`, Flowing Red Scale Startup
  `16773286492`, Rush `3084314259` (site links to 59 Choso sounds total).

## 4. Kit C — Meguna Move Swap (AzureContent)

Single-chunk page (1,288 b64 chars → 2,547 bytes), updated 2026-12-04, 327
copies. A **template kit**, not a full moveset: 5 entries, 13 events, and the
first `AWAKENING` entry in any of our decoded kits. **Lint: `ok=true` —
0 errors / 6 warnings** (`W_ZERO_COOLDOWN×3, W_VISUAL_UNKNOWN_EFFECT×2
(= HighlightCore, known gap since docs 11), E_DUPLICATE_KEY×1`).

| Entry | K_NAME | KEY/CD | Prop / fields | What it demonstrates |
|---|---|---|---|---|
| shadows | SKILL | 1 / 0 | `{AWK:true}` | `SKILL` event `MOVE:"Great Serpent"` — the **move-swap** mechanism: override a base move by name |
| shrine | SKILL | 1 / 0 | `{AWK2:true}` | `MOVE:"Dismantle"` (second swap slot) |
| 「SWITCH」 | SKILL | 5 / 5 | TIP `AWK` | the awakening-switch skill: BRANCH→`na`, WAIT 0.1, two `ULTGIB` |
| Unnamed | SKILL | 1 / 0 | `{USE, AWK, NOSTUN, AWK2, NOCANCEL}` | kitchen-sink Prop; `ULTGIB AMOUNT 999` |
| switch | **AWAKENING** | — | `DURATION 1e+44`, `DELAY 0`, `COLOR "100,0,0 0,0,0"` | awakening entry: its `Line` plays the transition visuals (`VISUAL Cancel` with `VISUAL TAG "wheel"`, then `HighlightCore` fade `100,0,0 → 0,0,0`, TIME 3, Exponential Out) |

New data shapes:

- **Entry kind `AWAKENING`** with entry-level `DURATION`, `DELAY`, `COLOR`
  (a start/end color pair) — these three keys ride only on the AWAKENING entry.
  `DURATION 1e+44` is the "effectively infinite" awakening window.
- **Typed values**: `ULTGIB AMOUNT` appears as
  `{"m":null,"t":"numeric","v":"-inf"}` / `{"m":null,"t":"numeric","v":"inf"}`
  alongside the plain-number form (`999`). The `t`/`v` wrapper is how the game
  stores what JSON cannot (±Infinity) — importer/validator must accept both
  shapes, and `m` may be a modifier slot (null here).
- `TOOL TIP` here is `AWK` on the SWITCH skill — a gate hint, consistent with
  Choso's free-text tips.

## 5. Cross-kit findings

1. **`RUN IN SERVER` (PARTICLE) corpus: now 5 kits / 489 nodes** —
   Dio ×99, Overdrive ×278, yuji ×4 (docs 15), **Kenjaku ×34, Choso ×74**
   (the docs-15 four-kit corpus also includes Meguna, which has zero).
   It is the *only* field in any of the three new kits outside `BLOCKS`
   (`profile_kit.ts` novel-field diff: everything else matches). Two more
   independent community authors emit it, which weighs toward "legacy key the
   runtime accepts" over one author's typo — still open for an in-game A/B
   (docs 15, open question 1). It accounts for the validator's
   `W_UNKNOWN_FIELD` counts exactly (34/74).
2. **Entry schema is richer than our K_NAME=SKILL assumption**: community
   KluvDoc entries use `SKILL / SPECIAL / CHASE / MELEE / AWAKENING` as entry
   kinds; only skills carry `KEY`; `COOLDOWN` appears on 11/15 Choso entries;
   `TOOL TIP` and `ADD` ride along; `DURATION/DELAY/COLOR` belong to the
   AWAKENING entry. Worth mirroring on import so round-trips keep them.
   `ULTGIB.AMOUNT` needs a number | typed-object union.
3. **Validation profiles for community imports** (all pre-existing categories,
   zero new lint codes needed):

   | Kit | Errors | Warnings | Dominant warnings |
   |---|---|---|---|
   | Kenjaku (library) | 6 | 73 | RUN IN SERVER, TAG_NOOP, ZERO_COOLDOWN, DUP_KEY |
   | Choso (playable WIP) | 14 | 239 | ANIM_USE_UNK×86, RUN IN SERVER, ANIM_CUT×32 |
   | Meguna swap (template) | 0 | 6 | ZERO_COOLDOWN, HighlightCore |
   | (docs 15: Meguna / Overdrive / yuji / Dio) | 0 / 2 / 5 / 16 | — | — |

4. **`W_ANIM_USE_UNK` ×86 on one kit** — Choso uses animation indices far
   outside our 25-set `ANIM_SETS` catalog (game has ≥26; docs 6/14). Community
   kits are the best source of *new* ANIM rows: harvest them into
   `lib/gamedata.ts` when an index shows up repeatedly.
5. **`W_VISUAL_UNKNOWN_EFFECT`** — same story for `VISUAL_EFFECTS` (48 in
   our catalog): Choso ×7 (`HighlightCore` ×6, **`HighlightFocus`** ×1 — the
   latter a gap docs 11 never saw), Meguna swap ×2 (`HighlightCore`, the gap
   docs 11 logged); any repeated unknown effect name on the hub is a
   candidate addition.
6. **Merge-in library kits are a first-class community pattern** (Kenjaku):
   duplicated keys, zero cooldowns, dangling branch targets are *by design*,
   not lint debt. Our import guidance should say so.

## 6. Leads still open (hub page 1 of 12, 267 kits)

- `code-dessert-dots-ryu-ishigori-jjs-skill-builder` + the NPC-converted
  variant `community-1433a0b4-…` — True Cannon kit, two versions to compare.
- `community-76e0f262-…` — IDK Sukuna (Vessel).
- `unlicensed-robot` (UNLICENSED ROBOT) — Puppet Master base.
- `corvusyt-jjs-vfx-mesh-pack-code` — second VFX pack, direct comparison with
  Kenjaku's patterns.

## Open questions (carried + new)

1. `RUN IN SERVER` — typo or legacy key? Now 489 nodes across 5 kits; in-game
   A/B still pending (docs 15 Q1).
2. Should the roster/importer model `TOOL TIP`, entry
   `MELEE`/`CHASE`/`SPECIAL`/`AWAKENING` kinds (+ `DURATION/DELAY/COLOR`),
   `Prop.VAR`, and the typed `ULTGIB AMOUNT` union? (Round-trip fidelity vs.
   schema bloat.)
3. Are `PLACEHOLDER`-tipped skills a community convention for WIP slots, or
   just this author?

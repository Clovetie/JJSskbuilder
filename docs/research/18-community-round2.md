# 18 — Community round 2: Kenjaku, Choso, Meguna swap, Dot's Ryu, IDK Sukuna, UNLICENSED ROBOT, CorvusYT, Byb's Shinjuku Gojo, Kiryu Kazuma, Byb's Yuji WIP, M1 Killer, Loki, 16F sukuna, Rose's 15F, 15-Finger Sukuna, yuji black flashes, Honored vessel, Yuji itadori v2.5, Meguna(shadow vessel), Space's Meguna (WIP), Spider-Man, Ferv´s Particle Library, High Quality Yuka Okkotsu, Meguna Ten Shadows, Meguna/Heian Sukuna & nunyaboi's Meguna & devstrike meguna & IZSeal's Heian Sukuna & Pre-Shinjuku Sukuna, decoded

Twenty-nine more public jjsbuilder.com kits fetched, byte-verified, decoded with our
own `decodeCode`, dumped and linted: a **visuals-only asset library** (Kenjaku),
a **full playable WIP moveset** (Choso), the **SWITCH/awakening template**
(Meguna Move Swap), a **full playable kit that needed two independent
repairs before it would decode — a capture-side base64 drop plus published
payload corruption, the latter repaired against the kit's own NPC-remix twin**
(Dot's Ryu Ishigori, §5), a **first-try-clean Vessel moveset whose author
asks not to repost it** (IDK Sukuna, §6 — research ground truth only), a
**first-try-clean Puppet Master WIP** (UNLICENSED ROBOT, §7), a
**first-try-clean VFX/mesh library harvested from the game's own in-game
VFX library map** (CorvusYT, §8 — section markers with no `DATA`, mesh
entries, branch color-parameters), a **complete base + MAX-awakened
Honored One moveset whose only defect was a capture-side base64 substitution
that survived every frame oracle and surfaced only at `JSON.parse`**
(Byb's Shinjuku Gojo, §9), and a **first-try-clean Yakuza brawler whose
awakening is gated on a full bar** (Kiryu Kazuma Dragon Style 2.0, §10), and a **first-try-clean Black-Flash
WIP whose awakening ships no gate at all** (Byb's Yuji Itadori "King of
Curses", §11 — the same author as §9), and a **smallest-kit-yet M1 kit
with an empty skill and another ecosystem's summon debris still wired
into it** (M1 Killer, §12), and a **two-form Meguna-ecosystem
mode-switcher whose awakening demands a full bar plus the ULT trigger**
(Loki, §13 — same creator as §4), and a **base+awakened Sukuna kit that
ships a debug-looking `shrine_test` skill and a 219-node domain**
(16F sukuna, §14), and a **WIP kit whose awakening is still a
`<PLACEHOLDER>` and whose author's fixed code is truncated in the
comments** (Rose's 15F Sukuna, §15), and a **single-chunk, half-empty base-only
kit whose awakening is named `"No Ult Because im lazy"`**
(15-Finger Sukuna, §16 — the corpus's smallest capture), and a
**three-entry black-flash demo on an Unknown theme whose `RUN IN SERVER`
nodes push the corpus to ten kits** (yuji black flashes, §17), and a
**15-entry Gojo-moveset-on-a-Yuji-body kit that lints fully clean —
the first `ok=true` kit of round 2** (Honored vessel, §18), and its
**same-author sibling — a 20-entry three-kind skeleton with zero
warnings and a `v2.5` version note** (Yuji itadori, §19), and a
**duplicate listing that turned out to be a byte-length-preserving
re-serialization of §13's Loki — the key-order non-canonicity
finding** (Meguna(shadow vessel), §20), and a **VFX-dense 21-entry
Meguna WIP whose 12-chunk capture fell victim to our own
lexicographic-concat bug before decoding clean at FCS 1,066,499**
(Space's Meguna, §21 — the highest-copy kit of the Loki-strip leads), and a
**first-try-clean Marvel crossover — four custom M1s, a three-layer
`Suit` passive, and six author-lint errors that decode perfectly fine**
(Spider-Man, §22 — round 2's second non-JJK theme after Kiryu, source-credited to
YouTube where the video's own code link is Google-Doc-gated but the hub
page carries the full string), and a **30-effect particle library whose
entire lint surface is zero-cooldown-by-design — the third merge-in
library, cleanest yet** (`- Ferv´s Particle Library -`, §23 — fervente
*aka* Omori, 447 `PARTICLE` nodes, `ok=true` at 0 errors / 31 warnings).
Together they
add the entry-schema facts we were missing, grow the `RUN IN SERVER` corpus
to eleven kits / 688 nodes (Dot's Ryu, CorvusYT, Kiryu, M1 Killer, Loki,
16F sukuna, Rose's 15F, 15-Finger, Honored vessel, Yuji itadori,
Space's Meguna, Spider-Man, Ferv's Particle Library and Pre-Shinjuku Sukuna
contribute none — the first two use only the known `RUN ON SERVER`, or
nothing at all, Kiryu, Loki, 15-Finger, Honored vessel, Yuji itadori and
Spider-Man ship no PARTICLE nodes at all, while Ferv's 447 PARTICLE
nodes carry no `RUN IN SERVER` either (CorvusYT's zero-key precedent,
now at 10× the node count),
M1
Killer's six, 16F's two, Rose's 41
and Space's Meguna's 336
carry only the known key;
Shinjuku Gojo adds ×49, Byb's Yuji
×69, yuji black flashes ×4 of 73 nodes, IZSeal's Heian
Sukuna ×55 of 267 nodes), and give us **twenty-eight
distinct import-lint baselines** — only the 20th page, Meguna(shadow
vessel), canonical-equals §13 (finding 7).

Sources: full URLs and retrieval dates in [SOURCES](./SOURCES.md) (rows 29–60 and 65–71).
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
| Dot's Ryu Ishigori | 7,242 / 8,000 ×22 / 7,466 | 190,708 | 2,341,041 | **FULL DECODE OK** (after 1-char tail-chunk + 12-site payload repairs — §5) |
| …its NPC remix (ground truth for §5) | 27 chunks: 6,783 head / ≈8,000 middle / 6,470 tail | 213,252 | 2,648,800 | **FULL DECODE OK** (structure only — payload carries its own 15 anomalies) |
| IDK Sukuna (Vessel) | 7,392 / 8,000 ×8 / 4,048 | 75,440 | 944,340 | **FULL DECODE OK** first try — no repairs at all |
| UNLICENSED ROBOT (Puppet Master) | 7,454 / 8,000 ×2 / 438 | 23,892 | 226,001 | **FULL DECODE OK** first try — no repairs at all |
| CorvusYT VFX & Mesh pack | 7,479 / 8,000 ×2 / 6,577 | 30,056 | 262,679 | **FULL DECODE OK** first try — no repairs at all |
| Byb's Shinjuku Gojo | 7,642 / 8,000 ×28 / 6,490 | 238,132 | 3,255,566 | **FULL DECODE OK** (after 1 transcription repair — §9) |
| Kiryu Kazuma Dragon Style 2.0 | 7,541 / 1,407 | 8,948 | 39,212 | **FULL DECODE OK** first try — no repairs at all |
| Byb's Yuji Itadori WIP (King of Curses) | 7,621 / 8,000 ×19 / 1,915 | 161,536 | 1,773,598 | **FULL DECODE OK** first try — no repairs at all |
| M1 Killer | 7,611 / 765 | 8,376 | 47,066 | **FULL DECODE OK** first try — no repairs at all |
| Loki (Meguna ecosystem) | 7,503 / 1,885 | 9,388 | 75,090 | **FULL DECODE OK** first try — no repairs at all |
| 16F sukuna | 7,587 / 8,000 / 3,601 | 19,188 | 135,228 | **FULL DECODE OK** first try — no repairs at all |
| Rose's 15F Sukuna (W.I.P) | 7,456 / 788 | 8,244 | 53,248 | **FULL DECODE OK** first try — no repairs at all |
| 15-Finger Sukuna (base only) | 3,912 (single chunk) | 3,912 | 14,151 | **FULL DECODE OK** first try — no repairs at all |
| yuji black flashes | 7,637 / 5,619 | 13,256 | 159,346 | **FULL DECODE OK** first try — no repairs at all |
| Honored vessel | 1,180 (single chunk) | 1,180 | 3,789 | **FULL DECODE OK** first try — no repairs at all |
| Yuji itadori v2.5 | 1,192 (single chunk) | 1,192 | 4,728 | **FULL DECODE OK** first try — no repairs at all |
| Meguna(shadow vessel) ≡ §13 | 7,470 / 1,806 | 9,276 | 75,090 | **FULL DECODE OK** first try — no repairs at all |
| Space's Meguna (WIP) | 7,511 / 8,000 ×10 / 569 | 88,080 | 1,066,499 | **FULL DECODE OK** first try — no payload repairs (after fixing a lexicographic-glob concat order bug, §1) |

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
- **A substituted base64 char can hide inside entropy-coded data and pass
  every frame oracle.** Shinjuku Gojo's first assembly walked perfectly and
  FULL DECODE'd to FCS exactly (the frame carries no checksum), yet
  `decodeCode` died at payload byte 2,849,334 — one missing `\` before a
  quote, because a single flipped `q`→`o` in chunk 23 had rewritten one
  compressed literal. Localization recipe when `JSON.parse` fails at one
  site on a healthy frame: build partial frames (original header with the
  FCS flag cleared + blocks `0..k` with block *k*'s last-bit set) and
  decompress incrementally to find which output block contains the defect →
  map that block's compressed span to base64 chars (byte × 4/3) → refetch
  only the covering chunks → `cmp` against the saved files. Here block 21 →
  chars 190,806–198,708 → chunks 23–24 → one diff at p23 offset 7,507 →
  one-char fix → `decodeCode` clean. The gate chain is
  `walk → FCS → JSON.parse`; each gate catches what the previous one can't.
- **A green structure walk proves the frame, not the content.** Dot's Ryu
  walked and FULL DECODE'd cleanly while its payload failed `JSON.parse` at
  byte 2,245,046 — 12 sites where a `POSITION` value and the quote opening
  `EASING DIRECTION` were jointly mangled *in the published bytes* (a
  cache-busted refetch matched our capture). The content oracle is
  `decodeCode` / `dump_kit`, never the frame walker alone; the repair recipe
  (sibling-remix ground truth) is §5.
- **Missing-char hunts stay cheap with batched insertion brute force.**
  Dot's Ryu's tail chunk was one char short — `len % 4` was still 0, so size
  checks could not see it — and only the structure walk flagged the frame.
  `fix_batch.js` (plain-node children, 500 insertions per child; never sync
  zstd in a loop) found the single missing char at index 5150 of the tail
  chunk; after inserting it the frame walked and decoded to FCS exactly.
- **Concat order is a silent corruption vector.** `cat spm_p*.txt` sorts
  lexicographically (`p0, p1, p10, p11, p2, …`), which relocates a padded
  tail (`…W2wI=`) into the middle of the stream (char 24,079 of Kit T,
  §21) — every base64 decoder stops at that stray `=` (18,059 of 66,059
  bytes decoded) and the frame walk then fails at a bogus block header
  with an absurd length. Signature: *decoded bytes ≪ len×3/4 plus a
  mid-string `=`*. Fix: concatenate in explicit numeric order (or
  zero-pad the part filenames); per-part `wc -c` checks cannot catch it
  because every part is individually intact.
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

## 5. Kit D — Dot's Ryu Ishigori ("Dessert…", True Cannon)

`code-dessert-dots-ryu-ishigori-jjs-skill-builder` — credit @imjustadothehe
(YouTube `ywiXLFKMbic`), updated 2026-12-04, 416 copies, one public comment:
*"This code is not working."* The page describes it as Dot's dessert-flavored
Ryu Ishigori moveset — Asking for Desserts, Wanted, Waiting, custom M1s and
the Words Aren't Neccessary! awakening — on an inferred True Cannon base (the
creator's required base is unconfirmed). A full playable kit: **20 entries,
4,961 events** — and the first corpus kit that needed two independent repairs
before it would decode: a capture-side base64 drop (fixed by brute force) and
published payload corruption (fixed with the page's own NPC remix as ground
truth).

### Capture & the two repairs

24 code chunks (`7,242 / 8,000 ×22 / 7,466` = 190,708 b64 chars) plus the
footer chunk. Two independent defects had to be fixed before `decodeCode`
would run:

1. **Base64 layer — one missing char** in the tail chunk (index 5150): the
   structure walk failed on the frame while `len % 4` stayed 0, and a
   cache-busted refetch showed the site's own text carries the char (our
   transcription dropped it). Batched insertion brute force (`fix_batch.js`)
   found it; after the insert, WALK OK + FULL DECODE == FCS (2,341,041).
2. **Payload layer — 12 mangled spans**, confirmed present in the published
   bytes by a `?cb=` refetch that matched our capture. Each site jointly
   corrupts a `POSITION` value and the quote opening the `EASING DIRECTION`
   key right after it: `0, 0, OX` ×8 (true `0, 0, 0`), `-7X` ×2 (true
   `-7`), `-4BOX` (true `-400`), and `-10"` (stray quote) — all leaving an
   invalid `\EASING` escape or an unescaped quote inside the `DATA` string.
   The frame oracle stayed green throughout; `JSON.parse` failed at byte
   2,245,046. (The same class of breakage is why the page comment says the
   code does not work.)

### Ground truth: the NPC remix

The page's related link is a converted copy —
`community-1433a0b4-f7c4-48ea-95ad-2c233bec6014` ("Dot's ryu ishigori
converted For boss npcs", True Cannon). Captured with the same recipe: 27
chunks (6,783 head / ≈8,000 middle / 6,470 tail) = 213,252 b64 chars, FCS
2,648,800, structure-green — but *not* clean either: its payload carries its
own **15 anomalies** (13 unescaped-quote `E"EMISSION DIRECTION"` sites from
the conversion + 2 bad escapes), so it was never a candidate to ship. It is
nevertheless usable as **per-site** ground truth: at all 12 of the original's
damaged spans the remix text is intact (its damage sits at different sites —
the two corruption profiles do not overlap).

Repair recipe (reusable for any "structure-green, payload-broken" kit):

1. Split both payloads at `},{` — node boundaries, which this corruption
   never touches — and `diff`: each damaged node pairs with its remix twin
   (the converter re-serialized key order, so compare values, not bytes).
2. Read the true values off the twin (`OX`→`0, 0, 0`, `-7X`→`0, 0, -7`,
   `-4BOX`→`0, 0, -400`, `-10"`→`-10`) and restore the dropped `"` before
   `EASING DIRECTION`. Every fix is anchored on the exact corrupted pattern
   with an expected occurrence count — a count mismatch aborts the repair.
3. `JSON.parse` → `JSON.stringify` the outer array (T-level values are only
   strings + small exact numbers, so the round-trip is lossless) →
   `zstdCompressSync` → base64 → structure oracle + `decodeCode` +
   `dump_kit`.

### Kit profile

| K_NAME | Count | Entries |
|---|---|---|
| SKILL | 13 | `Output: (spam = 2 shots)` (KEY1/CD12.5, TIP `R = 2 uses`), `Asking for Desserts.` (KEY2/CD11, TIP `R then 2`), `move 1 support` ×2, `Wanted.` (KEY3/CD30, TIP `R then 3`), `Waiting.` (KEY4/CD12, TIP `HIT/R then 4`), `spawn`, `awk check`, `True Cannon` (KEY1/CD16, TIP `HOLD/BURNOUT`), `Dessert` (KEY2/CD18), `No Idea` (KEY3/CD17, TIP `HIT`), `no name yet` (KEY4/CD19, TIP `AIR+LASTHIT`), `domain active` |
| MELEE | 4 | unnamed ×4 — the custom M1 chain (`NAME`+`K_NAME` only, no KEY/COOLDOWN) |
| SPECIAL | 1 | `output` (COOLDOWN 35, no KEY/ADD) |
| AWAKENING | 1 | `Words Aren't Neccessary!` — `DURATION 90`, `DELAY 0`, `COLOR "105,255,255 155,155,255"`, `Req [{AMOUNT:99, K_NAME:"BAR"}]`, `Prop {INV:true}` |
| CHASE | 1 | `dash` (COOLDOWN 6) |

- The awakening is the corpus's **second `AWAKENING` entry** (after Meguna's
  `switch`) — same entry-level `DURATION/DELAY/COLOR` triple, confirming the
  schema on a second author. Skill cooldowns span 11–35 s.
- Entry-level `Prop` keys: `NOCANCEL, AWK, AWK2, NOSTUN, USE, VAR (""),
  INV` — the same vocabulary Choso uses. Branch labels are idiosyncratic
  (`awk2`, `hit awk`, `nothold2`, `inskill`, `domain`, `crazy`, and the
  empty-ish `/` and `///` targets that lint flags).
- Events by kind (22 kinds): `VISUAL:2292 PARTICLE:850 SFX:402 WAIT:270
  ANIM:239 VELO:219 STATE:174 HITBOX:118 TAG:112 BRANCH:50 SKILL:44
  HPGIB:43 PROJECTILE:41 LOOP:31 SETCD:20 ULTGIB:16 GRAB:15 COUNTER:11
  TELEPORT:5 SETMELEE:4 LOOK:4 SPECIAL:1`. `profile_kit.ts` novel-field
  diff: **none** — every field is in `BLOCKS`, and unlike Kenjaku/Choso this
  kit carries no `RUN IN SERVER`.
- Lint baseline: **14 errors / 406 warnings** —
  `E_BRANCH_MISSING×6` (all `hit random` → `nil`), `E_EMPTY_BRANCH×5`
  (`hit awk`, `""`, `nothold2`, `/`, `///`), `E_WAIT_NAN×2`,
  `E_VISUAL_BAD_COLOR×1` (`300, 150, 150`); `W_ANIM_USE_UNK×227` — the
  largest single count in the corpus and a prime ANIM-harvest candidate
  (finding 4) — `W_ANIM_CUT×76, W_VISUAL_NO_LIFETIME×31,
  W_VISUAL_ZERO_SIZE×16, W_HITBOX_NO_DMG×14, W_STUN_GAP×13,
  W_BRANCH_SPACES×6, W_VISUAL_UNKNOWN_EFFECT×5 (HighlightCore×2,
  HighlightFocus×3 — the known docs-11/Choso gaps), W_ZERO_COOLDOWN×5,
  W_HITBOX_NO_STUN×5, E_DUPLICATE_KEY×4, W_ANIM_BAD_PREVIEW×3,
  W_TAG_NOOP×1`.
- Page footer Sound IDs: Granite Blast Charge `107571923469306`, Granite
  Blast Fire `126461458989078`, Granite Blast Hit `106260518361457`,
  Unsatisfied Weave `135700558246306`, Unsatisfied Dash `128456835641035`,
  Second Helping Startup `122087651309441`, Second Helping Impact
  `71472197762839`, Granite Blast Fire Hard `135255751694953` (60 total).
  Related kits on the page: the NPC remix, `jjs-ryu-ishigori`,
  `balanced-ryu-moveset`, the Kenjaku pack, the Meguna swap, and
  `community-76e0f262` (IDK Sukuna — §6).

## 6. Kit E — IDK Sukuna ("IDK Sukuna moveset", Vessel)

`community-76e0f262-dd79-4b2c-9301-6f1ec0ea1b4c` — Theme Ryomen Sukuna,
**Base Vessel**, Series Jujutsu Kaisen, user submission, credit `@idk`
(creator `idk-0f4e8aa2`), updated 2026-11-29, 366 copies / 2 shares / 4
comments. The page carries the author's PT-BR warning: *"IDK não está 100%
pronto (não poste no skill builder por favor)"* — a WIP the author asked not
to be reposted, so we keep it as research ground truth only (captured in
gitignored `tmp/`, not a shipped fixture). Comments: "high potential moveset"
(RandomGuy, member), "Nice moveset, but how did you make the spider web on the
ground? And please add a third ablilty" (Deredeo_dorito), plus two drive-bys
("dude", "hi").

### Capture

10 chunks (`7,392 / 8,000 ×8 / 4,048` = 75,440 b64 chars) — **first try,
zero repairs**: structure walk OK, FULL DECODE == FCS (944,340), and the
payload `JSON.parse`s / `decodeCode`s cleanly on the first attempt (contrast
§5). Its 14 lint errors are authoring, not corruption: they repeat identically
across branches, which a transcription typo could not do.

### Kit profile

**10 entries, 1,983 events across 19 kinds** — entry kinds `SKILL ×4,
MELEE ×4, SPECIAL ×1, AWAKENING ×1`:

- Skills: `spawn` (KEY 1, `Prop {USE, AWK, AWK2}`), `Broke Rush⇄cleave storm`
  (KEY 1 / CD 12), `spiderweb` (KEY 3 / CD 10), `Sovereing Blow⇄Cleave Rush`
  (KEY 4 / CD 11.5); `chant` (SPECIAL, no KEY/CD); awakening
  `"World cuting slash"[incomplete!!]` — the corpus's **third `AWAKENING`
  entry** (after Meguna's `switch` and Dot's `Words Aren't Neccessary!`), same
  `DURATION/DELAY/COLOR` triple (`0`, `0`, `"255,105,105 96,36,36"`) with
  `Req [{AMOUNT:99.9, K_NAME:"BAR"}]`.
- `m1`–`m4` — the **second custom M1 chain** in the corpus (after Dot's Ryu):
  `MELEE` entries with `NAME`+`K_NAME` only, but unlike Dot's they all carry
  `Prop {DMG:"1"}`.
- The ground spiderweb a commenter asked about is a **tag-coordinated
  cluster**: the tag `spiderweb` rides on 3 `PROJECTILE` anchors (stationary —
  `SPEED 0.0001`, `ATTACK TYPE Swarm`), 3 `HITBOX`es and 50 `VISUAL`s, with a
  second `beam` tag pair alongside; `VISUAL TAG`s `Mcancel` ×18 / `jj5` ×7
  organize the rest.
- Events by kind (19 kinds): `VISUAL:806 PARTICLE:371 SFX:217 WAIT:172
  STATE:101 ANIM:90 VELO:54 HITBOX:50 TAG:26 BRANCH:24 LOOP:16 SKILL:14
  HITCNCL:12 PROJECTILE:8 GRAB:7 HPGIB:6 TELEPORT:5 LOOK:2 COUNTER:2`.
  `profile_kit.ts` novel-field diff: **`RUN IN SERVER` ×12 (PARTICLE)** —
  the only field outside `BLOCKS`; the kit becomes the corpus's sixth
  (finding 1), and those 12 nodes are exactly the validator's
  `W_UNKNOWN_FIELD×12`.
- Lint baseline: **14 errors / 161 warnings** —
  `E_BRANCH_MISSING×7` (`mode21`, `second`, `nil` ×3, `D`, `BVelocity`),
  `E_VISUAL_BAD_COLOR×6` (COLOR + ALT COLOR on `kokusen`, `kokusen2`,
  `divergent fist2` — values like `"255, 255555, 55555"` repeat identically,
  i.e. authored that way), `E_EMPTY_BRANCH×1` (`normal67`);
  `W_ANIM_USE_UNK×81` (41 distinct pairs, top `[2,7]` ×6 and `[5,6]` ×5 —
  mostly set-2 rows we do not catalog, plus a `[26,32]` pair confirming the
  ≥26-set game catalog), `W_ANIM_CUT×24`, `W_VISUAL_UNKNOWN_EFFECT×20`
  (`HighlightCore` ×11, `HighlightFocus` ×9 — the known docs-11 gaps again),
  `W_UNKNOWN_FIELD×12`, `W_STUN_GAP×8`, `W_HITBOX_NO_STUN×4`,
  `W_HITBOX_NO_DMG×4`, `W_VISUAL_ZERO_SIZE×3`, `W_ZERO_COOLDOWN×1`,
  `E_DUPLICATE_KEY×1`, `W_LOOP_NOOP×1`, `W_BRANCH_SPACES×1`,
  `W_LOOP_OVERREACH×1`.
- Page footer assets: **8 Heian Sukuna Sound IDs** — Strong Dismantle Start
  `70482785888704`, Fire `125288142627715`, Hit `74232847084175`, Dismantle
  Voice (Kai) `134011003057260`, Open Furnace Hands `1072005487`, Clap
  `6874043782`, Voice `100843467610521`, Fuga Voice `78637547122675` (page
  links "43 total") — and **5 Sukuna Mesh IDs** (Mesh/Texture): Incomplete
  Shrine `111061721708931`/`127201557146623`, Sukuna Mouth Open
  `89405302538581`/`99276704300666`, Closed `132657051669781`/`94699978794530`,
  Kamutoke `127808087314437`/`96089277235575`, Hiten
  `98433652204411`/`98460862343978`. Related kits on the page: `16F sukuna`,
  `Takeover`, `Rose's 15F Sukuna (W.I.P)`, `15-Finger Sukuna`
  (MahoragaMoveset), IZSeal's Heian Sukuna, Pre-Shinjuku Sukuna.

## 7. Kit F — UNLICENSED ROBOT (Puppet Master)

`community-72234ba9-0974-473b-8d74-eef7365e9492` — Theme Unknown,
**Base Puppet Master** (the corpus's first kit on that base — docs 11 only
knew the base's name), user submission, credit @Most_HatedSecond, updated
2026-11-09, 377 copies / 2 shares / 0 comments. Description: *"Moveset
featuring a random selected robot skin, 2 base moves and 6 ult moves
(including base ones). This movesets is WIP and still missing 2 base moves.
Expect some changes in his kit and look."*

### Capture

4 chunks (`7,454 / 8,000 ×2 / 438` = 23,892 b64 chars — the tail carries the
base64 `=` padding) — **first try, zero repairs**: WALK OK, FULL DECODE ==
FCS (226,001), `decodeCode` clean.

### Kit profile

**16 entries, 629 events across 19 kinds** — entry kinds `SKILL ×9,
MELEE ×4, CHASE ×1, SPECIAL ×1, AWAKENING ×1`:

- `m1`–`m4` custom M1 chain (Line 1 each; `m4` fans out to 11 branch labels).
- Skills: `Lock On` (KEY 1 / CD 23), `Epic Clash` (KEY 3 / CD 50, TIP
  `Kill YOu and Hit`), `Super Kick` (KEY 4 / CD 50, TIP `Hold`), `Transform`
  (KEY 5 / CD 60, TIP `free human`, `Prop {KNOCK:"3"}`), `End transformation`
  (KEY 6 / CD 60, TIP `Teammate`, `Req [{K_NAME:"AIM"}]`), `Aura` and `Death`
  (both KEY **990909000** / CD 0 — effectively-unbound hotkeys; `Death`
  carries `Prop {USEONDEATH:true}` — the **second community kit with
  `USEONDEATH`** after Dio's DEATH entry, docs 12), and
  `Unna1231231231232med` (KEY **1123123125412415** / CD 0 — a 15-digit key
  slot). `Imported Meshes and Textures` (no KEY / CD 0, `Prop {USE, AWK,
  NOCANCEL, AWK2, NOSTUN}`) is a **merge-in library entry inside a playable
  kit** (finding 6) — the source of `E_MISSING_KEY`.
- `Dasm` (CHASE / CD 8), `Trade Off` (SPECIAL / CD 15 — empty timeline,
  `E_EMPTY_LINE`), and `Nanomachines, son! (MUSIC)` — the corpus's **fourth
  `AWAKENING` entry** (after Meguna, Dot's, IDK): `DURATION 150`,
  `DELAY 1.6`, `COLOR "155,155,155 100,100,100"`, `Req [{AMOUNT:99.999,
  K_NAME:"BAR"}]`, `Prop {INV:true}`.
- Entry-level fields: `KEY ×8, TOOL TIP ×8, COOLDOWN ×11, ADD ×9`,
  `DURATION/DELAY/COLOR ×1` each. Prop vocabulary (`USE, AWK, AWK2, NOCANCEL,
  NOSTUN, INV, KNOCK, USEONDEATH`) — **zero unknown Prop keys**: the
  docs-12/Arayashiki list covers all of them.
- Events by kind (19 kinds): `VISUAL:181 SFX:89 PARTICLE:68 STATE:67
  ANIM:63 WAIT:36 VELO:32 HITCNCL:26 HITBOX:25 BRANCH:16 LOOP:10 LOOK:6
  HPGIB:4 EVGIB:1 SETMELEE:1 COUNTER:1 GRAB:1 SKILL:1 TAG:1`.
  `profile_kit.ts` novel-field diff: **`RUN IN SERVER` ×10 (PARTICLE)** only
  → the corpus's seventh kit (finding 1), exactly the validator's
  `W_UNKNOWN_FIELD×10`.
- Lint baseline: **6 errors / 122 warnings** —
  `E_WAIT_NAN×3` (`Imported Meshes and Textures`, `Lock On`, `Death` — WAIT
  without a numeric TIME), `E_MISSING_KEY×1`, `E_EMPTY_LINE×1` (`Trade Off`),
  `E_EMPTY_BRANCH×1` (`Super Kick`'s empty label);
  `W_ANIM_USE_UNK×56` (20 distinct pairs — top `[3,17]` ×8, `[15,25]` and
  `[10,22]` ×5 each; sets up to 25), `W_ANIM_CUT×38`, `W_UNKNOWN_FIELD×10`,
  `W_ZERO_COOLDOWN×4`, `W_VELO_ZERO×4`, `W_LOOP_NOOP×4`, `W_BRANCH_SPACES×2`,
  `W_HITBOX_NO_STUN×1`, `W_HITBOX_NO_DMG×1`, `W_LOOP_OVERREACH×1`,
  `E_DUPLICATE_KEY×1`. **Zero `W_VISUAL_UNKNOWN_EFFECT`** — every effect
  name is in our 48-effect catalog (the first of the new kits to clear
  that warning entirely — CorvusYT is the second, §8).
- Page footer Sound IDs are **Gojo's** (Lapse Blue Pull `411286671` …
  Twofold Kick Swing `3755637186`, "1,346 total") — the footer block is not
  kit-specific, so a Puppet Master kit ships a Gojo Sound-ID list. The
  "More Puppet Master Movesets" strip links the Kenjaku pack, Meguna swap,
  Dot's Ryu + NPC remix, IDK Sukuna, and Byb's Shinjuku Gojo.

## 8. Kit G — CorvusYT JJS VFX & Mesh Pack

`corvusyt-jjs-vfx-mesh-pack-code` — Base **Any**, user submission, credit
@CorvusYT (YouTube `PZHGCSANTHg`), updated 2026-10-22, 977 copies / 1
comment. Description: *"Shared by CorvusYT, this JJS Skill Builder pack
includes explosions, cursed energy, blood, fire, ice, lightning, trails,
mode switches, and weapon meshes. The import credits henry's server and
truaks."* The single page comment (movesetmaker, 54 days): *"literally just
copied from the vfx library map"* — a **harvest of the game's own in-game
VFX library map**, which explains the whole profile below. Second VFX pack
after Kenjaku (§2); the direct pattern comparison the §32 lead asked for.

### Capture

5 chunks (`7,479 / 8,000 ×2 / 6,577` = 30,056 b64 chars; chunk 4 is footer
links only) — **first try, zero repairs**: WALK OK, FULL DECODE == FCS
(262,679), `decodeCode` clean.

### Kit profile

**52 entries, 827 events across 16 kinds** — entry kinds `SKILL ×51,
AWAKENING ×1` (the narrowest slot vocabulary of any kit so far: no
MELEE/SPECIAL/CHASE at all):

- **Library shape, not a moveset**: every skill ships `KEY 1 / COOLDOWN 0 /
  TOOL TIP` (`TOOL TIP ×51` — descriptions on literally every skill),
  giving `E_DUPLICATE_KEY×50` and `W_ZERO_COOLDOWN×51` — by design,
  finding 6. Families: explosions (`Explosion`, `Lighting Explosion` [sic]),
  `WORKING Rubble`, weapon spin (mesh + flipbook), cursed energy with
  **branch color-parameters** (`rough ce` / `ce` → labels `red|pink|purple`
  — a variant selector, not a target), Sukuna-style combat VFX (`cleave`,
  `cleave target`, `dismantle`, `wcs` — all `Prop {USEONDEATH:true}`, the
  **third community kit with `USEONDEATH`** after Dio and UNLICENSED
  ROBOT), blood ×4, fire ×3, ice ×3, lightning ×3, black-flash impact
  frames ×2 (`bf impactframe 1/2`), trails ×5 (incl. `sukuna trail`),
  wind/speedlines/impacts, `barrage WORKING`, `mba`, `charge`, and
  `Mode switch r (2)/(3)`.
- **The `[MESHS]` marker** — a DATA-less entry (`K_NAME:"SKILL"`,
  `NAME:"[MESHS]"`) that crashed our importer with `E_BAD_DATA` (first kit
  to hit it): real community kits contain **section-marker entries with no
  `DATA` at all**. `lib/klvu.ts` now maps a missing `DATA` to an empty
  body (`{Line:[], Req:[], Prop:[]}`) so markers stay visible instead of
  failing the whole import (lint still flags it `E_EMPTY_LINE`; DATA that
  is present but unparseable still throws). It heads a **mesh section** of
  six one-node entries: `Hollow Wicker basket`, `Katana 1`, `Katana 2`,
  `Metal Arm`, `Slaughter Demon`, `Nobara's Hammer`.
- Entry-level fields: `NAME/K_NAME ×52`, `KEY/ADD/COOLDOWN/TOOL TIP ×51`,
  `DURATION/DELAY/COLOR ×1` — the AWAKENING is the credit entry
  `Credits to henry's server and truaks` (`KEY` undefined, `DURATION 0`,
  `COLOR "255,255,255 0,0,0"`): **credits-as-AWAKENING** again (IDK's
  pattern, §6).
- Events by kind (16 kinds): `PARTICLE:300 VISUAL:241 WAIT:97 TAG:84
  SFX:46 ANIM:13 HITBOX:9 BRANCH:8 PROJECTILE:5 LOOP:5 VELO:4 HPGIB:4
  TELEPORT:4 STATE:3 SKILL:2 GRAB:2` — `profile_kit.ts` novel-field diff:
  **none** (every field is in `BLOCKS`), and **zero `RUN IN SERVER`** —
  it leaves the corpus unchanged (7 kits / 511 nodes after §8; 8 / 560
  once §9 lands — finding 1), with the notable
  contrast that Kenjaku, the other VFX library, emits ×34. It is also the
  **second kit to clear `W_VISUAL_UNKNOWN_EFFECT`** entirely (every
  `EFFECT` in the 48-list; UNL was the first, §7).
- TAG vocabulary is its own: `PARTICLE:nil ×107`, `PARTICLE:1 ×54`,
  `PARTICLE:stay place ×6`, plus `stay place` on
  `PROJECTILE/TELEPORT/VISUAL` targets, and **no `VISUAL TAG` nodes at
  all**; lint `W_TAG_NOOP×44`.
- Branch targets dangle **by design**: `E_BRANCH_MISSING×8` — `cleave` →
  `death`, and `Mode switch r (2)/(3)`'s labels (`mode1`–`mode3`, plus one
  unlabeled) → `modevfx↓` / `↓↓mode tag set ↓↓` — cross-references into
  the library map this pack was copied from. Authoring garbage rode along too:
  `E_VISUAL_BAD_COLOR` (`Explosion` `COLOR "2550, 0, 0"` — channel typo),
  `E_WAIT_NAN` + `E_EMPTY_BRANCH` (`freeze`).
- Lint baseline: **12 errors / 169 warnings** —
  `E_BRANCH_MISSING×8, E_VISUAL_BAD_COLOR×1, E_WAIT_NAN×1,
  E_EMPTY_BRANCH×1, E_EMPTY_LINE×1`;
  `W_ZERO_COOLDOWN×51, E_DUPLICATE_KEY×50, W_TAG_NOOP×44,
  W_ANIM_USE_UNK×9 (7 distinct pairs — `[2,11]` and `[7,14]` ×2, five
  singles), W_ANIM_CUT×6, W_HITBOX_NO_DMG×4, W_HITBOX_NO_STUN×3,
  W_LOOP_OVERREACH×1, W_STUN_GAP×1`.
- Page footer: **Gojo Sound IDs** again (the same non-kit-specific block
  as §7) and a "More Any Movesets" strip (Kenjaku pack, Kid Goku, Accurate
  Domain V2, Time Stop, Kashimo V2, Naoya).

**vs Kenjaku (§2), the comparison the lead asked for:** both are
library-shaped (duplicated keys, zero cooldowns, dangling branch targets —
finding 6), but CorvusYT adds what Kenjaku never showed: DATA-less section
markers, a dedicated mesh-entry section, a `TOOL TIP` on every skill,
branch color-parameter labels, and a `USEONDEATH` combat-VFX family. On
the open `RUN IN SERVER` question they diverge outright — Kenjaku ×34,
CorvusYT zero — so the field is not a property of "VFX library kits" as
such.

## 9. Kit H — Byb's Shinjuku Gojo (Honored One)

`community-81a9150f-ff3e-406a-a350-71b109b106f2` — Base **Honored One**,
Theme Unknown, user submission, credit @BybyBoss6666 (creator slug
`byb-s-yuji-itadori-s1-b64202e8` — the author's main kit appears to be
Byb's Yuji Itadori S1, still an open hub lead), updated 2026-11-29, 491
copies / 2 shares / 1 comment. Description: *"Idk"*. The single comment
(None_NoobVN, 10d): *"It's really cool and took me by surprise!"*. The
largest kit captured so far: a complete base + MAX-awakened Gojo moveset
whose timelines are ~9× CorvusYT's event count (7,637 vs 827).

### Capture

31 page chunks (code in chunks 0–29; chunk 30 is footer links only) —
`7,642 / 8,000 ×28 / 6,490` = 238,132 b64 chars, FCS 3,255,566 (25
compressed blocks — the biggest frame yet, ~3.5× IDK Sukuna's payload).
The first
assembly was a **frame-oracle trap**: WALK OK and FULL DECODE == FCS both
green, but `decodeCode` threw `E_BAD_JSON` at payload byte 2,849,334 —
one missing escape byte. The partial-frame bisection (§1 forensics)
pinned it to block 21 → base64 chars 190,806–198,708 → refetch of chunk
23 `cmp`-diffed against our copy showed **one char** (`q`→`o` at offset
7,507); chunk 24 matched. One-char fix → `decodeCode` clean. A green
structure walk proves the frame, never the content — this kit is the
cleanest demonstration yet that `JSON.parse` is the first honest gate.

### Kit profile

**36 entries, 7,637 events** — slots `SKILL ×29, MELEE ×4, SPECIAL ×1,
CHASE ×1, AWAKENING ×1`:

- **Base + MAX in one document, sharing key slots.** Base form keys 1–8:
  `Reverse Red`, `Lapse Blue`, `Limitless Beatdown`, `Torret` [sic],
  `Infinity Void`, `Reverse Cursed Technique ` (trailing space in the
  NAME), `Outfit`, `Clash`; the awakened MAX set reuses keys 1–8:
  `Max: Lapse Blue`, `Max: Reverse Red`, `Imaginary Purple`,
  `Hollow Purple`, `Infinity Void`, `Reverse Cursed Technique `, `Outfit`,
  `SkyWalk`. Lint treats a complementary `AWK`/`AWK2` pair on one key as
  legal, so the base/MAX pairs warn nothing — but **KEY 1 carries 13
  entries** (the pair plus eleven parked utilities: `Spawn Animation` ×2,
  `Death Animation`, `Block`, `50% ULT`, `passive`/`passive2`/`passive3`,
  `...`, `..`, `HP`), each of the eleven tripping `E_DUPLICATE_KEY` —
  the kit's entire ×11.
- **Formula skills**: `KEY 98 "(30% HP +50% = 0.2 domain))"` and
  `KEY 99 "(i4 Black Flash + 2+1 = Nukei)"` — combo math parked in skill
  slots with `Branch "-"`; the `TOOL TIP`s carry notation
  (`Use Thrice,2+1 Var`, `3+4 Var,air`, `4+3 Var`, `Hold 6+7 Var`).
  WIP kits are living documents.
- Entry-level requirements (`Req`) gate passives and finishers on
  `HP` (amount + FLIP), `AIR`, `DOMAIN`, `DUR` (durability) nodes —
  `passive` requires HP 30 + DOMAIN + DUR 10 in one entry.
- AWAKENING is the real move `Let's get flashy` (`DURATION 180`,
  `DELAY 0`, `COLOR "255,255,255"`) — **sixth author** to ship
  `DURATION/DELAY/COLOR` on the AWAKENING entry (finding 2). Not a
  credits-as-awakenings entry this time (§6/§8 pattern).
- A full M1 chain: `MELEE` entries `1`–`4` with the usual
  `clash/Blocked/Get-Up/NA/Whiff` branch families, `CHASE Dash`, and
  `SPECIAL "r"` (`SPEC` on all 5 nodes: `Instant Transmission` ×2,
  `Limitless` ×1, `Restyle` ×2).
- Events by kind: `VISUAL ×4337 WAIT ×709 SFX ×555 ANIM ×353 STATE ×325
  PARTICLE ×260 VELO ×238 TAG ×196 HITBOX ×146 BRANCH ×139 LOOP ×132
  SKILL ×47 GRAB ×33 PROJECTILE ×31 ULTGIB ×24 HPGIB ×23 TELEPORT ×21
  LOOK ×15 COUNTER ×14 CONNECT ×11 HITCNCL ×9 SETCD ×8 SPECIAL ×5
  SETMELEE ×3 EVGIB ×3` — **25 distinct node kinds, the richest
  vocabulary of any kit so far** (Dot's Ryu had 22, §5), and
  `profile_kit.ts` reports **novel: none on every kind** except the
  PARTICLE `RUN IN SERVER` below; `Req` arrays add gate-only kinds
  (`HP/AIR/DOMAIN/DUR`). 7,637 events including branches.
- **Novel field: `RUN IN SERVER` ×49 on PARTICLE** — the kit's only field
  outside `BLOCKS`, and `W_UNKNOWN_FIELD ×49` matches it exactly. Corpus
  grows to **8 kits / 560 nodes** at the time (finding 1 now reads
  **9 kits / 629** after §11). The known
  `RUN ON SERVER` rides along separately (`VISUAL ×4112`).
- **Third kit to clear `W_VISUAL_UNKNOWN_EFFECT`** entirely — all 4,337
  `VISUAL.EFFECT` names are in the 48-list (after UNL §7, CorvusYT §8).
- **New `W_ANIM_USE_UNK` record: ×270 across 94 distinct pairs** (known
  only ×45) — beats Dot's Ryu's ×227 (§5); top pairs `[1,12] ×21,
  [8,22] ×14, [15,33] ×14, [24,10] ×10, [1,6] ×9`. Mostly low-index
  rows our 25-set `ANIM_SETS` never saw.
- **`CONNECT.RANGE` is a typed value object**: every one of the 11
  `CONNECT` nodes carries `{"m":null,"t":"numeric","v":"inf"}` —
  infinity as a string inside a type envelope (extends finding 2's
  typed-union theme; the importer must round-trip this shape).
- **`USEONDEATH` on `Death Animation`** — the **fourth community kit**
  after Dio, UNLICENSED ROBOT and CorvusYT (§8).
- TAG vocabulary is rich where CorvusYT had none: `VISUAL TAG`
  `rctFrame ×87, Purple ×67, nil ×37, gojo ×36, in ×21 …` (29 distinct),
  and `PROJECTILE TAG` spans node kinds (`VISUAL:nil ×80,
  VISUAL:blue ×48, VISUAL:HP ×38 …`). Borrowed Sukuna-flavored labels
  ride along on a Gojo kit — branch `Cleave/Cleave Hit/CleaveTarget` on
  `Lapse Blue`, `PROJECTILE TAG dismantle/BH` — consistent with the
  creator's Byb's Yuji lineage. Lint `W_TAG_NOOP ×17`,
  `W_BRANCH_SPACES ×8` (RANDOM lists with spaces).
- Lint baseline: **62 errors / 557 warnings** —
  `E_VISUAL_BAD_COLOR ×34` (one channel typo, `255, 250, 350` — blue =
  350 — on `Max: Lapse Blue`'s `oldair` branch, COLOR + ALT COLOR across
  17 nodes), `E_BRANCH_MISSING ×17` (dangling targets like
  `Hit2 → DMG`, `BFCHECK → nil`, `Normal → 0.2`, unlabeled → `nil`),
  `E_WAIT_NAN ×6`, `E_TAG_NO_NAME ×3` (Outfit `onhaori`),
  `E_EMPTY_BRANCH ×2` (Limitless Beatdown `boom`, `ground`);
  `W_ANIM_USE_UNK ×270, W_ANIM_CUT ×94, W_UNKNOWN_FIELD ×49,
  W_HITBOX_NO_DMG ×32, W_VISUAL_ZERO_SIZE ×21, W_TAG_NOOP ×17,
  W_STUN_GAP ×16, W_ZERO_COOLDOWN ×15, W_HITBOX_NO_STUN ×11,
  E_DUPLICATE_KEY ×11, W_BRANCH_SPACES ×8, W_VISUAL_NO_LIFETIME ×6,
  W_VELO_ZERO ×4, W_ANIM_BAD_PREVIEW ×3` — all pre-existing codes.
- Authoring debris: `Torret` [sic], `svreen` tag [sic], `deffence`
  branch [sic], NAME trailing space, branch label `"-"` on the formula
  skills.
- Page footer: the **Gojo Sound IDs** block for the third kit in a row
  (§7, §8 — the site serves it on any Gojo-adjacent page) plus a
  "More Honored One Movesets" strip.

## 10. Kit I — Kiryu Kazuma (Dragon Style) 2.0

`community-07df71cf-185b-471f-b531-b3a2e2d1a48c` — Base **Blood
Manipulator / Choso**, Theme Unknown, credit @Funkeepie (creator slug
`funkeepie-9b1388ce`), Source: user submission, updated 2026-11-21, 430
copies / 1 share / 0 comments. Page states *"Based On Kazuma Kiryu from
The Yakuza Series"* and — a provenance pattern not seen on the earlier
kits — **"Authorized repost · Original creator: Funkeepie"**. A compact
brawler kit: six base skills, three awakened replacements, a four-hit M1
chain, and an inline-marked WIP style switcher.

### Capture

2 chunks (`7,541 / 1,407` = 8,948 b64 chars) — **first try, zero
repairs**: WALK OK, FULL DECODE == FCS (39,212), `decodeCode` clean. The
smallest frame yet and the first **single-block, single-segment** one
(`fcsFlag=1` — the 2-byte FCS `−256` offset gotcha from §1 applies).

### Kit profile

**21 entries, 352 events across 15 kinds** — slots `SKILL ×14, MELEE ×4,
AWAKENING ×1, SPECIAL ×1, CHASE ×1`:

- **Base + awakened pairs on keys 1–3**: base `Roundhouse Combo` (KEY 1),
  `Axe Handle Finisher`, `Raging Dragon`, `Essence Of Sumo Slapping`,
  `Komaki Parry`, `Tiger Drop` (keys 1–6) vs awakened `Finishing Hold`,
  `Essence of the Dragon King`, `Dragon's Resurgence` (keys 1–3, `AWK2`).
  The complementary `AWK`/`AWK2` pairs pass lint; the ×2
  `E_DUPLICATE_KEY` all come from the **KEY 0 utility triple** (`intro`,
  `Death Sound`, `Accesories`).
- **Awakening gated on a full bar**: `Dragon of Dojima` (`DURATION 221`,
  `DELAY 0`, `COLOR "255,0,0 135,0,0"`) ships `Req [{AMOUNT 99, BAR}]` —
  the first kit in the corpus to require the **`BAR` node at entry level**
  (finding 2's Req vocabulary now `HP/AIR/DOMAIN/DUR/BAR`). **Seventh
  author** to carry `DURATION/DELAY/COLOR` on the AWAKENING entry.
- **`USEONDEATH` on `Death Sound`** — the **fifth community kit** after
  Dio, UNLICENSED ROBOT, CorvusYT and Shinjuku Gojo (§9).
- **Style switcher WIP**: `SPECIAL "Switch Styles (W.I.P)"` with branches
  `Brawler|Beast|Rush` writes `TAG Skill_Variant` values (`TIME
  999999999`, `BRANCH`-scoped `VALUE 1/2`) — the variant-tag mechanism
  Meguna's SWITCH (§4) hinted at, seen here inside a playable kit.
  Of the four `SPECIAL` nodes, one ships without `SPEC` and three carry
  `Combat Instincts`, `Domain Amplification`, `Rhythm`.
- Entry requirements `Req [AIM]` gate the `Target`/`TARGET`-tipped skills
  (`Roundhouse Combo`, `Finishing Hold`, `Essence of the Dragon King`).
- Events by kind (15 kinds): `WAIT ×78 SFX ×63 ANIM ×62 SKILL ×49
  VISUAL ×41 STATE ×23 VELO ×6 HITBOX ×6 HITCNCL ×5 BRANCH ×5 TAG ×5
  SPECIAL ×4 HPGIB ×2 ULTGIB ×2 EVGIB ×1` — **no PARTICLE nodes at all**,
  so the `RUN IN SERVER` corpus is unchanged by this kit (finding 1 —
  9 kits / 629 after §11),
  and `profile_kit.ts` novel-field diff: **none on every kind** (the kit
  doesn't even trip `W_UNKNOWN_FIELD`).
- **Fourth kit to clear `W_VISUAL_UNKNOWN_EFFECT`** — all 41 `EFFECT`
  names in the 48-list (after UNL §7, CorvusYT §8, Shinjuku Gojo §9).
- ANIM: `W_ANIM_USE_UNK ×51 across 34 pairs` (known only ×6) —
  mid/low-index pairs like `[1,11] ×3, [11,2] ×3, [7,14] ×3`.
- Literal `Branch "-"` label on 11 skills — the same debris pattern
  Shinjuku Gojo's formula skills used (§9); `Accesories` [sic] dangles
  its `Shirt`/`Pants` branch targets (`E_BRANCH_MISSING ×2`, the kit's
  entire error count — an accessories menu pointing at wardrobe entries
  that don't exist).
- Lint baseline: **2 errors / 78 warnings** — the lightest error count of
  any kit with real content (only Meguna's template is cleaner, §4):
  `E_BRANCH_MISSING ×2`; `W_ANIM_USE_UNK ×51, W_ANIM_CUT ×13,
  W_ANIM_BAD_PREVIEW ×5, W_ZERO_COOLDOWN ×4 (the KEY 0 utilities),
  W_HITBOX_NO_STUN ×3, E_DUPLICATE_KEY ×2`.
- Page footer: the **Gojo Sound IDs** block for the fourth kit in a row
  (§7–§9) and a "More Blood Manipulator Movesets" strip that now lists
  mostly our own documented kits (Kenjaku, Meguna swap, Dot's Ryu + NPC
  remix, IDK Sukuna, Byb's Shinjuku Gojo).

## 11. Kit J — Byb's Yuji Itadori WIP ("King of Curses")

`community-fa2bc1e4-e012-4cb7-8302-7018238e0687` — title *"its yuji
itadori with s1,ult wip"*, Theme **Yuji Itadori**, Base **Vessel**, credit
@Byb's Yuji Itadori S1 (creator slug `byb-s-yuji-itadori-s1-b64202e8` —
**the same author as §9**), Source: user submission, updated 2026-11-29,
description *"idk"*, 202 copies / 0 shares / 2 comments. A Black-Flash-centric WIP: an ungated awakening that swaps in four Sukuna-flavoured
skills, a special that rolls Black Flash timing, and a `Death` utility
behind an inverted HP gate.

### Capture

21 chunks (`7,621 / 8,000 ×19 / 1,915` = 161,536 b64 chars) — **first try,
zero repairs**: charset check, WALK OK, FULL DECODE == FCS (1,773,598),
`decodeCode` clean. A `fcsFlag=2` multi-block frame — 14 compressed
blocks, window descriptor 72 — and the prefix probes fail on it as on every
healthy multi-block frame (§1: probe verdicts are advisory).

### Kit profile

**24 entries, 4,025 events across 23 kinds** — slots `SKILL ×17, MELEE ×4,
AWAKENING ×1, SPECIAL ×1, CHASE ×1`:

- **Ungated awakening**: `King of Curses` (`DURATION 120`, `DELAY 0`,
  `COLOR "255,0,0 0,0,0"`, `Prop {AWK, AWK2, USE}`, one `blast` branch)
  ships `Req []` — no BAR/HP/DUR gate at all (contrast Kiryu's `Req [BAR
  99]`, §10). **Eighth author** to carry `DURATION/DELAY/COLOR` on the
  AWAKENING entry (finding 2).
- **`SPECIAL "R"` is a Black Flash roller**: `COOLDOWN 10`,
  `Prop {VAR: "BlackFlash", DMG: "1", KNOCK: "1", NOSTUN, NOCANCEL, AWK2}`,
  branches `target5|hit|target|BlackFlash|hit5|Ult` — and, like three of
  Kiryu's four, **no `SPEC` node on it**. The `CHASE "Dash"` (`COOLDOWN 4`)
  carries `VAR: "BlackFlash"` too with ten branches (`ragdoll|hitv|
  hitragbf|BlackFlash|hit|hitrag|target7|hitr1|hit1|hitrag2`), and `spawn`
  branches to `black flash` — `Skill_Variant`-style `Prop.VAR` (finding in
  §10) now aimed at a timing minigame instead of a style picker. Entry
  `Req` uses only existing kinds (`DUR ×2` on `Mesh`/`spawn`, `HP ×1` on
  `Death`).
- **Awakened keys re-use base slots**: `Dismantle`, `Drastic Rush`,
  `Cleave`, `Reticulation` (keys 1–4, awakened via `AWK2`) share slots with
  `The First Fist`…`Slaughter Demon` (keys 1–4), and five utilities
  (`Mesh`, `spawn`, `Death`, `Block`, `passive`) all park on KEY 1 — the
  same motive as §9's base/MAX overlap (`E_DUPLICATE_KEY ×8`). Base skills
  carry `TOOL TIP`s (`Focus+Miss`, `Air`, `M1,Dash,R`, `Focus`); awakened
  tips are `Air`/none.
- **`USEONDEATH` on `Death`** — the **sixth community kit** after Dio,
  UNL, CorvusYT, Shinjuku Gojo (§9) and Kiryu (§10) — gated on
  `Req [{AMOUNT 0.1, FLIP, HP}]` (inverted health gate) with
  `Prop {DMG 1.675, KNOCK 1}`; `spawn` (`Req [DUR]`) branches to
  `black flash`.
- Events by kind (23 kinds): `VISUAL ×1618 PARTICLE ×656 SFX ×405
  WAIT ×332 ANIM ×221 VELO ×160 STATE ×154 TAG ×137 BRANCH ×98
  HITBOX ×95 SKILL ×40 LOOP ×36 HITCNCL ×23 GRAB ×11 HPGIB ×8
  SETMELEE ×6 PROJECTILE ×6 SETCD ×5 COUNTER ×4 TELEPORT ×3
  EVGIB ×3 ULTGIB ×2 LOOK ×2` — its 656 PARTICLE nodes carry
  **`RUN IN SERVER` ×69**, the kit's only novel field: the corpus grows
  to **9 kits / 629 nodes** (finding 1) and `W_UNKNOWN_FIELD ×69` matches
  it exactly.
- **Breaks the clear streak**: `W_VISUAL_UNKNOWN_EFFECT ×1 on
  `HighlightOutline`` — a name no kit and no docs row has used before,
  straight onto the 48-list candidate list (finding 5).
- ANIM: `W_ANIM_USE_UNK ×162 across 77 distinct pairs` (known ×45) —
  low/mid-index pairs dominate (`[2,7] ×9, [22,3] ×8, [21,8] ×7`,
  finding 4), plus `W_ANIM_CUT ×72`.
- Lint baseline: **42 errors / 429 warnings**:
  `E_BRANCH_MISSING ×36` (dangling `nil`/`OnWakeUp`/`Divergent`/`clash`
  labels and `mode`/`V.Finisher` targets), `E_EMPTY_BRANCH ×3`,
  `E_VISUAL_BAD_COLOR ×3`; `W_ANIM_USE_UNK ×162, W_ANIM_CUT ×72,
  W_UNKNOWN_FIELD ×69, W_TAG_NOOP ×36, W_HITBOX_NO_STUN ×17,
  W_VISUAL_NO_LIFETIME ×16, W_HITBOX_NO_DMG ×16, W_BRANCH_SPACES ×10,
  E_DUPLICATE_KEY ×8, W_STUN_GAP ×5, W_VELO_ZERO ×5, W_ZERO_COOLDOWN ×5` —
  real WIP debt, not capture damage (every frame gate green).
- Page: **two comments** — RandomGuy first reports *"something is making
  you stunned so nothing works while using it"*, then self-diagnoses
  *"you did multiple branches in block move and every single of them had no
  stun and no cancel"* — on-page QA that matches our `W_HITBOX_NO_STUN ×17`
  / `E_EMPTY_BRANCH ×3` reading of the same kit. Footer: the **Yuji Sound
  IDs** block (9 shown / 51 total) and **Yuji Mesh IDs (13)** (Domain
  Expansion, Slaughter Demon, Scissor frames…) plus a "More Yuji
  Movesets" strip (M1 Killer, Honored vessel, Modulo Yuji, Shinjuku
  Yuji ×2).

## 12. Kit K — M1 Killer

`community-233a2e55-bb84-4ace-9dc1-13754bd419d5` — title *"M1 Killer"*,
Theme **Yuji Itadori**, Base **Vessel**, Series *Jujutsu Kaisen*, credit
@Thuso200 (creator slug `thuso200-f73bc318`), Source: user submission,
updated 2026-11-09, description *"M1's and dash / Blackflash and
Dismantle"*, **0 comments** / 359 copies / no shares. The smallest kit in
the corpus: a custom five-hit M1 chain, one dash chase, two combat skills
— and another ecosystem's summon debris still wired into it.

### Capture

2 chunks (`7,611 / 765` = 8,376 b64 chars → 6,281 bytes) — **first try,
zero repairs**: WALK OK, FULL DECODE == FCS (47,066), `decodeCode`
clean. Single-block frame (`FHD=0x60`, `fcsFlag=1`, one compressed
block), the same clean shape as Kiryu §10 — and 572 chars smaller than
Kiryu's 8,948, taking the "smallest kit in the corpus" title.

### Kit profile

**10 entries, 240 events across 12 kinds** — the sparsest kit yet (next
smallest: Kiryu, 21 entries / 352 events):

- **Slot map**: `MELEE ×5` (named literally `1`–`5` — the M1 chain),
  `CHASE ×1`, `SKILL ×4`. **No `AWAKENING` entry at all** — instead the
  `STATS` marker skill (KEY 1) carries `Prop {AWK, AWK2, USE, REP2}`
  (`REP2` = "Prevent Override", docs 17).
- The M1 chain's branch labels are community-quirk grade: `tar`,
  `KOKASZHEIN|tar`, `THE ZONE|tar|AH` across the five melee entries; the
  `CHASE "Unnamed"` (CD 6) branches `Hit`.
- `Blackflash` (KEY 1, CD 0, 36 nodes) branches `AHA`; `Dismantle`
  (KEY 2, CD 0, 45 nodes — the longest timeline) runs `TAG CHECK` on
  **`AGITO` and `MAHORAGA`** — Ten Shadows labels dangling
  (`E_BRANCH_MISSING ×2`) whose names match the Meguna/Loki summon
  instructions verbatim ("summon mahorga … summon agito 2", the descs of
  `community-848ddc93`/`community-e43bd8d8`) — copy-paste lineage from
  that ecosystem, dangling here on a pure Yuji kit.
- **`Cursed strikes` (KEY 2) is an empty skill**: `Line=0`, zero nodes —
  the corpus's first **`E_EMPTY_LINE`** (code pre-existed in
  `lib/validate.ts:463`; no kit had ever tripped it): a placeholder the
  author never filled. It shares KEY 2 with `Dismantle`, as `STATS`
  shares KEY 1 with `Blackflash` (`E_DUPLICATE_KEY ×2`).
- **Zero gates**: every entry ships `Req []`; no `SPECIAL`, no
  `CONNECT`, no `SPEC` anywhere (`dbg_facts` all-empty) — the first
  round-2 kit whose Req vocabulary has nothing to report.
- Events by kind (12 kinds): `VISUAL ×116 SFX ×24 WAIT ×23 STATE ×21
  ANIM ×17 VELO ×17 HITBOX ×10 PARTICLE ×6 LOOP ×2 TAG ×2 BRANCH ×1
  HITCNCL ×1` — VISUAL-heavy (48 % of events), and the single `HITCNCL`
  window is `TIME 0.000001` (sub-microsecond — a zero-length
  hit-confirm).
- **Novel fields: none on every kind** — its `RUN ON SERVER ×29` is the
  *known* key, so the `RUN IN SERVER` corpus stays **9 kits / 629
  nodes** (finding 1) and `W_UNKNOWN_FIELD` never fires.
- **`W_VISUAL_UNKNOWN_EFFECT ×1: `HighlightFocus``** — the *older*
  documented gap (first logged via Choso, also tripped by Dot's Ryu and
  IDK Sukuna), not a new name: §11's streak-breaker was
  `HighlightOutline`, this is back to the known offender (finding 5).
- ANIM: `W_ANIM_USE_UNK ×16 across 13 distinct pairs` (known only ×1) —
  a thin spread like `[2,2] ×2, [19,4] ×2, [22,3] ×2` (finding 4).
- Lint baseline: **4 errors / 36 warnings** — second-fewest errors (after
  Kiryu §10) and the fewest warnings of any kit with real content:
  `E_BRANCH_MISSING ×3` (`Air`, `agito2`, `mahoraga`), `E_EMPTY_LINE ×1`;
  `W_ANIM_USE_UNK ×16, W_ANIM_CUT ×8, W_ZERO_COOLDOWN ×4` (all four
  skills CD 0), `W_HITBOX_NO_STUN ×4, E_DUPLICATE_KEY ×2,
  W_VISUAL_UNKNOWN_EFFECT ×1, W_LOOP_NOOP ×1`.
- Page: **0 comments**; footer the usual **Yuji Sound IDs** block (8
  shown / 51 total) + **Yuji Mesh IDs (13)**, and a "More Yuji
  Movesets" strip that surfaces two not-yet-decoded kits — *Honored
  vessel* `community-8382426e-…` and *Yuji itadori*
  `community-ad442f22-…` — alongside Kit J, Modulo Yuji and Shinjuku
  Yuji (leads, §32).

## 13. Kit L — Loki (Meguna ecosystem)

`community-e43bd8d8-2b0f-493d-8aea-9c7e27d1ff38` — title *"Loki"*,
Theme **Meguna**, Base **Vessel**, Series *Jujutsu Kaisen*, credit @Loki
(creator slug `loki-0cf2e58f` — **the same creator as the Meguna Move
Swap, §4**), Source: user submission, updated 2026-11-29, description =
the summon instructions (*"summon mahorga use 2+4 in tens shadow mode …
load my map first on work shop name Meguna Map"*), **0 comments** / 171
copies. The second kit of that ecosystem: a two-form, four-key
mode-switcher where every base slot names **two** techniques at once.

### Capture

2 chunks (`7,503 / 1,885` = 9,388 b64 chars → 7,041 bytes) — **first
try, zero repairs**: WALK OK, FULL DECODE == FCS (75,090), `decodeCode`
clean. `fcsFlag=2` single compressed block (`FHD=0xa0`).

### Kit profile

**10 entries, 265 events across 15 kinds** — `VISUAL ×100 WAIT ×40
ANIM ×21 STATE ×21 SFX ×19 TAG ×18 HITBOX ×15 SKILL ×13 HPGIB ×4
VELO ×4 CONNECT ×3 SPECIAL ×2 GRAB ×2 LOOP ×2 BRANCH ×1`. **No
PARTICLE nodes at all**, so the `RUN IN SERVER` corpus stays **9 kits /
629 nodes** (finding 1) and `profile_kit.ts` reports novel: none on
every kind.

- **Slash-paired technique slots**: each base skill (Prop `AWK`) names
  two moves in one key — `Cleave/Nue` (K1, CD 15, `DMG 1`),
  `Dismantle/Kamutoke` (K2, CD 15), `World Cutting Slash/Round Deer`
  (K3, CD 40, `Req [AIR FLIP]` — inverted air gate),
  `Malevolent Shrine/Piercing Water` (K4, CD 60) — switched by
  `Prop.VAR ∈ {tw, use, mahoraga}` with matching branch labels
  (`tw|kuy|var`, `1|mahoraga|var|peak|use`); `SPECIAL "Shrine/Ten
  Shadows"` (CD 1) closes the base form. The `VAR` vocabulary grows
  again (Kit I `Skill_Variant`, Kit J `BlackFlash`, now `tw`/`use`/
  `mahoraga` — open question 2).
- **Awakened form (Prop `AWK2`)** re-uses keys 1–4: `Strong
  Dismatle/Chant` [sic] (CD 2), `Divine Flame/Malevolent Shrine`
  (CD 2), `Cleave Rush` (CD 5), `Kamutoke` (CD 5) — complementary
  `AWK`/`AWK2` pairs **pass lint without a single `E_DUPLICATE_KEY`**,
  the same legal overlap §9 documented (finding 6, second instance).
- **`AWAKENING "Heian Era"` — the heaviest gate yet**: `DURATION 600`
  (10 minutes), `DELAY 2`, `COLOR "100,40,40 10,10,20"`, `Req
  [{ULT FLIP}, {BAR AMOUNT 99}]` — full special bar **plus** an
  inverted ULT trigger — with `Prop {NOCANCEL, NOSTUN}` and the kit's
  longest timeline (49 nodes). **Ninth author** of the
  `DURATION/DELAY/COLOR` triple (finding 2), and two schema facts ride
  along: the **second `BAR` gate** after Kiryu (§10) and the **first
  entry-level `ULT` gate** in the corpus — `Req` kinds grow to
  `HP/AIR/DOMAIN/DUR/BAR/ULT` (finding 2).
- `CONNECT ×3` all carry the known `{"m":null,"t":"numeric","v":"inf"}`
  envelope (same shape Shinjuku Gojo introduced, §9); the SPECIAL's
  `SPEC` free-text names (`Cleave`, `Incantation` — `SPEC` = "Special
  name" per `lib/blocks.ts`/docs 17) add two more values to the
  observed set alongside Kit I's `Combat Instincts`/`Domain
  Amplification`/`Rhythm`.
- **Lint baseline: 1 error / 36 warnings** — `E_WAIT_NAN ×1`
  (`Heian Era`'s timeline has a `WAIT` with no numeric `TIME` — the
  code pre-existed at `lib/validate.ts:153`);
  `W_ANIM_USE_UNK ×20 across 13 distinct pairs with **known ×0** —
  *every* ANIM use in the kit is uncataloged (`[4,6] ×4, [7,6] ×4,
  [4,4] ×2`, finding 4), `W_ANIM_CUT ×8, W_HITBOX_NO_DMG ×4,
  W_VELO_ZERO ×2, W_STUN_GAP ×1, W_LOOP_NOOP ×1`.
- **Returns to a VISUAL clear**: all 100 `EFFECT` names are in the
  48-list (`dbg_eff` unknown: []) — the first clear since §10, after
  Kit J's `HighlightOutline` break (finding 5).
- Page: **0 comments**; the generic **Recommended Sound IDs** block (9
  shown — including Gojo's `Lapse Blue Pull` and a `Black Flash Hit`
  recommended onto a Meguna kit), and a **"More Meguna Movesets" strip
  that dumps four new leads** (§32): *Space's Meguna (WIP)*
  `community-81325e11-…`, *nunyaboi's Meguna*
  `community-2378f3d0-…`, *Meguna/Heian Sukuna* `meguna-heian-sukuna`,
  *devstrike meguna* `devstrike-meguna` — plus the already-known
  `community-848ddc93` (hub page).

## 14. Kit M — 16F sukuna

`community-a7f5b8fd-d5d6-4400-8561-a6a654ff658c` — title *"16F
sukuna"*, Theme **Ryomen Sukuna**, Base **Vessel**, Series *Jujutsu
Kaisen*, credit @ChknGamer (creator slug `chkngamer-f4c63467`), Source:
user submission, updated 2026-11-29, description *"idk just figure it
out i guess also pls sub 2 me on yt :)"*, **0 comments** / 424 copies /
**the first kit in the corpus with a share (Shared ×1)**. A
base+awakened Sukuna kit with a shipped test skill and a domain that
runs 219 nodes.

### Capture

3 chunks (`7,587 / 8,000 / 3,601` = 19,188 b64 chars → 14,391 bytes) —
**first try, zero repairs**: WALK OK, FULL DECODE == FCS (135,228),
`decodeCode` clean. `fcsFlag=2`, **2 compressed blocks** (`FHD=0xa0`).

### Kit profile

**15 entries, 740 events across 17 kinds** — `VISUAL ×274 WAIT ×128
SFX ×107 SKILL ×82 ANIM ×52 STATE ×27 HITBOX ×18 VELO ×13 BRANCH ×10
HITCNCL ×10 SPECIAL ×8 PARTICLE ×2 ULTGIB ×2 HPGIB ×2 TAG ×2 LOOP ×2
SETCD ×1`:

- **`AWAKENING "Supreme Presence"`** (`DURATION 60`, `DELAY 0`,
  `COLOR "242,77,22 212,67,19"`, ungated `Req []`,
  `Prop {NOSTUN, REP, NOCANCEL}`) — **tenth author** of the
  `DURATION/DELAY/COLOR` triple (finding 2).
- **M1–M4 melee chain** where `M3 (Credit to M1chael_jack)` carries an
  author credit *inside the entry name*, and `M4` fans out to **nine
  branch labels** (`up|knockhit|downhit|upmiss|knock|knockmiss|
  downmiss|down|uphit`). `SPECIAL "RCT"` (CD 25, `KEEP`) sits beside it.
- **Base form** (`AWK`): `Dismantle` (K1, `TIP "HOLD"`, `DMG 0.15`),
  `Cleave` (K2, `DMG .35`, `KNOCK 1.25`), `Heave` (K3, `TIP "TARGET"`,
  `KNOCK 2.5`), `True Jujutsu` (K4, `REP/REP2`, branch `nobf`).
- **Awakened form** (`AWK2`): `Killer Slashes` (K1), `Open: Shrine`
  (K2, 75-node timeline, `DMG 1.5`, `KEEP`), `Heavy Chop` (K3),
  **`Malevolent Shrine` (K4, CD 60, a 219-node timeline — the longest
  single skill in round 2 — gated on `Req [{DOMAIN FLIP}, {AIR FLIP}]`,
  both inverted)**, and **`shrine_test` (K4, CD 90, `INV`, branches
  `shrine summon|Slice`) that sets *both* `AWK` and `AWK2`** — visible
  in every form, which is exactly what breaks the complementary-pair
  rule and produces the kit's `E_DUPLICATE_KEY ×1` (finding 6's edge
  case) while shipping a debug-looking skill in a 424-copy kit.
- **`SPECIAL SPEC` free-text explodes to six values** in one kit —
  `Fluttering Pounce ×2, Cleave ×2, Combat Instincts, Limitless,
  Convergence, Lurking Shadow` — most of them *other characters'*
  moves (Gojo's Limitless, Choso's Convergence…), growing the observed
  `SPEC` vocabulary to nine names (with Kit I's three and Kit L's two).
- **Lint baseline: 4 errors / 65 warnings** — `E_WAIT_NAN ×4`
  (`Supreme Presence` ×2, `Malevolent Shrine` ×2 — the second kit in a
  row with numeric-less `WAIT`s, after §13);
  `W_ANIM_USE_UNK ×37 across 20 pairs` (known ×10, `[2,15] ×5,
  [6,2] ×4, [12,4] ×4`, finding 4), `W_ANIM_CUT ×13, W_STUN_GAP ×8,
  W_HITBOX_NO_STUN ×2, W_HITBOX_NO_DMG ×2, E_DUPLICATE_KEY ×1,
  W_LOOP_OVERREACH ×1`.
- **`W_VISUAL_UNKNOWN_EFFECT ×1: `HighlightCore``** — the *original*
  docs-11 gap again (after §13's clear, finding 5); only 2 `PARTICLE`
  nodes, both known fields, so the `RUN IN SERVER` corpus stays **9
  kits / 629 nodes** (finding 1); `profile_kit.ts` novel: none on
  every kind; no `CONNECT` nodes.
- Page: **0 comments**; footer the **Heian Sukuna Sound IDs** block (8
  shown / 43 total — Strong Dismantle/Furnace/Fuga sounds) + **Sukuna
  Mesh IDs (5)** (Incomplete Shrine, Sukuna Mouth, Kamutoke, Hiten),
  and a "More Sukuna Movesets" strip adding **two new leads** (§32):
  *IZSeal's Heian Sukuna* `izseals-heian-sukuna-jjs-moveset-code` and
  *Pre-Shinjuku Sukuna* `pre-shinjuku-sukuna`.

## 15. Kit N — Rose's 15F Sukuna (W.I.P)

`community-1c8f49e7-c587-45c8-aa35-4ee0f13d901a` — title *"Rose's 15F
Sukuna (W.I.P)"*, Theme **Ryomen Sukuna**, Base **Vessel**, Series
*Jujutsu Kaisen*, credit @Rozeuki (creator slug `rozeuki-88602218`),
Source: user submission, updated 2026-11-21, description warns *"this
moveset is still W.I.P, so not everything is complete and is somewhat
scuffed"*, **2 comments** / 360 copies / Shared ×1. The author's own
comment says it all: an unfilled `<PLACEHOLDER>` awakening and an empty
skill sitting next to dialogue-titled moves.

### Capture

2 chunks (`7,456 / 788` = 8,244 b64 chars → 6,181 bytes) — **first try,
zero repairs**: WALK OK, FULL DECODE == FCS (53,248), `decodeCode`
clean. Single-block frame (`FHD=0x60`, `fcsFlag=1`).

### Capture forensics: the truncated comment-code

The kit's 2nd comment (the author's, "Fix / updated code", 27d ago:
*"Changes on Cleave VFX, Custom M1's added, 4th move at some point
(W.I.P) ult animation"*) embeds a **second, newer `KLUv/` string** —
and the site **truncates it with `…`** (visible prefix
`KLUv/aBS/QQATHU…` vs the page code's `KLUv/WAAz93AA…`, so they are
distinct codes). Comment-embedded codes are therefore unrecoverable via
the page fetch — the same truncation class as search-snippet codes
(docs 16, SOURCES notes). **The captured code is the pre-fix version**;
the author's update lives only in that truncated comment (a staff 👍
replies).

### Kit profile

**7 entries, 117 events across 14 kinds** — `PARTICLE ×41 VISUAL ×23
WAIT ×13 SFX ×10 STATE ×8 ANIM ×7 HITBOX ×3 VELO ×3 TAG ×3
PROJECTILE ×2 HPGIB ×1 LOOP ×1 TELEPORT ×1 BRANCH ×1` (PARTICLE is the
top kind at 35 %, all known fields):

- **`AWAKENING` is literally `<PLACEHOLDER>`** — `DURATION 0`,
  `DELAY 0`, `COLOR "160,0,0 160,45,65"`, one node, no props: the
  triple is present (finding 2's **eleventh author**, with the caveat
  that every value is an unfilled stub) and it doubles as open
  question 3's first *entry-name* instance of the convention.
- Dialogue-titled skills `KEY 1–5`, **all `COOLDOWN 0`**
  (`W_ZERO_COOLDOWN ×6` with `Spawn`): `Dismantle` (branch
  `Target|Death :p` — an emoji branch label), `Cleave Barrage`
  (`Target|finisher`), `"Are you going to scram?"`, **`"No You Don't"`
  — the corpus's second empty skill (`E_EMPTY_LINE`, after §12)**, and
  `Tattoos` (`TIP "Toggleable"`, branches `Normal|Clothing` — a
  cosmetic toggle; its `TAG` points at dangling branch `nil`,
  `E_BRANCH_MISSING ×1`).
- **`Spawn` sits on `KEY 999`** — the first out-of-range key in the
  corpus — with `Prop {REP, USE, AWK, AWK2}` (both visibility flags,
  like §14's `shrine_test`, but on a *unique* key so it trips no
  duplicate error) — a present-in-every-form utility.
- `E_WAIT_NAN ×1` (`"Are you going to scram?"`) — the **third kit in a
  row** with a numeric-less `WAIT` (§13, §14, §15).
- **`W_VISUAL_UNKNOWN_EFFECT ×1: `HighlightOutline`` — the name §11
  introduced now *repeats* (×2 across two kits), the corpus's first
  doubled unknown effect: no longer a one-kit anomaly, it moves up the
  48-list candidate list (finding 5).
- ANIM: `W_ANIM_USE_UNK ×4 across 3 pairs` (known ×0) — the quietest
  ANIM profile in round 2 (finding 4).
- **Zero gates**: all `Req []`, no `SPECIAL`/`CONNECT`/`SPEC`
  (`dbg_facts` all-empty — after §12, the second such kit); the 41
  `PARTICLE` nodes carry only known fields, so the `RUN IN SERVER`
  corpus stays **9 kits / 629 nodes** (finding 1).
- Lint baseline: **3 errors / 15 warnings** — `E_WAIT_NAN ×1,
  E_EMPTY_LINE ×1, E_BRANCH_MISSING ×1`;
  `W_ZERO_COOLDOWN ×6, W_ANIM_USE_UNK ×4, W_ANIM_CUT ×2,
  W_HITBOX_NO_STUN ×1, W_STUN_GAP ×1, W_VISUAL_UNKNOWN_EFFECT ×1`.
- Page footer: the same **Heian Sukuna Sound IDs** (8/43) + **Sukuna
  Mesh IDs (5)** blocks as §14, and the same "More Sukuna Movesets"
  strip (leads already recorded in §32).

## 16. Kit O — 15-Finger Sukuna (base only)

`community-74cf42f7-6429-4c32-96ff-aa9782e235b5` — title *"15-Finger
Sukuna"*, Theme **Ryomen Sukuna**, Base **Mahoraga** (the corpus's
first Mahoraga-base kit), Series *Jujutsu Kaisen*, credit @Muhahaqq
(creator slug `muhahaqq-89be5d97`), Source: user submission, updated
2026-11-09, description *"Just a Simple Sukuna Moveset Base Only And Own
Work"*, **0 comments** / 533 copies / Shared ×1 — the most-copied kit
in round 2 — and the **smallest capture in the corpus**: the whole
page is a single chunk.

### Capture

**1 chunk, single fetch** (`3,912` b64 chars → 2,932 bytes; code and
footer share the page's only chunk) — **first try, zero repairs**:
WALK OK, FULL DECODE == FCS (**14,151**), `decodeCode` clean.
Single-block frame (`FHD=0x60`, `fcsFlag=1`). Less than half of M1
Killer's 8,376 — the smallest kit yet by a wide margin.

### Kit profile

**12 entries, but only ~5 have content — 81 events across 11 kinds**
(`VISUAL ×29 WAIT ×11 ANIM ×9 SFX ×8 STATE ×7 VELO ×6 HITBOX ×5
HPGIB ×3 BRANCH ×1 LOOP ×1 HITCNCL ×1`). **Half the kit is empty
shells: `E_EMPTY_LINE ×6` — a record** — `Melee 1`–`Melee 4` (the
entire M1 chain), the `CHASE "How Fast"`, and the awakening itself:

- **`AWAKENING` is named `"No Ult Because im lazy"`** — `Line=0`,
  `DURATION 0`, `DELAY 0`, `COLOR "255,255,255"` (pure white): the
  twelfth `DURATION/DELAY/COLOR` author (finding 2), second stub after
  §15, and the most honest WIP label in the corpus.
- Content that *is* there: `Dismantle` (K1, CD 4.25 — the only
  non-zero cooldown; its branch target `finisherr` [sic] dangles,
  `E_BRANCH_MISSING ×1`), `Guts Impact` (K2, 17 nodes), `True Curse`
  (K3, 17 nodes), `sukuna's waist` (K4, a single node), `SPECIAL
  "Slash"` (CD 0, `Req [{DUR, DURABILITY: 200}]` — the documented
  durability amount riding inside a Req envelope, docs 14/`lib`), and
  **`Spawn Animatione` [sic] (K6 — keys skip 5 — `ADD`,
  `Req [{DUR}]`, `Prop {USE, AWK, AWK2}`, the corpus's third
  both-flags utility after §14/§15, passing because K6 is unique)**.
- **No `PARTICLE` at all** → `RUN IN SERVER` corpus stays **9 kits /
  629 nodes** (finding 1); `profile_kit.ts` novel: none on every
  kind; no `CONNECT`/`SPEC`.
- **VISUAL clear**: all 29 `EFFECT` names in the 48-list (`dbg_eff`
  unknown: []) — the second consecutive clear after §15 (finding 5).
- ANIM: `W_ANIM_USE_UNK ×9 across 7 pairs` (known ×0, `[2,11] ×3`
  leading, finding 4); `W_ANIM_CUT ×5, W_ZERO_COOLDOWN ×4,
  W_HITBOX_NO_STUN ×1, W_HITBOX_NO_DMG ×1`.
- Lint baseline: **7 errors / 20 warnings** — `E_EMPTY_LINE ×6,
  E_BRANCH_MISSING ×1; W_ANIM_USE_UNK ×9, W_ANIM_CUT ×5,
  W_ZERO_COOLDOWN ×4, W_HITBOX_NO_STUN ×1, W_HITBOX_NO_DMG ×1` — the
  highest error count since CorvusYT's library pack, and every one of
  them a WIP placeholder rather than corruption (every frame gate
  green).
- Page footer: the same **Heian Sukuna Sound IDs** (8/43) + **Sukuna
  Mesh IDs (5)** blocks and "More Sukuna Movesets" strip as §14/§15
  (leads already recorded, §32).

## 17. Kit P — yuji black flashes

`community-2336f395-2c62-417a-aaf1-a5446fa6a2cf` — title *"yuji black
flashes"*, **Theme: Unknown** (the corpus's first Unknown-theme kit —
the page footer therefore advertises *Gojo* Sound IDs, 1,346 of them,
including `Black Flash Hit`), Base **Vessel**, credit @Tango/KSJGLWOA
(creator slug `tango-ksjglwoa-ac368b6b`), Source: user submission,
updated 2026-11-09, description *"Yuji black flashes ,"*, **0
comments** / 413 copies / no shares.

### Capture

2 chunks (`7,637 / 5,619` = 13,256 b64 chars → 9,940 bytes) — **first
try, zero repairs**: WALK OK, FULL DECODE == FCS (**159,346**,
`fcsFlag=2`), `decodeCode` clean. Two compressed blocks
(`#0[9..8985) #1[8985..9940)`).

### Kit profile

**3 entries — the leanest skill set in round 2 — but 364 events across
12 kinds** (`VISUAL ×154 PARTICLE ×73 SFX ×43 WAIT ×25 ANIM ×19 VELO
×18 STATE ×12 LOOP ×6 HPGIB ×6 HITBOX ×3 GRAB ×3 BRANCH ×2`):

- Entries `Unnamed` (K1), `blackflash` (K2), `Finisher` (K3), **all
  `CD 0` and all carrying `Prop {INV: true}`** — an entry prop flag we
  have not seen anywhere in round 2. No awakening, no M1 chain, no
  utility/spawn: a three-move black-flash demo.
- **`RUN IN SERVER` returns**: 4 of the 73 `PARTICLE` nodes carry it —
  the corpus grows to **10 kits / 633 nodes** and `W_UNKNOWN_FIELD ×4`
  in this kit's lint *is* that field (finding 1's mechanism,
  `validate.ts:118`: "kept as-is (the game ignores unknown fields)").
- Branch labels are wild: `blackflash` and `Finisher` use the
  **Cyrillic `в`** as a branch name, `Finisher` also points at a
  dangling `BF` target twice (`E_BRANCH_MISSING ×2`), and every entry
  has `E_WAIT_NAN ×1` — **all three WAITs are non-numeric** (fourth
  kit in a row, the streak from §13–§16).
- **VISUAL clear**: all 154 `EFFECT` names in the 48-list — the
  biggest VISUAL volume of round 2 *and* the second consecutive clear
  with §16 (finding 5). `W_VISUAL_ZERO_SIZE ×3` = `SIZE -100`
  (negative multiplier: nothing renders).
- **`GRAB ×3`** — the docs-08 limb-grab kind keeps showing up (Choso,
  Dot's, IDK had it too); no `Req`/`CONNECT`/`SPEC` anywhere
  (`dbg_facts` all-empty, the third such kit after §12/§16); `TAG`s:
  `PROJECTILE TAG → PARTICLE:nil ×3` (projectile visuals pointed at
  particle slots) and `VISUAL TAG nil ×12`.
- ANIM: `W_ANIM_USE_UNK ×16 across 8 pairs` (known ×3 — a rare
  partial match, `[17,24]/[2,4]/[10,22] ×3` each, finding 4).
- Lint baseline: **5 errors / 32 warnings** — `E_WAIT_NAN ×3,
  E_BRANCH_MISSING ×2; W_ANIM_USE_UNK ×16, W_ANIM_CUT ×6,
  W_UNKNOWN_FIELD ×4, W_ZERO_COOLDOWN ×3, W_VISUAL_ZERO_SIZE ×3`.
- Footer "More Vessel Movesets" strip: `community-fa2bc1e4-…` —
  **Kit J's own page under its real title *"its yuji itadori with
  s1,ult wip"*** (not a new lead; the strip just lists it differently)
  plus the already-recorded `community-848ddc93-…` Meguna(shadow
  vessel).

## 18. Kit Q — Honored vessel

`community-8382426e-3d88-4a56-8dee-20e95a7082a3` — title *"Honored
vessel"*, Theme **Yuji Itadori**, Base **Vessel**, credit
@ohiosigmaplease917 (creator slug `ohiosigmalease917-c5af4a58`),
Source: user submission, updated 2026-11-09, description *"This work
is based on a Yuji Itadori with Gojo's abilities. It's a
work-in-progress character, so many things are still missing. Use it
however you want, just don't steal it."*, **0 comments** / 281 copies
/ Shared ×1 — a **Yuji body wearing Gojo's entire moveset**, and the
**first kit in round 2 to lint fully clean**.

### Capture

**1 chunk, single fetch** (1,180 b64 chars → 885 bytes; unpadded
base64 tail `…C6fDUV0zDV` — no `=` padding, decoder handles it) —
**first try, zero repairs**: WALK OK, FULL DECODE == FCS (**3,789**),
`decodeCode` clean. Single-block frame (`FHD=0x60`, `fcsFlag=1`).
Second-smallest capture after §16.

### Kit profile

**15 entries but only 24 events across 7 kinds** (`SKILL ×11 STATE ×4
SFX ×2 ANIM ×2 ULTGIB ×2 HPGIB ×2 SETCD ×1`) — skeletal by design,
the author's own WIP warning taken literally:

- **The whole Gojo vocabulary on a Vessel kit**: `Lapse blue`,
  `Reversal red`, `Rapid punches`, `Twofould kick` [sic], `Manji kick`
  (keys 1–5 under `Prop AWK`), then the **AWK2 twin row with the same
  keys** — `Lapse blue max`, `Reversal red max`, `Hollow purple`,
  `Infinite void`, `Manji kick` (keys 1–5 under `AWK2`), plus
  `adaptation` (K6), `Six eyes MAX` (K7), `Regen scalling` (K8),
  `Reverse Cursed Technique` (K0!), `Pasive heal` (**KEY `1e+100`** —
  the first astronomically-large key in the corpus).
- **The complementary rule plays out legally**: shared keys 1–5 split
  across AWK/AWK2 rows with *no* self-claiming entry — **0
  `E_DUPLICATE_KEY`**, confirming finding 6's diagnosis (the §14 error
  needs an entry claiming *both* flags on a *shared* key).
- **`Req [{AIM}]` on `Lapse blue` — the eighth entry-level Req kind**
  (after HP/AIR/DOMAIN/DUR/BAR/ULT and its DURABILITY variant,
  finding 2): an aim-assist gate we have not seen before.
- Prop bundles on the immortality/utility skills: `Reverse Cursed
  Technique` carries `DMG:"3"` (string), `USE, INV, AWK, NOCANCEL,
  USEONDEATH, AWK2, NOSTUN` — `INV` (seen §17) plus another
  `USEONDEATH` kit (sixth+), `NOCANCEL`/`NOSTUN` combos on
  `Infinite void` and `Pasive heal`.
- **Lint baseline: `ok=true`, 0 errors / 6 warnings — the first fully
  passing kit in round 2** (`W_ANIM_USE_UNK ×2, W_ANIM_CUT ×2,
  W_ZERO_COOLDOWN ×2`); ANIM `×2 across 1 pair` (thinnest yet,
  finding 4); no `PARTICLE` (corpus unchanged, finding 1); no
  `VISUAL` nodes at all (vacuous for finding 5); `dbg_facts`:
  `AIM ×1` only, no `CONNECT`/`SPEC`.
- Footer: **Yuji Sound IDs (51)** + **Yuji Mesh IDs (13)** (first
  Yuji mesh block: Domain Expansion, Slaughter Demon ×2, Scissor
  Circle/Frame ×3) and a "More Yuji Movesets" strip with **three new
  leads**: `modulo-yuji-jjs-moveset-code`, `shinjuku-yuji-1`,
  `shinjuku-yuji`.

## 19. Kit R — Yuji itadori (v2.5)

`community-ad442f22-7c42-4953-bd03-c1f736c3f01b` — title *"Yuji
itadori"*, Theme **Yuji Itadori**, Base **Vessel / Heian Sukuna**
(dual base), Series *Jujutsu Kaisen*, **same author as §18**
(@ohiosigmaplease917), Source: user submission, updated 2026-11-09,
description *"A new set of Yuji's moves with Gojo's moves and some
from Sukuna. Use it however you want, just don't steal it. **Version
v2.5**: We fixed some annoying bugs that were ruining your
experience."* — the first kit to carry a **version string** in its
description. **1 comment** (a guest replying to the no-steal note:
*"YOU CANT STEAL IT IF ITS SKILL NODE SLOP THAT IS PREMADE"*), 380
copies, no shares.

### Capture

**1 chunk, single fetch** (1,192 b64 chars → 894 bytes, padded tail) —
**first try, zero repairs**: WALK OK, FULL DECODE == FCS (**4,728**),
`decodeCode` clean. Single-block frame (`FHD=0x60`, `fcsFlag=1`).
Third-smallest capture (after §16/§18).

### Kit profile

**20 entries, 40 events, only 3 node kinds** — `SKILL ×23, WAIT ×9,
SPECIAL ×8` — the leanest *kind* palette in round 2 (no STATE, no
SFX, no ANIM, no HITBOX, no VISUAL at all):

- **Sibling of §18 with the same two-form architecture**: keys 1–9
  under `Prop AWK` (Gojo + Yuji: `Lapse blue`, `Reversal red`, `rapid
  punches`, `twofould kick`, `Cursed strikes`, `Crushing blow`,
  `Divergent fist` — with **`Prop VAR: "Black flash"`** — `Manji
  kick`, `cutting Slash`), keys 1–10 under `AWK2` (Gojo + Sukuna:
  `Lapse blue MAX`, `Reversal red MAX`, `Hollow purple`, `Infinite
  void`, `Dismantle strong`, `Open`, `rush of cleaves`, `Malevolent
  Shrine`, `World cutting Slash(1)/(2)`). Shared keys across rows,
  **zero `E_DUPLICATE_KEY`** — the second consecutive positive control
  for finding 6.
- **`Req [AIM]` again on `Lapse blue`** (this author's signature gate)
  and **`Req [ULT]` on SPECIAL `incantation`** (CD 1.5) — the second
  `ULT`-gated entry after §13; `SPEC` values `Cleave ×2` /
  `Incantation ×5` are both already in the vocab (§13).
- Lint baseline: **3 errors / 0 warnings — the first zero-warning
  kit of round 2**: `E_WAIT_NAN ×2` (`cutting Slash`, `World cutting
  Slash(2)` — WAIT non-numeric in 5 of the last 7 kits, §13–§19) and
  **`E_EMPTY_BRANCH ×1` on `Malevolent Shrine`** (empty branch `""` —
  the code exists since docs 12/13 but is new to round 2).
- No `PARTICLE`/`VISUAL`/`ANIM` nodes → corpus unchanged (finding 1);
  `dbg_facts`: `AIM ×1, ULT ×1` only; `unknown pairs: []` (0 ANIM
  nodes to be unknown).
- Footer: identical **Yuji Sound IDs (51) + Yuji Mesh IDs (13)** and
  "More Yuji Movesets" strip as §18 (its three leads already
  recorded).

## 20. Kit S — Meguna(shadow vessel) — a duplicate listing of §13

`community-848ddc93-e14f-4e27-97b9-bdd24db834a0` — title *"Meguna
(shadow vessel)"*, Theme **Meguna**, Base **Vessel**, Series *Jujutsu
Kaisen*, credit @chayalopchaisri — **creator slug `loki-0cf2e58f`,
identical to §13's Loki**, Source: user submission, updated 2026-11-29
(same day as §13), description = the same summon instructions
("mahorga use 2+4 in tens shadow mode… upload my map"), **0 comments**
/ 312 copies, no shares.

### Capture

2 chunks (`7,470 / 1,806` = 9,276 b64 chars → 6,956 bytes) — **first
try, zero repairs**: WALK OK, FULL DECODE == FCS (**75,090** —
*byte-for-byte the same content size as §13's Loki*), `decodeCode`
clean. Single block (`FHD=0xa0`, `fcsFlag=2`).

### The finding: same kit, different key order

Every observable agrees with §13 — **identical 10-entry dump**
(`Cleave/Nue` … `Kamutoke`, `Heian Era` DUR 600 with
`Req [{FLIP,ULT},{BAR 99}]`), **identical lint histogram (1E/36W with
the same warning breakdown)**, identical event/kind profile (265
events / 15 kinds), identical FCS (75,090) — yet the compressed
strings differ (9,276 vs §13's 9,388 b64 chars). The proof of
equivalence: **recursively canonicalizing both documents (sort every
object's keys, including inside the nested JSON payload strings)
yields byte-identical output — 65,352 chars, `equal: true`**.

So the only difference is **JSON key order**: the editor re-serialized
the same document with a different field order between saves (raw
diffs are pure permutations — `GLOBAL`/`VOLUME` swapped inside an SFX
node, `TAG` node fields reordered — every permutation length-
preserving, hence the shared FCS). **KluvDoc key order is not
canonical** (new finding 7): zstd frame size is invariant under key
permutation while the compressed bytes are not, and *canonical deep-
sort + FCS equality is a duplicate-listing detector* — the hub's 267
kits include at least one pair of re-serializations of one kit under
two titles.

### Kit profile (shared with §13, recorded here for the page)

**10 entries, 265 events, 15 kinds** (`VISUAL ×100 WAIT ×40 ANIM ×21
STATE ×21 SFX ×19 TAG ×18 HITBOX ×15 SKILL ×13 HPGIB ×4 VELO ×4
CONNECT ×3 SPECIAL ×2 GRAB ×2 LOOP ×2 BRANCH ×1`); no `PARTICLE`
(finding 1); lint **1E/36W** — `E_WAIT_NAN ×1` on `Heian Era` (the
sixth WAIT-NAN kit) + `W_ANIM_USE_UNK ×20, W_ANIM_CUT ×8,
W_HITBOX_NO_DMG ×4, W_VELO_ZERO ×2, W_STUN_GAP ×1, W_LOOP_NOOP ×1`.
The VAR switcher (`tw`/`use`/`mahoraga`) and slash-paired slots are
exactly §13's — this page is that kit under another title.
- Footer: **generic "Recommended Sound IDs"** (9 rows incl.
  `Black Flash Hit`) — the first non-character sound block seen — and
  a "More Meguna Movesets" strip whose six entries are all already
  recorded (§4, §13, and the four open §32 leads).

## 21. Kit T — Space's Meguna (WIP)

Page: `community-81325e11-8c07-473e-8cba-bd5bb5f6b2a3`, Theme **Meguna**,
bases **Any / Vessel / Strongest of History**, series JJK, credit **@Space**
(creator slug `maxsarana12-03dd1c88`), user submission, updated 2026-11-09,
desc "Sukuna/Meguna for high quality with good VFX but very WIP." —
**"Authorized repost · Original creator: Space"**, **634 copies** (the
highest-copy lead of the four Loki-strip kits), **Shared ×2** (the corpus's
first kit with two shares; §14 logged the first `Shared ×1`), and **4
comments** ("tuff", "like this shit man", a review asking the author to make
`brutality` and `shred` look more different, and Bah's "the development of
this moveset was amazing, the vfx are truly exceptional").

Capture: 12 page chunks (7,511 / 8,000 ×10 / 569) → **88,080 b64 chars**,
**FCS 1,066,499 — FULL DECODE OK first try, no payload repairs** — but only
after fixing a capture-side bug of our own: `cat spm_p*.txt` sorted
lexicographically (`p0, p1, p10, p11, p2, …`) relocated the padded tail
(`…W2wI=`) to char 24,079, where every base64 decoder stopped (18,059 of
66,059 bytes decoded; the frame walk then died at block #2 with an absurd
length). Symptom signature and fix are in §1's forensics notes — explicit
numeric-order concatenation, never a raw glob.

Lint: **11E / 213W** — `E_BRANCH_MISSING×6` (M3's TAG CHECK → `Hiten`, plus
`Bone Breaker`'s five `Agito` body-part targets), `E_EMPTY_BRANCH×4`
(`Piercing Ox`, `Use`, `Nothing`, `Agito Summon 2`), `E_EMPTY_LINE×1`
(`Divine Mastery` — Line=0 with an empty branch list); warnings led by
`W_ANIM_USE_UNK×103`, `W_ANIM_CUT×44`, `W_HITBOX_NO_DMG×29`. **Zero new
lint codes** (every category pre-existing) and **no novel fields anywhere** —
`profile_kit.ts` reports `novel: none` for all 22 kinds; the 336 PARTICLE
and 968 VISUAL nodes carry the known `RUN ON SERVER`, so the
`RUN IN SERVER` corpus stays **10 kits / 633 nodes**.

Profile: **21 entries, 2,258 events across 22 kinds** — 58% of all events
are pure VFX (`VISUAL×968 + PARTICICLE×336`). Slots `SKILL×14, MELEE×4
(M1–M4), AWAKENING×1, SPECIAL×1, CHASE×1`. Entries: six passives
(`Spawn` + `ELEPHANT / DEER / BULL / ADAPTION / DOMAIN PASSIVE`, all
`Req [DUR]`), four base skills (`Dismantle | Divine Collapse`,
`Shred | Demolish`, `Aerial  Assault  | Serenity`, `Brutality` — tips
`UP`/`WIP`/`UP / WIP`/`WIP`, all `AWK`), the
`[滅]        Malevolent Shrine        [切]` awakening (`DURATION 150`,
`COLOR "100,30,30 0,0,0"`, gated `Req [BAR 99]` — the thirteenth
DURATION/DELAY/COLOR author, finding 2), a `Technique Swap` SPECIAL whose
branches span `Wind / Adaption / Shrine / Mahoraga / TEN SWITCH` (§4's
switch vocabulary inside a playable kit, though without §4's `Prop.VAR`),
`Dash` (CHASE), and the AWK2 set (`Precise Stream`, `Bone Breaker`,
`Supreme Martial Solution`, `Divine Mastery` — tips `HOLD×3`/`MODE`). Base
keys 1–4 (`AWK`) and AWK2 keys 1–4 are complementary twins: zero
`E_DUPLICATE_KEY` (finding 6's rule holds — fifth kit, after
§9/§13/§18/§19).

Oracles: `dbg_anim` **×103 unknown across 53 distinct pairs, known ×9 only**
(`[12,3]×6`, `[12,5]×6`, `[23,4]×4` … — mid-volume, mid-index spread);
`dbg_eff` **clear** (all 968 VISUAL effect names inside the 48-list);
`dbg_tags` 32 PROJECTILE-TAG pairs + 7 VISUAL-TAG pairs (`Wheel×26`,
`Agito×26`, `Mahoraga×7` …), no anomalies; `dbg_dupkey` KEY 1–4 ×2 each =
the base/AWK2 twins, `SKILL total: 14`.

Scale notes: FCS 1,066,499 is the corpus's **5th-biggest payload** (after
§9's 3,255,566, the §5 NPC remix's 2,648,800, §5's 2,341,041 and §11's
1,773,598). The domain rides a `DOMAIN PASSIVE` with branches
`Shrine Crumble / Shrine Blocking / Slash Particles / Shrine Hit / Slashes
/ …`; gib nodes show up as `HPGIB×7 (AMOUNT -500)`, `EVGIB×2`,
`ULTGIB×1 (AMOUNT -500)`; `SETCD×18` runs six `COOLDOWN 0` entries
(`W_ZERO_COOLDOWN×6`).

## 22. Kit U — Spider-Man (Vessel, Marvel crossover)

Will The Conqueror's web-slinging Vessel build — **a Marvel
crossover** (round 2's second non-JJK theme after Kiryu, §10), credited
`Source 📺 YouTube`:
the source video *["Spider-Man Moveset + Code!"](https://www.youtube.com/watch?v=F4lxjuSs6NM)*
(@Willtheconqueror3, 2026-09-27, 15,481 views / 308 likes) puts its own
code behind a Google Doc (`1UFleMoWV3trGLYSYzT9AARnctHDgBsYi-uu58f4MLPU`,
HTTP 500 from here) — but the hub page carries the full `KLUv/` string,
the "the hub re-hosts what videos gate" pattern from docs 19 §2. Page
updated 2026-09-29, **753 copies / Shared ×10**, 2 comments (guest
banana/o banter), Vessel strip footer; its Sound-IDs block is again the
generic Gojo list (§17's footer-not-kit-specific observation).

### Capture

- `https://jjsbuilder.com/moveset-codes/spider-man-jjs-moveset-code/` —
  3 page chunks → **2 code chunks** (`sm_p0`–`sm_p1` →
  `tmp/community_codes/sm_full.txt`; chunk 3 was footer),
  python-checked numeric concat: **14,236 b64 → 10,676 bytes**, single
  trailing pad (`…mdJI/8=`), magic `28 B5 2F FD`, frame descriptor `0xA0`
  → **FCS 86,952**.
  **Decode first try** — no repair, no substitution, concat checked
  before decode (the clean-capture run continues).
- Oracles: `validate_code` (below), `dump_kit` (15 entries / 417
  events), `profile_kit` (novel fields: **none** — every kind's fields
  already in the corpus vocabulary), `dbg_anim` (unknown 49 / known 8),
  `dbg_tags`, `dbg_scan` (bare-`WAIT`/`nil` sweep).

### Kit profile

- **15 entries**: `Suit` (SKILL KEY 1, `USE`+`AWK`+`AWK2`,
  `Req [{K_NAME:"DUR"}]` — a three-layer passive umbrella);
  `Spiderman M1`–`M4` (**4× MELEE custom M1 chain**, branch pairs
  `Hit|Velocity` / `Up Velocity|Up|Knock|Down|Velocity|Down Velocity|Hit`);
  `Web Swing` (SPECIAL, `air|crawl|crawl1|air2|ground`);
  AWK set `Web Shooters` (KEY 1, TIP `WALL`), `Spider Sense` (KEY 2 —
  a defensive `COUNTER` suite: melee/bullet/swarm + `ATTACK TYPE2
  "Bullet"/"Swarm"`), `Spider Lunge` (KEY 3, TIP `USE TWICE`,
  `VAR smut1` two-press state machine), `Kick Launch` (KEY 4);
  `No Holding Back` (**AWAKENING**, `DURATION 60`, `DELAY 0`, no COLOR,
  `Prop {INV}`); AWK2 set `Web Launch` (KEY 1, TIP `HOLD/WALL`),
  `Web Trap` (KEY 2), `Debris Throw` (KEY 3, 21 lines), `Uppercut`
  (KEY 4, `INV`).
- **Entry fields**: `NAME/K_NAME ×15`, `ADD/KEY/TOOL TIP ×9`,
  `COOLDOWN ×10`, `DURATION/DELAY ×1` each (no `COLOR`, no entry
  `Req` besides Suit's `DUR`); Prop vocabulary `USE, AWK, AWK2, REP,
  REP2, KEEP, INV, VAR` — all known.
- **417 events / 14 kinds**: `VISUAL 91, WAIT 60, ANIM 59, SFX 52,
  SKILL 44, VELO 38, STATE 31, HITBOX 14, BRANCH 8, PROJECTILE 8,
  TAG 5, COUNTER 3, LOOP 3, HPGIB 1`. The `HPGIB` node (AMOUNT 25)
  makes this the **seventh HPGIB kit / seventh author** (CorvusYT §8,
  IZSeal §13, Devstrike §13, Gojo §14, Pre-Shinjuku §14, nunyaboi §15).
- **Zero novel fields** (CorvusYT/Kiryu precedent) — but three idioms
  worth keeping: (a) the `TAG` **use-twice state machine**
  (`smut1`/`smut1a`, `SET`/`CHECK`/`ADD-REMOVE` + `BRANCH` jumps —
  press 1 runs the main line and sets `smut1`, press 2 jumps to `ut`
  which sets `smut1a` and clears `smut1`, press 3 hits the check on
  `smut1a` and jumps to the **empty** label `e` → nothing plays = a
  deliberate three-strikes dead end); (b) two persistent-mesh `VISUAL`s
  carrying the typed envelope `TIME {"m":null,"t":"numeric","v":"inf"}`
  — §9's `CONNECT.RANGE` envelope shape, now on a second field;
  (c) `BRANCH COLLIDED "crawl"` on 0.001-damage `Domain`-type
  `PROJECTILE`s (harmless floor-crawl probes that branch on contact,
  tagged `webshoot`/`dwebshoot`/`awkweb1`/`sprt`).
- Tags: `VISUAL TAG smwhc ×11, smmask ×2, hi??? ×1` (the literal
  `hi???` is a first); `PROJECTILE TAG` web-shoot family ×8.

### Lint baseline

`ok=false` — **6 errors / 95 warnings**, all author-logic, none
data-level (decode, FCS and `JSON.parse` all clean — no repair
warranted, unlike §5/§8/§20/§21):

- `E_BRANCH_MISSING ×3` — Web Swing's opening
  `{RANDOM:"air, air2", BRANCH:"nil"}` and Spider Lunge's `ut`-branch
  TAGs ×2 (`BRANCH:"nil"`): the author serialized "no jump target" as
  the Lua string `"nil"`. The `RANDOM`-only `BRANCH` node in the same
  kit (and the swarm branch: `{RANDOM:"s1, s2, s3"}` with no `BRANCH`
  key) shows the clean form the game accepts.
- `E_WAIT_NAN ×2` — bare `{K_NAME:"WAIT"}` at Spider Sense's line end
  and No Holding Back L9 (58 of 60 `WAIT`s carry `TIME`; same class as
  §17's three).
- `E_EMPTY_BRANCH ×1` — Spider Lunge's empty `e` label (the dead end
  described above).
- Warnings: `W_ANIM_USE_UNK×49` (23 distinct pairs, top `[3,7]×7`,
  `[1,9]×5`; known ×8), `W_ANIM_CUT×24`, `W_ZERO_COOLDOWN×9`,
  `W_HITBOX_NO_STUN×6`, `W_BRANCH_SPACES×2`, `E_DUPLICATE_KEY×2`,
  `W_ANIM_BAD_PREVIEW×2` (PREVIEW ends >1, e.g. `[0.769,1.0119]`),
  `W_HITBOX_NO_DMG×1`. **Zero `W_VISUAL_UNKNOWN_EFFECT`** — every
  effect name in the 48-list.
- `E_DUPLICATE_KEY ×2`: `Suit` (KEY 1 with **both** `AWK` and `AWK2`)
  collides with each layer twin — `Web Shooters` (AWK) and `Web
  Launch` (AWK2) — the §14 `shrine_test` mirror-image, one error per
  layer (see finding 6).

## 23. Kit V — Ferv´s Particle Library (Vessel, third merge-in library)

`- Ferv´s Particle Library -` — a **30-effect particle/VFX library**
published by @Omori (page credit) whose awakening-marker entry names
the real author: **fervente aka omori** (resolved by the source video's
description, below). Page updated 2026-09-13, **1,156 copies / Shared
×3**, 0 comments; `Source 📺 YouTube` →
*["AMAZING PARTICLE EMITTER CODE … PART 2"](https://www.youtube.com/watch?v=yjqClqtTp_c)*
(@dbslavras / 0sugars, 2026-09-06, 8,907 views / 196 likes), whose
description again puts the code behind a Google Doc
(`1WaxmDkbMbdoIuUcIWP5pZx0WqXOKiwx_t7EwsBgKN-Q`, HTTP 500) — the hub
page mirrors it a second time for docs 19's pattern 6. The video also
advertises two code-playlist leads (docs 19 §4). Footer = the generic
**Gojo Sound IDs** block ("1,346 total" — the §17 observation, now
explicitly titled per-character).

### Capture

- `https://jjsbuilder.com/moveset-codes/particle-vfx-library/` —
  4 page chunks → **4 code chunks** (`pv_p0`–`pv_p3` →
  `tmp/community_codes/pv_full.txt`), python-checked numeric concat:
  **25,808 b64 → 19,354 bytes**, trailing double pad (`…URTcDeiqg==`),
  magic `28 B5 2F FD`, descriptor `0xA0` → **FCS 296,185**.
  **Decode first try**, `JSON.parse` clean, no repair.
- Oracles: `validate_code` (**ok=true, 0 errors / 31 warnings** —
  the warnings are *all* `W_ZERO_COOLDOWN`), `dump_kit` (32 entries /
  479 events), `profile_kit` (novel fields: **none**, on all four
  kinds), `dbg_anim` (0 ANIM nodes), `dbg_eff` (0 VISUAL nodes,
  `unknown: []`), `dbg_tags` (no tags).

### Kit profile

- **32 entries — the library layout, third instance** (Kenjaku §2,
  CorvusYT §8): **30 named effect skills** `KEY 1–30`, all `CD 0`,
  all `Branch -` (no sub-timelines), each a self-contained VFX
  recipe — `Speed/Wind Lines`, `Generic Aura`, `Dark Energy/Explosion`,
  `Ground Burn`, `Flipbook Example`, `Defense`, `Glitch`, `Rising
  Light`, `Cool Energy Blast Thing`, `Punch/Impact`, `Hellish Orb`,
  `Radiance`, `Death Effect`, **`Truth-Seeking Orbs/Orb Template`
  (89 lines — the largest single skill)**, `Power-Up/Armageddon Aura`
  (44), `Kaio-ken/EVIL Aura`, `Spores Aura`, `Digital/Glitch Effect`,
  `Energy Glow/Ultra Instict(?)`, `Gravity Flare`, `Cool Pressure
  Aura`, `Jinwoo´s Aura` (Solo-Leveling nod), `Confetti`,
  `Ketchup (Trust)`, `Cosmic Flare`, `Spreading Smoke/Mist`,
  `Binary Spec`, `Maniac Aura`, `Pixel Spec`, `Explosion`;
- plus the **section-marker-as-AWAKENING** idiom (`- Ferv´s Particle
  Library -`, `DURATION 0`, `DELAY 0`, `Req [{K_NAME:"ULT"}]` —
  CorvusYT's `[MESHS]` marker in AWAKENING clothing, gated on the ult
  trigger) and **`Give Ult` on `KEY 0`** — the corpus's first `KEY 0`
  (§15's `KEY 999` and §16's `KEY 6` were the out-of-range notes
  before it), the utility that opens the marker.
- Entry fields: `NAME/K_NAME ×32`, `ADD/KEY/TOOL TIP/COOLDOWN ×31`,
  `DURATION/DELAY ×1` (the marker) — `COOLDOWN` absent on the marker,
  hence 31 zero-cooldown warnings for 31 entries carrying `CD 0`.
- **479 events / 4 kinds only**: `PARTICLE 447, CONNECT 30, SKILL 1,
  ULTGIB 1`. The PARTICLE vocabulary is deep and all-known (38 fields):
  `TEXTURE×447, COLOR×446, FLIPBOOK SIZE×445, EMIT COUNT/CANCEL TAG/
  LIFETIME/FLIPBOOK FRAMERATE/RATE/SHAPE PARTIAL/PROJECTILE TAG×443,
  TRANSPARENCY×442, SIZE×440, DURATION×435, SPEED×434, FLIPBOOK
  MODE×405, LOCK TO PART×365, LIGHT EMISSION×337, ZOFFSET×321 …
  SIGNAL×30` (the `CONNECT` nodes), down to `SHAPE×8, MOVE×1,
  AMOUNT×1`. **447 `PARTICLE` nodes — the third-largest round-2 count
  (Dot's Ryu 850, Byb's Yuji 656)** — and *none* carries
  `RUN IN SERVER` (finding 1). No `VISUAL`, no `ANIM`, no tags: an
  effects kit built purely from emitters.

### Lint baseline

`ok=true` — **0 errors / 31 warnings**, and every warning is
`W_ZERO_COOLDOWN` (one per `CD 0` skill) — the library
zero-cooldown-by-design surface (finding 6) at its purest: no
`DUP_KEY` (31 distinct keys), no dangling branches (none exist), no
anim/effect warnings by construction.

## 24. Kit W — High Quality Yuka Okkotsu (Vessel, mixed-identity cross-move kit)

Page `high-quality-yuta-okkotsu-moveset`, titled **"High Quality Yuka
Okkotsu Moveset"** on the hub itself — Character *Yuta Okkotsu JJS*,
Base *Vessel JJS*, `Source YouTube` (no video link rendered), updated
2026-05-05, **3,029 copies / Shared ×1**, **9 comments**; the footer
also links the **3D Studio editor**
(`/editor/?ref=high-quality-yuta-okkotsu-moveset`) — the first round-2
page exposing that deep link. The comment section is the most
argumentative in the corpus: three separate commenters insist **"it's
Yuka, not Yuta"** (one in Russian), one replies *"BRUH THIS IS
LITERRALY MEGUMI MOVESET"*, and a pair disagrees on whether it even
works (*"it dont work bru"* / *"it works bro"*) — the code settles all
of it (below). Page footers carry **8 of 124 Yuta sound IDs** (incl.
`Rika Summon 81914373674135`, `Black Flash Land 132879779265336`) and
**6 of 10 Yuta Mesh IDs** (Katana, Scabbard, Sheathe…), plus a 6-kit
"More Yuta Movesets" strip split across two bases (Cursed Partners ×3,
Vessel ×3).

### Capture

- `https://jjsbuilder.com/moveset-codes/high-quality-yuta-okkotsu-moveset/`
  — 6 page chunks → 5 code chunks (`yq_p0`–`yq_p4` →
  `tmp/community_codes/yq_full.txt`), seams `i|M|J|i|=` all verified:
  **38,740 b64 → 29,053 bytes**, ships **padded** (`…3SUKA==` inside
  the fence — the round-2 kit whose base64 arrives complete), magic
  `28 B5 2F FD`, descriptor `0xA0` → **FCS 299,457**. **Decode first
  try**, no repair.
- Oracles: `validate_code` (**ok=false — 24 errors / 192 warnings**),
  `dump_kit` (16 entries / 1,324 events), `profile_kit` (**novel
  fields: none on all 19 kinds**), `tmp/yq_moves.ts` (SKILL.MOVE +
  ANIM_USE histograms).

### Kit profile

- **16 entries**: base M1 chain `melee1–4` (no layer flags); an
  **AWK layer** of four skills — `Chimeric Pounce` KEY1 CD18 (VAR
  `II_Charge`), `Neurotoxic Puncture` KEY2 CD16 (VAR `Puncture`),
  `Ivory Immensity` KEY3 CD15 (VAR `II_Plunge`), `Savage Jaw Strike`
  KEY4 CD14 — plus `Main` KEY5 CD0 carrying **both AWK and AWK2**
  (`Req [{DUR}]`, Prop `USE/REP2/NOSTUN/NOCANCEL`), and a literal
  **`test`** entry (KEY5 CD0, VAR `speedStack`); an **AWK2 layer**
  reusing keys 1–4 — `Divine takedown` KEY1 CD15 (`Req [AIM]`, Prop
  `KNOCK "1" / DMG "0.3" / INV`), `Divine Barrage` KEY2 CD20,
  `Earthquake` KEY3 CD15, `Revolution` KEY4 CD15 (VAR `revRecast`).
- `Harelike Grace` SPECIAL CD18 gated on VAR **`inYukaUlt`** — the
  code's own variable names the character **Yuka** (the commenters
  are right, the page title is deliberate); `Last Stand` is the
  AWAKENING: `DURATION 30`, `DELAY 6.83`,
  `Req [{FLIP,AIR},{BAR,AMOUNT 99}]`, Prop `INV/NOCANCEL`.
- **`SKILL.MOVE` at corpus scale — all 20 SKILL events name a target
  move**: `Earthquake ×6, Brute Force ×3, Mahoraga ×2, World Slash ×2,
  Adaptation ×2, Takedown ×2, Climax Jumping, Cancel, Manji Kick` —
  the cross-move reference already seen once (Kit C's
  `MOVE:"Dismantle"` swap, §4; the tutorial's chained-move recipe,
  docs 17 §12), but here the targets are **other characters' canon
  moves**: Mahoraga / Adaptation / World Slash are Sukuna–Megumi
  vocabulary — the concrete basis for the *"literally Megumi moveset"*
  comment, alongside the AWK-layer names (Harelike ≈ Rabbit Escape,
  Ivory Immensity ≈ elephant). `MOVE:"Cancel"` is docs 17's cancel
  pseudo-skill.
- **1,324 events / 19 kinds, zero novel fields**: `VISUAL 414, SFX
  178, WAIT 138, ANIM 118, TAG 103, STATE 95, VELO 82, BRANCH 61,
  HITBOX 44, LOOP 22, ULTGIB 20, SKILL 20, SPECIAL 7, HPGIB 6,
  HITCNCL 6, GRAB 4, PROJECTILE 3, EVGIB 2, COUNTER 1` — no
  `PARTICLE`, no `RUN IN SERVER` (corpus stays **10 kits / 633
  nodes**), no `DOMAIN`/`ULT`/`CONNECT`.
- Field-level oddities worth keeping: `LOOP AMOUNT 1e+24` and
  `TAG TIME 1e+24` (the forever-sentinel), `HPGIB -5/-3` (negative
  HP), `ULTGIB 2…35`, a `COUNTER` whose `ATTACK TYPE2` is the
  comma-list `"Melee,Domain,Explosion,Swarm,Bullet"` (docs 17 §11's
  UI-label key, first multi-value instance), `PROJECTILE TAG`
  `airTest` / `II_Plunge`, `SPECIAL SPEC "No Escape"`, `STATE
  SpeedMultiplier VALUE 1.5`.

### Lint baseline

`ok=false` — **24 errors / 192 warnings**:

- ERR: `E_BRANCH_MISSING×13` (nine TAG `BRANCH:"nil"` — a Lua-ism
  leaking into the branch field — plus `Last Stand`'s body-part
  targets `legs`/`torso`/`head`/`arms`), `E_EMPTY_BRANCH×7` (all
  `"Stop"`), `E_WAIT_NAN×3`, and **`E_VISUAL_BAD_COLOR×1` —
  `Last Stand`'s `ALT COLOR "255, 255, 2555"` (channel 2555 > 255), a
  live typo shipped to all 3,029 copies**.
- WRN: `W_ANIM_USE_UNK×108` (**54 distinct pairs**, top `[5,10] ×8`,
  `[5,12]`/`[5,11] ×7` — mid-pack against the ×270 record; by design
  per docs 17 §12's animation-swap feature), `W_ANIM_CUT×67`,
  `W_TAG_NOOP×3`, `W_HITBOX_NO_STUN×3`, `W_VISUAL_NO_LIFETIME×3`,
  `W_ZERO_COOLDOWN×2` (Main/test), `W_STUN_GAP×2`,
  `W_HITBOX_NO_DMG×1`, `W_VISUAL_ZERO_SIZE×1`, `W_LOOP_NOOP×1`, and
  `E_DUPLICATE_KEY×1` (**`Main` and `test` both KEY 5** — the lint
  classifies this one under warnings; 108+67+3+3+3+2+2+1+1+1+1+1 =
  192).

## 25. Kit X — Meguna Ten Shadows (Ten Shadows base, mode-switch remix)

Page `meguna-ten-shadows-moveset` — Character *Meguna JJS*, Base
**Ten Shadows JJS** (the round's first Ten-Shadows-base kit), `Source
📌 Discord` (the round's first non-YouTube source), updated 2026-03-23,
**2,946 copies / No shares**, 7 comments; description: *"A Meguna
themed custom moveset built on the Ten Shadows base, featuring a cut
technique style."* The comments are the round's most negative (5 of 7
panning it — *"this moveset was so bad"*, *"trash as fuh"*, *"so bad
gng"*), with one cryptic *"Just for mode switch"* that turns out to be
exactly what the kit is (below). Footer = 3D Studio editor link, 9
recommended sound IDs (incl. `Domain Open 3059775781`, `Lapse Blue
Pull 411286671`), and a 6-kit "More Meguna Movesets" strip — four are
already-decoded kits (§4, §13, §20, §21) and **two leads remain**:
nunyaboi's `community-2378f3d0-…` and `meguna-heian-sukuna` (§32).

### Capture

- `https://jjsbuilder.com/moveset-codes/meguna-ten-shadows-moveset/` —
  only **2 page chunks** (the round's smallest) → code in `mg_p0` +
  `mg_p1` → `tmp/community_codes/mg_full.txt`: **7,805 b64 → 5,853
  bytes**, unpadded tail (`…8j64fWu`), magic `28 B5 2F FD` →
  **FCS 40,515**. **Decode first try**, no repair.
- Oracles: `validate_code` (**ok=false — 1 error / 75 warnings** —
  the round's lowest error count), `dump_kit` (10 entries / 484
  events), `profile_kit` (**novel fields: none, on all 10 kinds**),
  `tmp/yq_moves.ts` (MOVE + ANIM histograms).

### Kit profile

- **10 entries, no AWAKENING, no `Req` anywhere — an ungated
  base-only kit** (cf. §16): `Shift` (SPECIAL, CD0, sole branch
  label `Shrine`) plus the numbered skills `One`–`Eight` (SKILL
  `KEY 1–8`, CD0, branch `TS`) and `Nine` (`KEY 9`, branch
  `Burnout`). Entry fields: `COOLDOWN/NAME/K_NAME ×10`,
  `ADD/KEY ×9` (Shift carries neither). Two props: `Two`
  `KNOCK:"2"`, `Four` **`KNOCK:"a"`** — a non-numeric value the lint
  does not catch.
- The **mode-switch architecture**: `Shift` flips between the `TS`
  (Ten Shadows) and `Shrine` timelines, `Nine` dumps to `Burnout` —
  Pinto's *"Just for mode switch"* comment is a user's-eye view of
  exactly this.
- **`SKILL.MOVE` on every single SKILL event — 166/166, 34 distinct
  target moves** (Kit W's §24 phenomenon at 8× the scale): `Dismantle
  ×28, Takedown ×12, Brute Force ×12, Cancel ×11, Mahoraga ×11,
  Climax Jumping ×9, Plasma Wave ×9, Strong Dismantle ×8, Crushing
  Jaws ×8, Cursed Strikes ×7, Severing Path ×5, Earthquake ×5,
  Lapse Blue ×4, Lapse Blue MAX ×4, Pebble Throw ×3, Verdict ×3,
  Rush ×3, Resolute Slash ×2, Veilstep ×2, Idle Transfiguration ×2,
  Nue ×2, Malevolent Shrine ×2`, plus singles (`Rabbit Escape`,
  `Dreams`, `Grapple`, `Max Elephant`, `Final Judgement`, `Elbow
  Drop`, `Face Blitz`, `Cleave Rush`, `Wing King`, `Divine Dog:
  Totality`, `Judgement's Reach`) — a **cross-character remix**
  spanning Sukuna, Megumi + shikigami, Gojo, Mahito, Yuta and
  generic martial-arts moves, assembled from *other characters'*
  canon movesets. The entries are thin shells (6–57 lines) whose
  timelines invoke these moves; this is the "cut technique style"
  the description promises, and the concrete mechanism behind
  finding 8.
- **484 events / 10 kinds, zero novel fields**: `SKILL 166, WAIT
  109, SFX 83, ANIM 56, SPECIAL 27, TAG 14, VISUAL 13, ULTGIB 9,
  HITCNCL 4, HPGIB 3` — no `RUN IN SERVER` (corpus stays **10 kits
  / 633 nodes**), no `PARTICLE`, no `STATE`/`VELO`/`BRANCH` nodes at
  all (branching here is entry-level only).

### Lint baseline

`ok=false` — **1 error / 75 warnings**:

- ERR: `E_WAIT_NAN ×1` (`Three` — a WAIT without numeric TIME).
- WRN: `W_ANIM_USE_UNK ×54` (56 ANIM events, **34 distinct pairs**,
  maximally diffuse — top pairs `[6,17]`/`[12,3]`/`[2,13]`/`[15,7]`/
  `[10,22]`/`[8,3]` at ×3 each; by design per docs 17 §12),
  `W_ANIM_CUT ×12`, `W_ZERO_COOLDOWN ×9` (all nine skills).

## 26. Kit Y — Meguna/Heian Sukuna (dual base: Ten Shadows + Heian Sukuna)

Page `meguna-heian-sukuna`, **Credit @deanasante**, Source 📌 Discord,
updated 2026-07-08, **3,259 copies / Shared 10×** (the round's most
shared), 10 comments — the round's most contested comment section:
four "fire/good/Nice" against five "ass/bad/mid" including a reply war
(*"dang gng ts is fire"* → *"no the hell is isnt son😭"*) and one jab
*"putting high quality on anything"* (aimed at neighboring titles).
**Dual bases on one page** — Ten Shadows JJS **and** Heian Sukuna JJS
(first round-2 kit with two base chips). Description: *"…inspired by
Sukuna's takeover of Megumi Fushiguro and his true four-armed Heian
form."* Footer = editor ref link, the generic 9-sound "Recommended"
block (identical on §25 — site default, not per-kit), and the 6-kit
More-Meguna strip (leads recorded in §32).

### Capture

- `https://jjsbuilder.com/moveset-codes/meguna-heian-sukuna/` — only
  **2 page chunks** → `hs_p0` + `hs_p1` →
  `tmp/community_codes/hs_full.txt`: **8,837 b64 → 6,627 bytes**,
  unpadded tail (`…0IXqjnQB`), magic `28 B5 2F FD` → **FCS 61,309**.
  **Decode first try**, no repair.
- Oracles: `validate_code` (**ok=false — 25 errors / 43 warnings**),
  `dump_kit` (20 entries / 370 events), `profile_kit` (**novel
  fields: none, on all 14 kinds**), `tmp/yq_moves.ts`.

### Kit profile

- **20 entries, three layers.** AWK layer: an awk-remapped M1 chain
  `m1–m4` (all `AWK:true`, twin branch labels `Awk`/`yowch`/
  `Downslam`/`Uppercut` × `…awk`), `Spiderweb (No Shiftlock)` KEY1
  CD4 (`Req [AIR]` — a Spider-Man crossover move inside a Meguna kit,
  cf. §22), `Adapt` KEY2 CD9 (Branch `Counter`), `Piercing Water`
  KEY3 CD5, `Fuga` KEY4 CD35; plus a **CHASE entry literally named
  `idk what to name ts/? `** (CD6 — a placeholder name shipped to all
  3,259 copies), `Shadow Cleave/Incantation` SPECIAL CD10, and
  **`Spawn` on `KEY 0`** CD0 (Prop `AWK/AWK2/USE/KEEP` — the
  corpus's **second `KEY 0`** after §23's `Give Ult`).
- `True Calamity` AWAKENING: `DURATION 100`, `DELAY 100`, **no `Req`
  at all** (ungated), eight body-part branch targets.
- **AWK2 layer, `KEY 1–8`**, all `AWK2:true`: `Divine
  Flame:Double Explosion:FUGA!` CD13, `Shrine Technique` CD7,
  `Cutting rush` CD8, `Cutting Flash` CD7, `Domain Adapt` CD9,
  `Kamutuoke` CD10, `Domain Feint` CD9, `Chant(can be used with move
  2)` CD4.
- Entry fields: `NAME/K_NAME ×20`, `COOLDOWN ×15`, `ADD/KEY/TOOL TIP
  ×13` — every tooltip an empty string.
- **`SKILL.MOVE` on 24/24 events, 13 targets + `undefined ×2`**:
  `Strong Dismantle ×4, Dismantle ×3, Adaptation ×3, Decisive Strike
  ×2, Cancel ×2, Open FURNACE ×2, undefined ×2`, then `Rapid Punches,
  Open, Rush, Takedown, Kamutoke, Malevolent Shrine` — finding 8's
  fourth data point at mid scale, and the first `MOVE: undefined`
  SKILL events in the corpus (lint does not flag them).
- **370 events / 14 kinds, zero novel fields**: `VISUAL 144, WAIT 68,
  SFX 35, ANIM 24, SKILL 24, BRANCH 21, HITBOX 17, VELO 13, SPECIAL
  11, STATE 5, LOOP 4, HPGIB 2, GRAB 1, COUNTER 1` — no `RUN IN
  SERVER` (corpus stays **10 kits / 633 nodes**), no
  `PARTICLE`/`ULTGIB`/`CONNECT`.

### Lint baseline

`ok=false` — **25 errors / 43 warnings**:

- ERR: **`E_VISUAL_BAD_COLOR ×9` — all `Piercing Water`, `COLOR` and
  `ALT COLOR` = `"0, 0, 900"` (channel 900 > 255)** — the second
  shipped color typo after §24's `2555`; `E_BRANCH_MISSING ×9`
  (`True Calamity`'s eight body-part targets — `R/L HAND UP/DOWN`,
  `R/L LEG`, `TORSO`, `HEAD` — plus `Fuga`'s `Start`);
  `E_WAIT_NAN ×6`; `E_EMPTY_BRANCH ×1` (`m2`'s `yowchawk`).
- WRN: `W_ANIM_USE_UNK ×23` (24 ANIM events, **17 distinct pairs** —
  nearly every anim flagged), `W_ANIM_CUT ×8`, `W_HITBOX_NO_STUN ×6`,
  `W_HITBOX_NO_DMG ×3`, `W_LOOP_NOOP ×2`, `W_ZERO_COOLDOWN ×1`
  (`Spawn`).

## 27. Kit Z — nunyaboi's Meguna (user submission, purest move-shell kit)

Page `community-2378f3d0-efa9-4e6a-8366-14299a7bfb40`, **Credit
@nunyaboi** (creator-slug link), Source **User submission** — the
round's first, after YouTube and Discord — updated 2026-10-25, **868
copies / Shared ×1**, 3 comments: two pan it (*"Definition of
Trash:"*, *"ts so ass gng"*) and one encourages the beginner (*"this
is only the start… u will become a pro skill builder"*). The
description is the round's first **site-authored decode summary**: the
hub itself lists the decoded moves (Rush, Nue, Toad "gamma", Rabbit
Escape, Open, Great Serpent, Dismantle, Malevolent Shrine, plus a
"cleave" special and a "full potential" awakening), flags that the
Vessel/Ten Shadows bases "have not been verified in-game", and states
*"The original submitted code is preserved unchanged"* — jjsbuilder's
editorial layer now publishes decode notes for user submissions.

### Capture

- Single-chunk page (`totalChunks=1`) — the whole fence in chunk0:
  **716 b64 chars → 537 bytes** (the round's smallest; unpadded tail
  `…qRWUvwH`), magic `28 B5 2F FD` → **FCS 1,568**. Decode first try.
- Oracles: `validate_code` (**ok=false — 1 error / 2 warnings**, the
  round's smallest lint), `dump_kit` (10 entries / **9 events**),
  `profile_kit` (2 kinds, novel fields: none), `tmp/yq_moves.ts`.

### Kit profile

- **10 entries / 9 events total — the corpus's thinnest kit.** Every
  skill entry is **one `SKILL` event carrying a `MOVE` target**
  (`Line=1` each): AWK layer `rush`/`nue`/`gamma`/`rabbit escape`
  (`KEY 1–4`, CD 20–30 — `gamma` is Toad), AWK2 layer `open`/`great
  serpent`/`dismantle`/`domain expansion` (`KEY 1–4`, CD 20–130);
  `cleave` SPECIAL CD25 with **`Line=0` — an empty timeline** (the
  kit's one error); `full potential` AWAKENING `DURATION 120`,
  `DELAY 0`, `Req [{BAR, AMOUNT 100, FLIP}]`, and entry-level
  **`COLOR "0,0,0 0,0,0"`** — two space-joined triplets, malformed
  at *entry* level (the lint only checks `VISUAL`-node colors, so it
  passes).
- **`MOVE` histogram: 8/8 events, 8 distinct targets, one each** —
  `Rush, Nue, Toad, Rabbit Escape, Open, Great Serpent, Dismantle,
  Malevolent Shrine` — finding 8's fifth data point and its purest
  form: here an entry *is* a single move invocation, which is also
  exactly the list the site's decode summary publishes.
- Entry fields: `NAME/K_NAME ×10`, `COOLDOWN ×9`, `ADD/KEY/TOOL TIP
  ×8` (all empty tooltips), `DURATION/DELAY/COLOR ×1`. Two kinds
  only: `SKILL ×8`, `ANIM ×1` (`[2,18]`). No `RUN IN SERVER`
  (corpus stays **10 kits / 633 nodes**), and no `VISUAL`/`SFX`/
  `WAIT` at all — no timings, sounds, or effects.

### Lint baseline

`ok=false` — **1 error / 2 warnings** (the round's smallest): the
error is `E_EMPTY_LINE ×1` (`cleave`'s empty timeline); the warnings
are `W_ANIM_USE_UNK ×1` and `W_ANIM_CUT ×1` (the sole `ANIM`).

## 28. Kit AA — devstrike meguna (Ten Shadows base, mixed-identity cross-move kit)

Page `devstrike-meguna`, **Credit @DevStrike**, Source **Discord**,
updated 2026-06-27, **1,799 copies / Shared ×6**, 5 comments — and the
comment section spends them disputing the kit's identity: *"It's
literally just the [Strongest of Tomorrow]"*, *"is not meguna but is
peak yuji 100/10 :)"*, *"this is just modulo yuji bro but i will use
it"* (Modulo Yuji is itself still an open §32 lead), *"not like the
actual one in the workshop but still good honestly"*, *"CRAZY
MOVESET"*. The description is hub-generic (*"…using the Ten Shadows
base, featuring Sukuna's Meguna form with Mahoraga and Agito from
Jujutsu Kaisen"*), so the page sells Meguna while three guests read
Yuji — exactly the "wrong character" phenomenon finding 8(c) predicts
from cross-character `MOVE` vocabulary.

### Capture

- 6-chunk fence (`totalChunks=6`): chunk0 = page text + fence start,
  chunks 1–3 pure code, chunk4 ends the fence and carries all five
  comments + the Recommended-Sound-IDs heading, chunk5 = the nine
  sound IDs + the More-Meguna strip (its six kits — Move Swap,
  shadow vessel, Loki, Space's, nunyaboi, Heian — are all already
  decoded, so no new leads): **38,168 b64 chars → 28,625 bytes**, magic
  `28 B5 2F FD`, **FCS 387,224** (declared content size = decompressed
  size).
- One transcription repair: a single wrong character in chunk3
  (position 5,495 — `46` for `42`) passed every length and seam check
  and surfaced only as zstd corruption at the frame's final byte.
  Caught by re-transcribing chunk3 independently and `cmp`-diffing the
  two copies; proven by decode: the `46` variant fails, the `42`
  variant decompresses clean at exactly the declared FCS. Recipe for
  multi-chunk captures: **dual independent transcription + `cmp` +
  the zstd frame as oracle** — length checks alone cannot see it.
- Oracles: `validate_code` (ok=false — **35 errors / 145 warnings**),
  `dump_kit` (12 entries / 1,391 events), `profile_kit` (17 kinds,
  novel fields: none).

### Kit profile

- **12 entries / 1,391 events, 17 kinds** — a VISUAL-heavy mid-size
  kit: `VISUAL ×682, WAIT ×162, SFX ×126, ANIM ×106, STATE ×93,
  VELO ×42, HITBOX ×34, HITCNCL ×33, BRANCH ×28, TAG ×27, SKILL ×25,
  LOOP ×18, HPGIB ×5, GRAB ×4, ULTGIB ×3, PROJECTILE ×2, COUNTER ×1`.
- Five combat skills: `spawn anim` (KEY 1, CD 0,
  `USE/REP2/NOCANCEL/AWK/AWK2/INV`, Line 29) and `Divine Dismantle`
  (KEY 1, CD 13, `INV` + `VAR counter`, Line 71) **share key slot 1**
  → `E_DUPLICATE_KEY ×1` — the double-flag collision of §14/§22 in a
  new shape: here the both-flags entry meets an *unflagged* twin;
  `Blood Exorcism` (KEY 2, CD 17, `AWK/NOCANCEL/NOSTUN`, a deep
  kick-flavored branch zoo — `kick barrage`, `finisherkick`,
  `bleed`…), `Soul Rend` (KEY 3, CD 12, `VAR blackflash`),
  `Breakstride` (KEY 4, CD 9, `VAR ua`, `REP/KEEP`). Five `ADD`
  melee entries `m1`–`m5`; `idk` SPECIAL gated
  `Req [{BAR, AMOUNT 10}]` with `black flash`/`cleave`/`counter`
  branch labels; `Black Resonance` AWAKENING `DURATION 0` +
  `DELAY 0`, gated `Req [{BAR}]`, `AWK2` + `VAR Use`.
- **`MOVE` histogram: 25/25 SKILL events, 8 distinct targets** —
  `Cancel ×15, Ratio Breaker ×2, Rapid Punches ×2, Piercing Blood ×2,
  Strong Dismantle / Sacrilege / Rush / Execution ×1` — finding 8's
  **sixth data point**, mid-scale like §26: half the calls are utility
  cancels, the rest pull Choso/yuji/Sukuna vocabulary into a page that
  sells Meguna — which is precisely what the comments dispute.
- **Domain by projectile**: `Black Resonance`'s branch `v` fires a
  `PROJECTILE` with `ATTACK TYPE "Domain"` (damage 50, size
  `200, 50, 7`, TIME 10) although the kit ships no `DOMAIN` node.
- Entry fields: `NAME/K_NAME ×12`, `ADD ×5`, `KEY ×5`, `COOLDOWN ×6`
  (0–17), `DURATION/DELAY ×1` — no entry-level `COLOR` this time.
  Negative gibs: `HPGIB.AMOUNT -1/-5` (×5), `ULTGIB.AMOUNT -6/-7`
  (×3). No `RUN IN SERVER` (corpus stays **10 kits / 633 nodes**), but
  **`RUN ON SERVER` ×511** on the VISUAL nodes — the known key at
  volume (§21's Space's Meguna had ×336, on PARTICLE).

### Lint baseline

`ok=false` — **35 errors / 145 warnings**: `E_VISUAL_BAD_COLOR ×26`
(out-of-range VISUAL colors: `900, 900, 900` across m1–m3's `d`
branch; `525, 0, 0` and `257, 0, 0` in Blood Exorcism's `run`),
`E_BRANCH_MISSING ×7` (all in `m4`: targets `2`, `rc`, `missdown`),
`E_WAIT_NAN ×2` (`spawn anim`, `Blood Exorcism`); warnings led by
`W_ANIM_USE_UNK ×89` (by design, docs 17 §12) and `W_ANIM_CUT ×34`,
then `W_STUN_GAP ×5`, `W_ANIM_BAD_PREVIEW ×5`, `W_BRANCH_SPACES ×3`
(all `m4`), `W_HITBOX_NO_STUN ×2`, `W_HITBOX_NO_DMG ×2`,
`W_VELO_ZERO ×2` (both `m4`), `W_ZERO_COOLDOWN ×1` (`spawn anim`),
`W_VISUAL_ZERO_SIZE ×1` (`Black Resonance` → `slash`), and
`E_DUPLICATE_KEY ×1` — an `E_` rule id the validator emits through
`warn()`, so it lands in the warning tally (errors total 35 =
26 + 7 + 2 confirms).

## 29. Kit AB — IZSeal's Heian Sukuna (Heian Sukuna base, first-try-clean 16-chunk capture)

Page `izseals-heian-sukuna-jjs-moveset-code`, **Credit @IZSeal**, Source
**YouTube** (linked video `youtube.com/watch?v=GlOZZeL81VY`, flagged
*"📹Video demonstration from creator"*), updated 2026-09-29, **1,734
copies / Shared ×5**, 4 comments — and unlike §28 the comments dispute
nothing about identity: two praise it (*"Absolute peak … I've been
living for 1,500 Years"*, *"is peak"*) while two report the import
failing (*"Code not working"*, *"i put the code then trynna click
finish and the game lags and nothing happens"*). The description
matches the entries one for one — *"…delivers custom M1s, Incomplete
Shrine, Strong Dismantle, Physical Prowess, Drastic Rush, Cursed
Arsenal, and an Open FURNACE special sequence."* — so the only reader
friction is import UX, not the wrong-character confusion finding 8(c)
predicts elsewhere.

### Capture

- 16-chunk fence (`totalChunks=16`, plain ``` fence): chunk0 = page
  text + fence start (7,318 b64 chars), chunks 1–14 pure code at 8,000
  chars each, chunk15 = a 106-char tail + closing fence + the page
  tail (comments, sound IDs, mesh IDs, More-Sukuna strip):
  7,318 + 14×8,000 + 106 = **119,424 b64 chars → 89,566 bytes**, magic
  `28 B5 2F FD`, **FCS 1,412,301** — declared content size equals the
  decompressed size exactly, and `JSON.parse` walks all 12 entries.
- **First try, no repairs**: every part seam-checked by file length
  (each middle chunk written as exactly 8,001 B including its newline)
  before concat, then the zstd frame validated at the declared FCS —
  the length-check-plus-frame-oracle discipline that caught §28's
  single-char corruption had nothing to catch across all 16 chunks.
- Oracles: `validate_code` (ok=false — **13 errors / 247 warnings**),
  `dump_kit` (12 entries / 3,134 events), `profile_kit` (21 kinds,
  novel field: **`RUN IN SERVER` ×55 on `PARTICLE`**).

### Kit profile

- **12 entries / 3,134 events, 21 kinds** — VISUAL-heavy at scale:
  `VISUAL ×1772, WAIT ×331, PARTICLE ×267, SFX ×206, ANIM ×131, VELO
  ×110, STATE ×104, HITBOX ×51, LOOP ×38, SKILL ×34, BRANCH ×32, TAG
  ×30, GRAB ×7, HITCNCL ×6, SPECIAL ×4, EVGIB ×3, PROJECTILE ×2,
  TELEPORT ×2, SETCD ×2, HPGIB ×1, ULTGIB ×1`.
- Five combat skills + the awakening pair: `Spawn` (KEY 6, CD 0,
  `USE/AWK/NOCANCEL/AWK2/INV`), `Strong dismantle` (KEY 1, CD 14,
  `NOCANCEL`), `Physical prowess` (KEY 2, CD 18,
  `REP/INV/NOCANCEL/REP2`, `KNOCK 6`/`DMG 1`), `Drastic Rush` (KEY 3,
  CD 33, `REP/REP2`, `DMG 1`/`KNOCK .5`), `Cursed Arsenal` (KEY 4, CD
  33, `INV`), plus an `Unnamed` SKILL on **KEY 100000000** (CD 0) —
  all six keys distinct, so **no `E_DUPLICATE_KEY`** (§28's shared-slot
  collision does not recur). `Incomplete Shrine` AWAKENING
  (`DURATION 0`/`DELAY 0`, `REP/REP2/NOCANCEL/NOSTUN/AWK2/INV/KEEP`)
  carries the entry-level `COLOR` — a 14-stop red ramp
  `255,0,0 … 120,0,0`; `Unnamed` SPECIAL (CD 0, `INV`) fires `SPEC
  Incantation ×3` + `SPEC Instant Transmission ×1`; the description's
  "custom M1s" are **four `MELEE` entries `1`–`4`**, with entry `4`
  opening a deep branch zoo (`Uppercut`, `Downslam`, `True stun`,
  `evasive…`, `bf`…).
- **`MOVE` histogram: 34/34 SKILL events, 8 distinct targets** —
  `Cancel ×14, Veilstep ×6, Takedown ×5, Open FURNACE ×4, Strong
  Dismantle ×2, Blood Rain / Lapse Blue MAX / Pebble Throw ×1` —
  finding 8's **seventh data point** and AA's scale twin: same
  eight-target count, same `Cancel` backbone (×14 vs ×15); only
  `Cancel` and `Strong Dismantle` overlap the two vocabularies, with
  `Open FURNACE` verbatim from the page's own description, `Strong
  Dismantle` case-shifting this kit's own `Strong dismantle` entry, and
  `Lapse Blue MAX` pulling Gojo into a Heian Sukuna page.
- **Domain by hitbox**: six `HITBOX` nodes carry `ATTACK TYPE "Domain"`
  (samples: size `600, 600, 600`, `BRANCH TARGET "ow"`) while the kit
  ships no `DOMAIN` node — §28's Domain-without-a-domain-node shape,
  moved from `PROJECTILE` to `HITBOX`; the full `ATTACK TYPE` spread is
  Melee ×21, Explosion ×12, Domain ×6, Swarm ×5, Bullet ×3.
- Entry fields: `NAME/K_NAME ×12`, `COOLDOWN ×7` (0–33), `ADD ×6`,
  `KEY ×6`, `TOOL TIP ×4`, `DURATION/DELAY/COLOR ×1`; gibs of both
  signs (`HPGIB.AMOUNT -5`, `ULTGIB.AMOUNT +10`); two `SETCD` nodes
  (KEY 5 → CD 5). **`RUN IN SERVER` ×55 of the 267 `PARTICLE` nodes**
  grows finding 1's corpus to **11 kits / 688 nodes**, and alongside it
  **`RUN ON SERVER` ×1,577** on VISUAL (of 1,772) + ×265 on PARTICLE —
  the known key at volume (§28: ×511).

### Lint baseline

`ok=false` — **13 errors / 247 warnings**: `E_VISUAL_BAD_COLOR ×7`
(out-of-range VISUAL colors: `2555, 0, 0` in `Spawn`'s `A`; `-255,
255, 255` and `255, -255, 255` in `Incomplete Shrine`'s `WCS`; `255,
255, 2550` in `Drastic Rush`'s `cont`; `255, 255, 2255` ×3 in `Cursed
Arsenal`), `E_BRANCH_MISSING ×4` (`Physical prowess` `wind2` → `csont`,
`Drastic Rush` `stunn1` → `nil`, entry `4`'s `bf` → `Down` and `Up`),
`E_EMPTY_BRANCH ×2` (a `Cooldown` branch in both `Cursed Arsenal` and
the `Unnamed` SPECIAL). Warnings led by `W_ANIM_USE_UNK ×99` (by
design, docs 17 §12) and `W_UNKNOWN_FIELD ×55` — those 55 warnings *are*
the 55 `RUN IN SERVER` nodes (finding 1's mechanism,
`validate.ts:118`) — then `W_ANIM_CUT ×33`, `W_VELO_ZERO ×14` (mostly
`Physical prowess`), `W_STUN_GAP ×13` (worst: `Physical prowess`
`Finisher`, 1 s stun against a 21.30 s tail), `W_HITBOX_NO_STUN ×10`,
`W_HITBOX_NO_DMG ×9`, `W_TAG_NOOP ×5` (four on entry `4`'s `bfh`),
`W_VISUAL_NO_LIFETIME ×4`, `W_ZERO_COOLDOWN ×2` (`Spawn`, `Unnamed`),
`W_BRANCH_SPACES ×2` (both `RANDOM` lists with spaces — `Drastic Rush`
`stunn1` and entry `4`), `W_VISUAL_ZERO_SIZE ×1` (`Strong dismantle`
`hit`, `SIZE -5`).

### Footer

The same Heian Sukuna footer §14 saw: **Sound IDs 8 shown / 43 total**
(Strong Dismantle Start/Fire/Hit, Dismantle Voice (Kai), Open Furnace
Hands/Clap/Voice, Fuga Voice), **Sukuna Mesh IDs ×5** (Incomplete
Shrine, Sukuna Mouth Open/Closed, Kamutoke, Hiten), and a "More Sukuna
Movesets" strip — IDK Sukuna, 16F sukuna, Takeover, Rose's 15F and
15-Finger all already decoded (§6, §14, docs 16, §15, §16) — so it
adds no lead beyond the one those pages already recorded,
`pre-shinjuku-sukuna` (now decoded, §30).

## 30. Kit AC — Pre-Shinjuku Sukuna (Vessel base, dual-transcription-repaired 10-chunk capture)

Page `pre-shinjuku-sukuna`, **Credit @Space**, Source **Discord** —
the same author as §21's Space's Meguna — updated 2026-07-29, **1,987
copies / Shared ×4**, one comment: a guest, `Rouxl Kard`, 142 days ago:
*"Peaketh"* — praise rather than the identity dispute (§28) or the
import-failure reports (§29) the last two pages carried. The
description is a single sentence — *"Pre-Shinjuku Sukuna is a Jujutsu
Shenanigans custom moveset using the Vessel base, inspired by Ryomen
Sukuna's pre-Shinjuku form from Jujutsu Kaisen."* — and names no
moves, so the entries below are the kit's entire self-description.

### Capture

- 10-chunk fence (`totalChunks=10`, plain ``` fence): chunk0 = page
  text + fence start (7,489 b64 chars), chunks 1–8 pure code at 8,000
  chars each, chunk9 = a 266-char tail + closing fence + the page tail:
  7,489 + 8×8,000 + 266 = **71,755 b64 chars → 53,815 bytes**, magic
  `28 B5 2F FD`, **FCS 862,280** — declared content size equals the
  decompressed size exactly, and `JSON.parse` walks all 17 entries.
- **The published string ends `…GC0Ag=` with a single `=` pad**: 71,754
  data chars ≡ 2 (mod 4) strictly want two, so the page's own code is
  one pad short of strict base64. Not a capture loss — chunk9 fetched
  three times came back `GC0Ag=` every time, and iz's `==`-padded
  chunk15 came back `NkQaLA==` intact through the same fetcher, so
  pads pass through; the site's importer and `Buffer.from` accept the
  short form, strict `b64decode` needs one `=` appended (the pad count
  is a page fact, not our transcription).
- **Repairs: two substitutions, both caught by dual-transcription
  difflib** — every chunk transcribed twice from independent fetches
  and paired per chunk (assert the filename pair first): the first
  pass's length audit had already redone p3 (−1 char) and p4 (−5), and
  the final pairing left exactly two diffs — p3 char 6,709 `C`→`X` and
  p8 char 7,874 `B`→`b`, the latter a case flip that length and
  alphabet checks cannot see — each adjudicated against a fresh read of
  the fetched page; the other seven chunks came back byte-identical
  (ratio 1.0).
- Oracles: `validate_code` (ok=false — **19 errors / 179 warnings**),
  `dump_kit` (17 entries / 2,527 events), `profile_kit` (21 kinds,
  novel field: **none** — no `RUN IN SERVER`, no `W_UNKNOWN_FIELD`).

### Kit profile

- **17 entries / 2,527 events, 21 kinds** — VISUAL-heavy at scale:
  `VISUAL ×1270, WAIT ×334, STATE ×269, SFX ×182, ANIM ×104, HITBOX
  ×89, TAG ×72, VELO ×66, BRANCH ×37, LOOP ×26, PROJECTILE ×11,
  HITCNCL ×11, SETCD ×10, ULTGIB ×10, SKILL ×9, HPGIB ×8, GRAB ×7,
  TELEPORT ×5, EVGIB ×4, COUNTER ×2, LOOK ×1` — and **zero
  `PARTICLE` nodes**, so finding 1's corpus stays **11 kits / 688
  nodes**.
- **Two four-skill sets sharing key slots 1–4**: four `|`-paired
  entries (`Dismantle | Max Elephant` KEY 1 CD 15 `HOLD`, ` |
  Shikigami` KEY 2 CD 20 `HOLD` — leading space in the name —,
  `Perception Cleave | Totality Nue` KEY 3 CD 15, `Sweep Kick |
  Divine General` KEY 4 CD 10 `AWK`) against four plain shrine moves
  (`Dismantle` KEY 1 CD 15 `HOLD`, `Cleave` KEY 2 CD 20, `Open Fuga`
  KEY 3 CD 30 `DOMAIN`, `Malevolent Shrine` KEY 4 CD 40 `BLACK
  FLASH`), with `Mode Switch` (SPECIAL, CD 1) sitting between them;
  `Spawn (Reset if you see ts)` also on KEY 1 (CD 0), `ULT Drain` on
  KEY 8, four `MELEE` entries M1–M4, and `Scrapped Moves` (KEY 0 CD
  20) holding the abandoned attempts (`Dismantle Air Old`,
  `WebCleave`, `Brat`).
- The AWAKENING `Reincarnation  | SPECIAL | (WIP)` is bare —
  `DURATION 1e29` + `DELAY 1.5` and nothing else: no `Req`, no
  `COLOR`, and **no entry-level `USE/AWK`-style flags anywhere in the
  kit** — the only usage text is `TOOL TIP ×7` (`HOLD ×3`, `AWK`,
  `DOMAIN`, `BLACK FLASH`, one empty string). Ten `SETCD` nodes write
  cooldowns inside the timelines (`Mode Switch` ×4 on slots −1/1,
  `Sweep Kick` ×5 on slots 1–4/−1, ` | Shikigami` ×1 on slot −1);
  gibs of both signs (`ULTGIB.AMOUNT −500 ×2` beside `+100`, `HPGIB`
  all positive).
- **`MOVE` histogram: 9/9 `SKILL` events, 5 distinct targets** —
  `Cancel ×5` (three on `Mode Switch`, one each on `Dismantle | Max
  Elephant` and `Scrapped Moves`), `Lapse Blue MAX` (Max Elephant),
  `Adaptation` (Mode Switch), `Open FURNACE` (on `Open Fuga`'s own
  event), `Execution` (Scrapped) — finding 8's **eighth data point**:
  ties Kit Z's nine `MOVE` events (5 targets to Z's 8), `Cancel`
  keeps the backbone role (AA ×15, AB ×14), and every other target was
  already in an earlier kit's vocabulary (`Lapse Blue MAX`/`Open
  FURNACE` §29, `Execution` §28, `Adaptation` §24).
- **Domain-without-a-domain-node at volume**: no `DOMAIN` kind ships,
  yet 39 nodes carry `ATTACK TYPE "Domain"` (35 `HITBOX` + 4
  `PROJECTILE`) — §29 counted six; full spread Melee ×26, Bullet ×17,
  Swarm ×12, Explosion ×6. `RUN ON SERVER` rides only ×113 on VISUAL
  (of 1,270) — the known key at low volume.

### Lint baseline

`ok=false` — **19 errors / 179 warnings**: `E_BRANCH_MISSING ×14`
(dangling targets: `Sweep Kick`'s `Summon` and `Scrapped Moves`'
`Partial raga` body-part targets, `Dismantle`'s `Chant1–3` TAG
CHECKs, `Mode Switch`'s TAG `2` + `ShrineFailStartup`/`Elephant`,
`Scrapped Moves`' HITCNCL `Continue`), `E_VISUAL_BAD_COLOR ×2`
(`150, 150, 2555` ×2 in `Perception Cleave`'s `Nue`),
`E_EMPTY_LINE ×2` — **`Cleave` and `Malevolent Shrine` ship empty
timelines**, two of the shrine set's four skills are shells — and
`E_EMPTY_BRANCH ×1` (`Open Fuga`'s `Hit`). Warnings led by
`W_ANIM_USE_UNK ×84` (by design, docs 17 §12), `W_ANIM_CUT ×26`,
`W_HITBOX_NO_DMG ×24`, `W_VISUAL_ZERO_SIZE ×16` (`SIZE −50` mostly,
`−20` too — nothing renders), `W_HITBOX_NO_STUN ×13`, `W_TAG_NOOP ×9`,
`W_STUN_GAP ×3` (all `Scrapped Moves`), `W_ZERO_COOLDOWN ×2` (`Spawn`,
`ULT Drain`), and `E_DUPLICATE_KEY ×2` — slot 1 runs three skills
(both `Dismantle` variants against `Spawn`) while slots 2–4's second
holders go unflagged. **No `W_UNKNOWN_FIELD`** — finding 1's mechanism
never fires here.

### Footer

The same Heian Sukuna footer §14/§29 saw: **Sound IDs 8 shown / 43
total**, **Sukuna Mesh IDs ×5** (Incomplete Shrine, Sukuna Mouth
Open/Closed, Kamutoke, Hiten), the Explore-in-3D-Studio link, and a
"More Sukuna Movesets" strip — IDK (§6), 16F (§14), Takeover (docs
16), Rose's 15F (§15), 15-Finger (§16) and IZSeal's (§29) all already
decoded — so this page closes the strip's last open lead and adds none
of its own.

## 31. Cross-kit findings

1. **`RUN IN SERVER` (PARTICLE) corpus: now 11 kits / 688 nodes** —
   Dio ×99, Overdrive ×278, yuji ×4 (docs 15), **Kenjaku ×34, Choso ×74,
   IDK Sukuna ×12, UNLICENSED ROBOT ×10, Byb's Shinjuku Gojo ×49 (§9),
   Byb's Yuji ×69 (§11), yuji black flashes ×4 of its 73 nodes (§17),
   IZSeal's Heian Sukuna ×55 of 267 nodes (§29)**
   (the docs-15 four-kit corpus also includes Meguna, which has zero;
   Dot's Ryu, CorvusYT, Kiryu (§10), M1 Killer (§12), Loki (§13),
   16F sukuna (§14), Rose's 15F (§15), 15-Finger (§16), Honored
   vessel (§18) and Yuji itadori (§19) — plus §20, whose content
   canonical-equals §13, and Space's Meguna (§21), whose 336 PARTICLE
   nodes carry the known `RUN ON SERVER` —
   also have none —
   Dot's uses only
   the known `RUN ON SERVER`, CorvusYT's PARTICLE nodes carry no such key
   at all, Kiryu, Loki, 15-Finger, Honored vessel, Yuji itadori and
   Spider-Man ship no PARTICLE nodes whatsoever, CorvusYT's *and Ferv's*
   PARTICLE nodes (300 / 447) carry no such key at all,
   and M1
   Killer's six, 16F's two and Rose's 41
   carry only the known key). It is the *only* field in any of the
   twenty-nine round-2 pages outside `BLOCKS` (`profile_kit.ts` novel-field diff:
   everything else matches — CorvusYT, Kiryu and Spider-Man contribute zero novel
   fields, Shinjuku Gojo's ×49 `RUN IN SERVER` is its sole novelty, and
   Byb's Yuji's ×69 is its only novel field too (§11)). Six more
   independent community authors emit it (Byb's Yuji is a second kit from
   the §9 author, so the field repeats within one author's work as well),
   which weighs toward "legacy key the runtime accepts" over one author's
   typo — still open for an in-game A/B (docs 15, open question 1). It
   accounts for the validator's `W_UNKNOWN_FIELD` counts exactly
   (34/74/12/10/49/69/4/55 — the last is IZSeal's Heian Sukuna §29;
   the 4 is yuji black flashes §17, whose warning *message* names the
   field explicitly). The three VFX libraries
   diverge outright (Kenjaku ×34, CorvusYT zero at 300 nodes §8, Ferv's
   library zero at **447** nodes §23), so it is not a property of library
   kits as such — node volume makes Ferv's the strongest zero data point;
   §21's Space's Meguna is the twentieth round-2 page and adds a 336-node
   PARTICLE kit that still ships none; §22's Spider-Man is the
   twenty-first page and, having no PARTICLE nodes at all, adds none either;
   Pre-Shinjuku Sukuna (§30) is the twenty-ninth page and, likewise
   shipping no PARTICLE nodes, adds none either.
2. **Entry schema is richer than our K_NAME=SKILL assumption**: community
   KluvDoc entries use `SKILL / SPECIAL / CHASE / MELEE / AWAKENING` as entry
   kinds; only skills carry `KEY`; `COOLDOWN` appears on 11/15 Choso entries;
   `TOOL TIP` and `ADD` ride along; `DURATION/DELAY/COLOR` belong to the
   AWAKENING entry — now confirmed by fifteen authors (Meguna, Dot's Ryu, IDK
   Sukuna, UNLICENSED ROBOT, CorvusYT, Byb's Shinjuku Gojo, Kiryu
   §10, Byb's Yuji §11, Loki §13, 16F sukuna §14, Rose's 15F §15,
   15-Finger §16, Space's Meguna §21, Spider-Man §22, Ferv's library
   §23 — the
   two Rose's/15-Finger cases
   shipping it all as stubs: `<PLACEHOLDER>` and `"No Ult Because im
   lazy"`, both `DURATION 0`, while §21 ships a real
   `DURATION 150` + `COLOR "100,30,30 0,0,0"`, §22 ships
   `DURATION 60` + `DELAY 0` with **no** `COLOR` key at all, and §23's
   section-marker AWAKENING ships `DURATION 0` + `DELAY 0` with
   `Req [{ULT}]` — the marker *and* an ult gate in one entry). Worth mirroring on import so round-trips keep
   them. §23 also contributes the first `KEY 0` (`Give Ult`), the
   zero-end of the key range opposite §15's `KEY 999`. CorvusYT also shows the ceiling of the pattern: a credit
   AWAKENING with `KEY` undefined and every skill carrying `TOOL TIP ×51`.
   `ULTGIB.AMOUNT` needs a number | typed-object union; Shinjuku Gojo's
   `CONNECT.RANGE` adds another such envelope the importer must keep
   verbatim (`{"m":null,"t":"numeric","v":"inf"}`, §9) — and §22's two
   persistent-mesh `VISUAL`s put that same envelope on `TIME`
   (`v:"inf"`), a second field for the union. Entry-level
   `Req` kinds grow to `HP/AIR/DOMAIN/DUR/BAR/ULT` — and Honored
   vessel adds the eighth, `AIM`, on `Lapse blue` (§18) — Kiryu gates its
   awakening on `Req [BAR 99]` (§10); Byb's Yuji uses `DUR` + an
   inverted `HP` gate on utility entries while its awakening ships
   `Req []` (§11); Loki adds the **first entry-level `ULT` gate** and
   the second `BAR` gate (`Req [{ULT FLIP}, {BAR 99}]`, §13).
3. **Validation profiles for community imports** (all pre-existing categories,
   zero new lint codes needed):

   | Kit | Errors | Warnings | Dominant warnings |
   |---|---|---|---|
   | Kenjaku (library) | 6 | 73 | RUN IN SERVER, TAG_NOOP, ZERO_COOLDOWN, DUP_KEY |
   | Choso (playable WIP) | 14 | 239 | ANIM_USE_UNK×86, RUN IN SERVER, ANIM_CUT×32 |
   | Meguna swap (template) | 0 | 6 | ZERO_COOLDOWN, HighlightCore |
   | Dot's Ryu (repaired, playable) | 14 | 406 | ANIM_USE_UNK×227, ANIM_CUT×76, VISUAL_NO_LIFETIME×31 |
   | IDK Sukuna (Vessel WIP) | 14 | 161 | ANIM_USE_UNK×81, ANIM_CUT×24, VISUAL_UNKNOWN_EFFECT×20 |
   | UNLICENSED ROBOT (Puppet Master WIP) | 6 | 122 | ANIM_USE_UNK×56, ANIM_CUT×38, UNKNOWN_FIELD×10 |
   | CorvusYT VFX pack (library) | 12 | 169 | ZERO_COOLDOWN×51, DUP_KEY×50, TAG_NOOP×44 |
   | Byb's Shinjuku Gojo (playable, base+MAX) | 62 | 557 | ANIM_USE_UNK×270, ANIM_CUT×94, UNKNOWN_FIELD×49 |
   | Kiryu Kazuma Dragon Style (playable) | 2 | 78 | ANIM_USE_UNK×51, ANIM_CUT×13, ANIM_BAD_PREVIEW×5 |
   | Byb's Yuji Itadori WIP (playable) | 42 | 429 | ANIM_USE_UNK×162, ANIM_CUT×72, UNKNOWN_FIELD×69 |
   | M1 Killer (playable) | 4 | 36 | ANIM_USE_UNK×16, ANIM_CUT×8, ZERO_COOLDOWN×4 |
   | Loki (Meguna ecosystem) | 1 | 36 | ANIM_USE_UNK×20, ANIM_CUT×8, HITBOX_NO_DMG×4 |
   | 16F sukuna (playable) | 4 | 65 | ANIM_USE_UNK×37, ANIM_CUT×13, STUN_GAP×8 |
   | Rose's 15F (WIP) | 3 | 15 | ZERO_COOLDOWN×6, ANIM_USE_UNK×4, ANIM_CUT×2 |
   | 15-Finger Sukuna (base only) | 7 | 20 | ANIM_USE_UNK×9, ANIM_CUT×5, ZERO_COOLDOWN×4 |
   | yuji black flashes | 5 | 32 | ANIM_USE_UNK×16, ANIM_CUT×6, UNKNOWN_FIELD×4 |
   | Honored vessel (Yuji+Gojo WIP) | **0** | 6 | — (first `ok=true` kit) |
   | Yuji itadori v2.5 (same author) | 3 | **0** | — (first zero-warning kit) |
   | Meguna(shadow vessel) | ≡ §13 | ≡ §13 | duplicate content (finding 7) |
   | Space's Meguna (WIP) | 11 | 213 | ANIM_USE_UNK×103, ANIM_CUT×44, HITBOX_NO_DMG×29 |
   | Spider-Man (Vessel, crossover) | **6** | 95 | ANIM_USE_UNK×49, ANIM_CUT×24, ZERO_COOLDOWN×9 |
   | Ferv's Particle Library (library) | **0** | 31 | — (all ZERO_COOLDOWN, by design) |
   | (docs 15: Meguna / Overdrive / yuji / Dio) | 0 / 2 / 5 / 16 | — | — |

4. **`W_ANIM_USE_UNK` ×86 on one kit** — Choso uses animation indices far
   outside our 25-set `ANIM_SETS` catalog (game has ≥26; docs 6/14), and
   Dot's Ryu tops that with **×227** (§5); IDK Sukuna adds **×81 across 41
   distinct pairs** — mostly set-2 rows plus `[26,32]` (§6); UNLICENSED
   ROBOT adds **×56 across 20 pairs** reaching set 25 (§7); CorvusYT adds
   only **×9 across 7 pairs** (§8 — a library kit is animation-light, and
   its unknowns are ordinary mid-range pairs like `[2,11]`, `[7,14]`); and
   **Byb's Shinjuku Gojo takes the record with ×270 across 94 distinct
   pairs** (§9) — mostly low-index rows (`[1,12] ×21, [8,22] ×14,
   [15,33] ×14`) our 25-set catalog never saw; Kiryu adds **×51 across
   34 pairs** with only ×6 known (§10), the usual mid/low-index spread;
   Byb's Yuji adds **×162 across 77 distinct pairs** (known ×45, §11) —
   tops like `[2,7] ×9, [22,3] ×8, [21,8] ×7`, still well under Gojo's
   record; M1 Killer sits at the thin end, **×16 across 13 pairs** with
   only ×1 known (§12); Loki is the purest case yet — **×20 across 13
   pairs with known ×0** (§13), every single ANIM use uncataloged;
   16F sukuna adds **×37 across 20 pairs** (known ×10, §14) — back to
   the mid-volume spread; Rose's 15F is the quietest yet at **×4 across
   3 pairs** (§15); 15-Finger stays thin at **×9 across 7 pairs**
   (known ×0, §16); yuji black flashes sits mid-pack at **×16 across
   8 pairs with a rare known ×3 partial match** (§17); Honored vessel
   bottoms out at **×2 across 1 pair** (§18); Yuji itadori v2.5 (§19)
   ships **no ANIM nodes at all** (its three kinds are
   SKILL/WAIT/SPECIAL); Ferv's library (§23) ships **no ANIM nodes at
   all** either (four kinds: PARTICLE/CONNECT/SKILL/ULTGIB);
   Space's Meguna (§21) sits mid-high at **×103
   across 53 distinct pairs with known ×9 only** — `[12,3]×6` and
   `[12,5]×6` leading, reaching out to `[10,36]` — while its 115 ANIM
   nodes generate 44 `W_ANIM_CUT` on top. Spider-Man (§22) sits
   mid-pack at **×49 across 23 distinct pairs with known ×8** —
   `[3,7]×7` and `[1,9]×5` leading — from 59 ANIM nodes that also
   generate 24 `W_ANIM_CUT`.
   Community kits
   are the best source of *new* ANIM rows: harvest them into
   `lib/gamedata.ts` when an index shows up repeatedly.
5. **`W_VISUAL_UNKNOWN_EFFECT`** — same story for `VISUAL_EFFECTS` (48 in
   our catalog): Choso ×7 (`HighlightCore` ×6, **`HighlightFocus`** ×1 — the
   latter a gap docs 11 never saw), Meguna swap ×2 (`HighlightCore`, the gap
   docs 11 logged), Dot's Ryu ×5 (`HighlightFocus` ×3, `HighlightCore` ×2),
   IDK Sukuna ×20 (`HighlightCore` ×11, `HighlightFocus` ×9 — §6); UNL (§7)
   and CorvusYT (§8), Byb's Shinjuku Gojo (§9) and Kiryu (§10) clear it
   entirely — every effect name in the 48-list (CorvusYT re-verified
   after fixing a stale path in the `dbg_eff` probe; Shinjuku Gojo's
   4,337 VISUAL nodes make it the strongest clear yet). **Byb's Yuji
   (§11) breaks the streak with ×1 `HighlightOutline`** — a name no kit
   and no docs row has used before — and M1 Killer (§12) then trips the
   *older* `HighlightFocus` ×1, the gap Choso/Dot's/IDK already logged —
   then Loki (§13) returns to a full clear, all 100 VISUAL names in the
   48-list — 16F sukuna (§14) lands back on the *original* gap,
   `HighlightCore` ×1 — and Rose's 15F (§15) hits **`HighlightOutline`
   again**: the name §11 introduced now counts ×2 across two kits, the
   corpus's first *doubled* unknown effect, confirming it as a real
   catalog candidate rather than a one-kit typo — then 15-Finger (§16)
   and yuji black flashes (§17) clear back-to-back, the latter with
   **154 names — the biggest VISUAL volume of round 2** (§16 had 29);
   Space's Meguna (§21) then clears at scale — `dbg_eff` `unknown: []`
   across its **968 VISUAL nodes**, every effect name inside the 48-list —
   and Spider-Man (§22) keeps the streak alive at mid volume: **zero
   unknown effects across 91 VISUAL nodes** — then Ferv's library
   (§23) clears by construction: **0 VISUAL nodes** in the whole kit,
   every effect a `PARTICLE`.
   Any
   repeated unknown effect name on the hub is a candidate addition.
6. **Merge-in library kits are a first-class community pattern** (Kenjaku):
   duplicated keys, zero cooldowns, dangling branch targets are *by design*,
   not lint debt. Our import guidance should say so. The pattern even shows
   up *inside* playable kits: UNLICENSED ROBOT ships an
   `Imported Meshes and Textures` library entry alongside its combat skills
   (§7), and its lint errors concentrate exactly there. CorvusYT (§8) is
   the pattern at full size — a whole pack of it — and adds the pieces
   importers must tolerate rather than reject: **DATA-less section-marker
   entries** (`[MESHS]`, now mapped to an empty body in `lib/klvu.ts`),
   one-node mesh entries, a `TOOL TIP` on every skill, and branch labels
   that dangle back into the source map. Only the genuinely broken bits
   (bad colors, `WAIT` without a time) are real lint debt there.
   Ferv's library (§23) is the third full-size instance and the
   cleanest: 30 effect skills, zero branches, the section marker worn
   as an `AWAKENING` with an `ULT` gate, a `Give Ult` utility parked
   on `KEY 0` — lint `0E/31W` with every warning a by-design zero
   cooldown.
   Playable kits duplicate keys too, for the *opposite* reason: Shinjuku
   Gojo's base/MAX forms legally share keys 1–8 (complementary `AWK`/`AWK2`
   pairs pass lint) and park eleven utility skills on KEY 1 behind them —
   same lint surface (`E_DUPLICATE_KEY ×11`), different motive (§9).
   Byb's Yuji repeats the trick across its base vs. awakened key sets
   1–4 plus five KEY-1 utilities (`E_DUPLICATE_KEY ×8`, §11); M1
   Killer's ×2 is marker-vs-combat parking — `STATS` on `Blackflash`'s
   KEY 1, an empty `Cursed strikes` on `Dismantle`'s KEY 2 (§12); and
   Loki's base/awakened keys 1–4 pass lint *without* the error thanks
   to complementary `AWK`/`AWK2` props — the second instance of §9's
   legal-overlap rule (§13). The rule's edge case: 16F's `shrine_test`
   sets **both** `AWK` and `AWK2` on one KEY-4 entry, so it collides
   with both twins and trips `E_DUPLICATE_KEY ×1` anyway (§14) — while
   Rose's 15F `Spawn` sets the same double flag on the unique
   **`KEY 999`** (first out-of-range key in the corpus) and passes
   clean (§15), as does 15-Finger's `Spawn Animatione` on its unique
   KEY 6 (§16), and §23's `Give Ult` on the unique **`KEY 0`** (the
   first zero key) the same: the collision needs shared keys, not
   shared flags.
   Honored vessel (§18) is the positive control — keys 1–5 duplicated
   *across* the AWK/AWK2 rows (never within one entry) lint at zero
   duplicate errors — and its same-author sibling Yuji itadori v2.5
   (§19) repeats the pattern with keys 1–9/1–10: the shared
   two-form layout is one author's house style, not an accident.
   Space's Meguna (§21) is a fifth kit to confirm the rule — its base
   skills' keys 1–4 (`AWK`) and AWK2 set's keys 1–4 are complementary
   twins, so `dbg_dupkey` reports each key ×2 while lint stays at zero
   `E_DUPLICATE_KEY` — the rule now holds across five kits from four
   different authors. Spider-Man (§22) is the §14 mirror image: its
   passive `Suit` entry pins KEY 1 with **both** `AWK` and `AWK2` and
   so trips `E_DUPLICATE_KEY ×2` — one per layer twin (`Web Shooters`,
   `Web Launch`) — the double-flag collision again, where the error
   count tracks the number of twins the lone flagged entry hits.
7. **KluvDoc JSON key order is not canonical — and that is how you
   catch duplicate listings** (§20): Loki (§13) and Meguna(shadow
   vessel) (§20) are two hub pages for *one* kit — same creator slug,
   same summon copy, **identical deep-canonical JSON (65,352 chars
   byte-equal after recursive key-sorting), identical FCS 75,090,
   identical lint 1E/36W** — yet different compressed strings (9,388
   vs 9,276 b64 chars) because the editor re-saved with a different
   object-key order. Every raw diff is a length-preserving
   permutation, which is exactly why FCS matches while zstd output
   does not. Practical rules: (a) compare kits canonically, never by
   code string or frame size alone; (b) the hub's 267 kits include at
   least one such pair, so *kit counts on the site are page counts,
   not content counts*; (c) our exporter may emit any key order —
   semantics are what tests should canonicalize (already how the
   oracles behave).

8. **Cross-move `SKILL.MOVE` is a remix engine — eight kits prove it**
   (§4, §24, §25, §26, §27, §28, §29, §30): Kit C first used `MOVE:"Dismantle"` as a swap slot;
   Kit W runs it on all 20 SKILL events with **9 targets**
   (Mahoraga/World Slash/Adaptation — Sukuna–Megumi vocabulary inside
   a "Yuka" kit, which is what the *"literally Megumi moveset"* comment
   noticed); Kit X goes to **166/166 events, 34 distinct targets**
   spanning Sukuna, Megumi + shikigami, Gojo, Mahito, Yuta and generic
   martial arts — its numbered entries are thin shells that invoke
   other characters' canon moves; Kit Y (§26) sits mid-scale
   (24/24 events, 13 targets) and adds the first `MOVE: undefined`
   events; Kit Z (§27) is the purest form — 10 entries, 9 events,
   every skill a single `MOVE` invocation (8 targets, one each). Kit AA (§28) sits mid-scale beside it: 25/25 events over 8 targets, `Cancel` ×15 as the utility backbone and the rest a cross-character vocabulary (`Piercing Blood`, `Rapid Punches`, `Strong Dismantle`, `Ratio Breaker`, `Sacrilege`, `Execution`, `Rush`). Kit AB (§29) is AA's scale twin:
   34/34 events over the same eight-target count and the same `Cancel`
   backbone (×14 vs ×15); only `Cancel` and `Strong Dismantle` overlap
   the two vocabularies — `Veilstep ×6, Takedown ×5, Open FURNACE ×4,
   Strong Dismantle ×2` and one each of `Blood Rain`, `Lapse Blue MAX`,
   `Pebble Throw`. `Open FURNACE` is verbatim from the page's own
   description, `Strong Dismantle` case-shifts this kit's own `Strong
   dismantle` entry, and `Lapse Blue MAX` pulls Gojo vocabulary into a
   Heian Sukuna page. Kit AC (§30) ties Kit Z's nine `MOVE` events
   at 9/9 `SKILL` events but over five targets — `Cancel ×5` (three
   on its `Mode Switch` special) plus `Lapse Blue MAX`, `Adaptation`,
   `Open FURNACE`, `Execution` — every target already in an earlier
   kit's vocabulary (`Cancel` AA/AB, `Lapse Blue MAX`/`Open FURNACE`
   §29, `Execution` §28, `Adaptation` §24). The
   builder UI ships this as a
   *feature* (docs 17 §12: Popzzyy's Hollow Purple ↔ Fire Arrow demo;
   Stove's timeline chaining), so foreign `MOVE`/`ANIM_USE` targets are
   authored intent, not corruption — which is why `W_ANIM_USE_UNK`
   counts (§24 ×108, §25 ×54) track remix diversity rather than decay.
   Practical rules: (a) treat `MOVE` targets as an open vocabulary —
   never hard-fail lint on them; (b) a kit's identity comes from its
   entries/props, not from the moves it invokes; (c) cross-character
   references explain most "wrong character" viewer comments.

## 32. Leads still open (hub page 1 of 12, 267 kits)

- ~~`code-dessert-dots-ryu-ishigori-jjs-skill-builder` + the NPC-converted
  variant `community-1433a0b4-…`~~ — **done, §5**: original repaired against
  the remix (12 payload sites + tail char); remix captured but its own 15
  payload anomalies were left as-is (documented, not shipped).
- ~~`community-76e0f262-…`~~ — **done, §6**: IDK Sukuna captured first-try
  clean; research ground truth only (author's do-not-post note).
- ~~`community-72234ba9-…`~~ — **done, §7**: UNLICENSED ROBOT (Puppet Master)
  captured first-try clean; WIP kit, documented as-is.
- ~~`corvusyt-jjs-vfx-mesh-pack-code`~~ — **done, §8**: CorvusYT VFX & Mesh
  Pack captured first-try clean; full Kenjaku comparison in §8 (library
  pattern at full size, DATA-less `[MESHS]` marker → `lib/klvu.ts` fix).
- ~~`community-81a9150f-…`~~ — **done, §9**: Byb's Shinjuku Gojo captured
  (31 page chunks; one transcription repair after a green frame — the
  JSON.parse gate + partial-frame bisection recipe is in §1). Base+MAX
  Honored One kit, `RUN IN SERVER` ×49, new ANIM-unknown record ×270.
- ~~`community-07df71cf-…`~~ — **done, §10**: Kiryu Kazuma Dragon Style
  2.0 captured first-try clean (2 chunks, single-block frame); first
  `Req [BAR]` awakening gate, fifth `USEONDEATH` kit, style-switcher WIP
  via `Skill_Variant` tags, authorized-repost provenance.
- ~~`community-fa2bc1e4-…`~~ — **done, §11**: Byb's Yuji WIP captured
  first-try clean (21 chunks, zero repairs); same author as §9. Answers
  the lead's two questions: the borrowed structure *is* the kit — literal
  `Cleave`/`Dismantle` awakened entries on a Vessel kit, the same
  Sukuna vocabulary §9's `Lapse Blue` borrowed its branch labels from —
  and the lint profile repeats §9's shape (×69 `RUN IN SERVER`,
  ×162 ANIM-unknown) while breaking the unknown-effect clear streak
  (`HighlightOutline`).
- ~~`community-233a2e55-…`~~ — **done, §12**: M1 Killer captured
  first-try clean (2 chunks, single-block frame, smallest kit in the
  corpus): five-entry M1 chain, first-ever empty skill
  (`E_EMPTY_LINE` on `Cursed strikes`), Meguna/Loki-ecosystem summon
  debris (`AGITO`/`MAHORAGA`) dangling on a pure Yuji kit, no novel
  fields (corpus stays 9/629), lint 4E/36W.
- ~~`community-e43bd8d8-…`~~ — **done, §13**: Loki captured first-try
  clean (2 chunks, single block): second kit from the §4 creator,
  slash-paired technique slots switched by `Prop.VAR tw/use/mahoraga`,
  `Heian Era` awakening with the heaviest gate yet (`Req [{ULT FLIP},
  {BAR 99}]`, DUR 600) — first entry-level `ULT` gate, ninth
  DURATION/DELAY/COLOR author, VISUAL clear restored, lint 1E/36W.
- ~~`community-a7f5b8fd-…`~~ — **done, §14**: 16F sukuna captured
  first-try clean (3 chunks, 2 blocks): `Supreme Presence` awakening
  (tenth DURATION/DELAY/COLOR author), 219-node `Malevolent Shrine`
  with `Req [{DOMAIN FLIP}, {AIR FLIP}]`, `shrine_test` sets both
  `AWK`+`AWK2` (the complementary-rule edge case), six new `SPEC`
  free-text names, first kit with a share (Shared ×1), lint 4E/65W.
- ~~`community-1c8f49e7-…`~~ — **done, §15**: Rose's 15F captured
  first-try clean (2 chunks, single block): `<PLACEHOLDER>` awakening
  (DUR 0), empty `"No You Don't"` skill (2nd `E_EMPTY_LINE`), `Spawn`
  on out-of-range `KEY 999`, `HighlightOutline` **repeats** (first
  doubled unknown effect), and a capture-forensics note — the author's
  newer fixed code sits in a comment **truncated by the site**,
  unrecoverable via page fetch; lint 3E/15W.
- ~~`community-74cf42f7-…`~~ — **done, §16**: 15-Finger Sukuna
  captured first-try clean in a **single chunk** (corpus-smallest:
  3,912 b64 / FCS 14,151), Base Mahoraga: `E_EMPTY_LINE ×6` record
  (all four Melee slots + the awakening named `"No Ult Because im
  lazy"` + a chase), `DURABILITY: 200` inside a `Slash` Req, VISUAL
  clear; lint 7E/20W.
- ~~`community-2336f395-2c62-417a-aaf1-a5446fa6a2cf`~~ — **done,
  §17**: yuji black flashes captured first-try clean (2 chunks, FCS
  159,346): 3 entries only (all `Prop {INV}`), **`RUN IN SERVER` ×4
  → corpus 10 kits / 633 nodes**, Cyrillic `в` branch labels, VISUAL
  ×154 all-known, lint 5E/32W. (Footer strip revealed
  `community-fa2bc1e4-…` is Kit J's page under its real title — no
  new lead there.)
- ~~`community-8382426e-…`~~ — **done, §18**: Honored vessel captured
  first-try clean in a **single chunk** (1,180 b64 / FCS 3,789,
  unpadded tail): **first `ok=true` lint kit (0E/6W)**, Gojo
  vocabulary on a Yuji body, `KEY 1e+100` + `KEY 0` anomalies, first
  `Req [AIM]`, legal AWK/AWK2 twin keys (positive control for finding
  6), 3 new leads from the More-Yuji strip.
- ~~`community-ad442f22-…`~~ — **done, §19**: Yuji itadori v2.5
  captured first-try clean (single chunk, FCS 4,728): same author as
  §18, **first zero-warning kit (3E/0W)**, 20 entries / 3 kinds only,
  second `Req [AIM]` + `Req [ULT]`, `E_EMPTY_BRANCH` on
  `Malevolent Shrine`, guest comment drama on the no-steal note.
- ~~`community-848ddc93-…`~~ — **done, §20**: Meguna(shadow vessel)
  captured first-try clean (2 chunks, FCS 75,090) — proven a
  **re-serialization of §13's Loki**: deep-canonical JSON byte-equal
  (65,352 chars), identical lint 1E/36W, only JSON key order differs
  (finding 7: KluvDoc key order is not canonical; canonical sort +
  FCS equality = duplicate-listing detector).
- ~~`community-81325e11-8c07-473e-8cba-bd5bb5f6b2a3`~~ — **done,
  §21**: Space's Meguna (WIP) captured first-try clean (12 chunks,
  88,080 b64, FCS 1,066,499) after fixing our own lexicographic-glob
  concat bug; 21 entries / 2,258 events / 22 kinds, 11E/213W (all
  pre-existing lint codes, no novel fields — corpus stays 10/633),
  thirteenth DURATION/DELAY/COLOR author, highest-copy lead of the
  Loki strip (634 copies, Shared ×2 badge), 4 comments.

**Still open (hub page 1 of 12):**

- ~~Yuji itadori `community-ad442f22-…`~~ — **done, §19** (sibling of
  §18; full slug was in this list since §12).
- **Three new from Honored vessel's "More Yuji Movesets" strip (§18)**:
  Modulo Yuji `modulo-yuji-jjs-moveset-code` (Blood Manipulator), and
  two same-titled **Shinjuku Yuji** kits — `shinjuku-yuji-1` and
  `shinjuku-yuji` (distinct slugs, likely author variants).
- ~~Meguna(shadow vessel) `community-848ddc93-…`~~ — **done, §20**:
  captured first-try clean (2 chunks, FCS 75,090) — turned out to be
  a **re-serialization of §13's Loki** (deep-canonical equal, finding
  7), not an independent kit.
- **Two new from 16F's "More Sukuna Movesets" strip (§14)**: ~~IZSeal's
  Heian Sukuna `izseals-heian-sukuna-jjs-moveset-code`~~ (**done, §29**)
  and ~~Pre-Shinjuku
  Sukuna `pre-shinjuku-sukuna`~~ (**done, §30**) — alongside the already-listed Rose's
  15F and 15-Finger Sukuna.
- **Four new from Loki's "More Meguna Movesets" strip (§13)** — one now
  done: ~~Space's Meguna (WIP) `community-81325e11-…`~~ (**done, §21**);
  still open: ~~Meguna — nunyaboi's `community-2378f3d0-efa9-4e6a-8366-14299a7bfb40`~~
  (**done, §27**),
  ~~Meguna/Heian Sukuna `meguna-heian-sukuna`~~ (**done, §26**), ~~devstrike meguna
  `devstrike-meguna`~~ (**done, §28** — last open kit of the §4/§13
  Meguna ecosystem, now fully decoded); a search for YouTube-sourced kits also surfaced a
  fifth, ~~`meguna-ten-shadows-moveset`~~ (**done, §25** — Source 📌 Discord, 2026-03-23).
- **Video-channel leads — see docs 19** (YouTube research pass): ~~`spider-man-jjs-moveset-code`~~ (**done, §22**) and
  ~~`particle-vfx-library`~~ (**done, §23** — both had Google-Doc-gated
  source videos while the hub carried the full string: docs 19's
  pattern 6, proven twice); ~~`high-quality-yuta-okkotsu-moveset`~~ (**done, §24**);
  still open: video-only kits blocked
  from fetch (Google-Doc-hosted Dot's Sukuna, comment-gated Skeptical
  Meguna); ~~`PoZJX_1M7eM`/`r4HGMrVJiNQ`~~ plus docs 19 §4's batch-2
  probes are fetched (no `KLUv` in any description — both CODE-IN-DESC
  titles are HTTP-500 Google Docs, the rest Discord/in-video funnels),
  closing the recorded video leads of this playlist.

## Open questions (carried + new)

1. `RUN IN SERVER` — typo or legacy key? Now 688 nodes across 11 kits; in-game
   A/B still pending (docs 15 Q1).
2. Should the roster/importer model `TOOL TIP`, entry
   `MELEE`/`CHASE`/`SPECIAL`/`AWAKENING` kinds (+ `DURATION/DELAY/COLOR`),
   `Prop.VAR` (incl. `VAR: "BlackFlash"` on a SPECIAL + CHASE, §11), the typed `ULTGIB AMOUNT` union, and typed value envelopes
   like `CONNECT.RANGE` `{"m":null,"t":"numeric","v":"inf"}`? (Round-trip
   fidelity vs. schema bloat.)
3. Are `PLACEHOLDER`-tipped skills a community convention for WIP slots, or
   just this author? (Now also seen as an *entry name* — Rose's 15F's
   `<PLACEHOLDER>` awakening, §15.)

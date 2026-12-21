# 16 — Take Over, decoded (+ the Johnny Joestar fetch forensics)

Two things in one doc: the **Take Over** community kit (fully decoded and validated — the newest
corpus entry), and the **forensic case study** of the Johnny Joestar kit, which resisted decoding
and produced a much better understanding of how jjsbuilder.com serves `KLUv/` strings and how to
fetch them safely.

Fixtures: `tmp/community_codes/takeover.txt` (1,748 chars, single chunk, decode ✅ / validate 0 errors)
and the `tmp/community_codes/johnny.*` series (the forensic corpus).

---

## Part 1 — Take Over, decoded

- **Source**: https://jjsbuilder.com/moveset-codes/community-d9983ac7-44c3-4b23-bcfd-ed5aaf7e3d75/
- **Author**: @XNaurto13X · Ryomen Sukuna theme, **Vessel** base · 172 copies
- **Shape**: one entry, `K_NAME = SPECIAL`, `NAME = "Take Over"`, `COOLDOWN = 0`,
  `Prop = {NOSTUN: true, NOCANCEL: true}`, `Req = []`.
- **Size**: 1,748 chars ≡ 0 (mod 4), `totalChunks: 1` — the whole code renders in one page chunk,
  so there are no inter-chunk seams to lose characters at. Decode passes on the first try.

### The three lines

```
top Line (7):  ANIM[2,13] → STATE(t=0.3) → WAIT 0.11 → ANIM[12,2] → VELO 0.8 → WAIT 0.3
               → HITBOX {ATTACK TYPE: Domain, SIZE 20×20×20, BLOCKABLE false,
                          HIT RAGDOLL true, PREVIEW [0,15],
                          BRANCH: "Grab", BRANCH TARGET: "Hit"}

Branch "Grab" (17): GRAB HumanoidRootPart → ANIM[2,18] speed 0.2
                    → GRAB Head / Torso / Right Arm / Left Arm / Right Leg / Left Leg
                      (each: LAST HIT 1, TIME 100, BODY PART2 = same part)
                    → VISUAL Shake Light → VISUAL Wind Expand → VISUAL Star (red 225,0,0)
                    → WAIT 0.3 → VISUAL Visibility → WAIT 100
                    → SKILL "Cancel" ×3 (START 0, ENABLE VARIANTS true)

Branch "Hit" (11):  ANIM[5,13] → SFX 6603295565 (global, VOLUME 5, END 500, CANCEL true)
                    → STATE ×9: Stun, NoM1, NoSprint, NoJump, NoDash,
                                NoBlock, NoParkour, NoMass, NoDeath
                      (each: VALUE 1, TIME 100, CHECK false)
```

### What the kit teaches

1. **Domain-type HITBOX with a split routing.** The hitbox is `ATTACK TYPE: Domain` (a 20×20×20
   unblockable ragdoll sweep) and carries *both* routing fields: `BRANCH: "Grab"` and
   `BRANCH TARGET: "Hit"` (see docs 15 for the exact semantics of each). The effect is a
   hit → attacker continues into the **Grab** sequence while the victim is served the **Hit**
   lockdown — the classic "grab them out of your domain" shape.
2. **Full-body GRAB ladder.** Seven GRAB blocks walk the victim's rig — root, head, torso,
   both arms, both legs — each `LAST HIT 1 / TIME 100`, i.e. every part stays held for the
   whole second. A grab that touches only one part would drop the rest; this one grabs all
   seven on purpose.
3. **The nine-state lockdown.** The Hit branch stacks `Stun` + every `No*` movement state the
   game has (M1, Sprint, Jump, Dash, Block, Parkour, Mass, Death). This is the "hold them
   completely still" recipe — note `CHECK: false` (no condition gate) and `DISABLE BURST:
   false` on all nine (per the STATE defaults in docs 14).
4. **Cancel-chain tail.** The Grab branch ends with three consecutive `SKILL "Cancel"`
   blocks (START 0) — a repeated cancel pattern that keeps re-arming the cancel window while
   the grab visuals play out.
5. **`NOSTUN` / `NOCANCEL` props.** The skill itself opts out of the game's default stun and
   cancel handling — the whole thing is a scripted sequence the opponent cannot interrupt
   once the domain connects.

### Validation

`tmp/validate_code.ts takeover.txt` → **ok, 1 entry, 0 errors, 6 warnings**
(`W_ANIM_USE_UNK ×4`, `W_ANIM_CUT ×2` — the usual unknown-anim-pair warnings; per repo policy
we document them, we do not extend `lib/gamedata.ts`).

---

## Part 2 — Johnny Joestar: why it would not decode (fetch forensics)

The Johnny Joestar kit (https://jjsbuilder.com/moveset-codes/community-52d09b57-08eb-4956-b2c6-4182cdbcb380/,
`totalChunks: 6`) was the original target of this round. Content-wise the transcription is
solid — every seam was cross-verified against independent cache-busted renders — but the
assembled string is **39,682 chars ≡ 2 (mod 4)** and zstd refuses it. The investigation below
is the reusable knowledge; the kit itself remains undecoded (2 characters are missing from
every render the site will produce).

### 1. The decoder does not pad — it truncates

`decodeCode` (`lib/klvu.ts`) runs `Buffer.from(code, "base64")` on the raw string, with **no
padding step**. Node's base64 decoder silently drops the trailing incomplete quartet:

| string | length | decoded bytes |
| --- | --- | --- |
| any code ≡ 0 (mod 4) | 4k | 3k (full) |
| Johnny's assembly | 39,682 (≡ 2) | **29,760** — last 2 chars discarded |

So a "2 chars short" code does not fail loudly — it decodes to a *shorter byte stream* and
zstd then reports a generic corruption/truncation. Implication: **the length audit must be
`floor(len / 4) × 3`, not `len × 3 / 4`** — and a code whose length is ≡ 2 or ≡ 3 (mod 4)
has *already lost* characters before zstd ever runs.

### 2. The zstd frame leaks ground truth (FCS)

Every kit's frame header carries a 4-byte **Frame_Content_Size** (descriptor bits 7–6 = `10`):

| kit | FCS | meaning |
| --- | --- | --- |
| dio | 559,009 | uncompressed JSON bytes (matches `dio.raw.json`) |
| overdrive | 1,126,547 | matches decompressed length exactly |
| **johnny** | **528,792** | the JSON *should* be this big |

FCS is a free integrity target: any repaired candidate must decompress to exactly FCS bytes.
(Our no-FCS standalone-block trick below removes the field because a partial frame with a
mismatched FCS makes `zstdDecompressSync` bail with "Data corruption" before doing any work.)

### 3. Standalone block decompression (the working recipe)

To test "is *this* block's data intact?" without the rest of the frame, rebuild a one-block
frame: `magic(4) + desc' + window + blockHeader(last=1, type, size) + blockData`, where
`desc'` = original descriptor with bits 7–6 **cleared** (FCS removed; header shrinks 10→6
bytes; keep the window descriptor byte). Validated on dio: block 1 alone decodes to
131,072 bytes of `[{"ADD":false,"NAME":"SPAWN",…`. Recipe lives in `tmp/pin_val3.ts`.

This turns "does the whole code decode?" into a per-block oracle, which is what made the
Johnny search possible at all.

### 4. Cache-busting is the fetch protocol

The detail page re-renders per request; adding any ignored query param (`?cb=1`, `?cb=2`, …)
shifts the pagination boundaries. That gives:

- **independent samples of every region** (diff two renders → any disagreement is a
  nondeterministic spot; agreement across renders pins the deterministic content),
- **seam isolation** (a drop at a chunk boundary shows up as one render starting mid-pair),
- and it proves the *service* rather than one lucky paste.

Applied here: chunk 0 was re-fetched 4×, chunk 1–5 multiple times each; all seams
(0|1 … 4|5) diffed clean except a handful of 5:1-outlier characters (`K/C`, `Z`, `4/Y`) —
i.e. the display is **deterministic**, and every render of Johnny is missing the same 2
characters. Length is therefore not evidence of *which* fetch is wrong — only of the
server-side drop.

### 5. What the drop hunt ruled out (Johnny, block 1)

Johnny's frame: `desc 0x80` (4-byte FCS = 528,792), window `0x48`, block 1 = type 2 (compressed),
size 8,278 @ byte 10, chained through 5 blocks to a consistent end. The block-1 data
(chars ≈ 16–11,051) is the corrupt region (identity block fails; every later block is
header-consistent). Searches run against the standalone-block oracle, all → **0 survivors**:

- single **insertion** at every position 0–11,051 × all 64 base64 chars (unbounded sizes);
- single **substitution** at every position 0–11,051 × 63 alternatives;
- **two edits both inside chars 0–20** (insert/insert, insert/sub, sub/sub) — including
  adaptive re-framing when an edit lands in the descriptor/window group (which moves block 1);
- two edits with either position in the **site's own chunk boundary** (chars 5,648–5,684);
- header-walk consistency with the correct byte budget (the walk's 144 "solutions" all
  failed decompression — header over-fits; decompression is the only real oracle);
- all of this **validated end-to-end by planting known errors in the working dio kit**
  (drop @100 → recovered exactly; substitution @300 → recovered exactly; pair-search
  recovered a two-drop plant). The methodology is sound; Johnny genuinely needs ≥ 2 edits
  outside the searched space, i.e. a combinatorial search we did not run.

### 6. The protocol going forward (what Takeover followed)

1. Check `totalChunks` first. **1 chunk = zero seam risk** (Takeover: 1 chunk → clean first try).
2. For multi-chunk kits: fetch every chunk **twice** with different `?cb=` values and diff
   before assembling; only then concatenate.
3. Gate: `wc -c % 4 == 0` → `decode_check` → `validate_code`. Never trust a decode that
   needed padding to pass.
4. If it fails anyway: length audit with `floor(len/4)×3`, FCS cross-check, then the
   standalone-block bisection (Part 2.3) before any character-level search.

---

## Corpus scoreboard (after docs 16)

| kit | entries | errors | warnings | notes |
| --- | --- | --- | --- | --- |
| meguna-move-swap | 1 | 0 | 6 | docs 12 |
| dio-brando | 17 | 16 | 178 | docs 12 |
| overdrive | 16 | 2 | 394 | docs 13 |
| yuji-black-flashes | — | 5 | 32 | docs 13 |
| **takeover** | **1** | **0** | **6** | **docs 16** |
| johnny | — | — | — | undecoded — 2-char server-side drop (forensics above) |

Per repo policy: sound IDs and `LAST HIT 0 / -1` self-targeting are *not* validated against
the game (user directive) — Take Over's SFX `6603295565` and its `LAST HIT` values are
recorded as-is.

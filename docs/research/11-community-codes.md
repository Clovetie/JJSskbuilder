# 11 — Community moveset codes: what creators actually ship

_Status: 2026-12-15. Method: fetched public `KLUv/` codes from community libraries, decoded
them with our own `lib/klvu`, and diffed node kinds / field keys / enum values against
`lib/blocks.ts` + `lib/gamedata.ts` (script: `tmp/study_community.ts`, codes in
`tmp/community_codes/`)._

## Where the codes live

- **jjsbuilder.com/moveset-codes/** — 267 entries, 12 pages, sorted hottest/comments.
  Each **detail page** carries the full `KLUv/…` string in a code fence plus an
  "Explore & edit in 3D Studio" link. Entry pages also list the base (True Cannon,
  Switcher, Puppet Master, Vessel, Ten Shadows…) and recommended Sound IDs.
- **jjsskillbuilder.com/moveset-codes** — 28 "Zstd-verified" kits. Cards show a
  per-skill **structure line** (e.g. `ANIM -> SFX -> WAIT -> HITBOX -> SFX -> VISUAL`)
  and an `Open in Studio → /?preset=<slug>` link; the raw codes load client-side, so
  they are not in the HTML. Companion resources on the same site: `/animation-ids`
  (515 native animations with exact `ANIM_USE [set, index]` coordinates),
  `/sound-ids` (1,717 entries), `/guides` (34 block recipes).
- **Import path** (their import guide): Character Block → Configure → paste `KLUv/`
  → Finish. Mobile/console clipboards can truncate long codes; one missing character
  breaks the zstd/base64 payload. Failures also come from wrong base or moderated
  sound IDs.
- ⚠ `jjsskillbuilder.com/codes` = **promo codes** (e.g. RIA2026) — a different thing
  from `KLUv/` moveset codes.

## Decoded corpus (2 kits, both round-trip through our lib)

| File | Author / base | Entries | Standout |
| --- | --- | --- | --- |
| `tmp/community_codes/meguna-move-swap.txt` | AzureContent · Ten Shadows | 5 | SWITCH skill, `FLIP` req, USE passive entry |
| `tmp/community_codes/yuji-black-flashes.txt` | Tango · Vessel | 3 | custom M1s, GRAB finisher, PARTICLE stacks |

### Meguna Move Swap (Ten Shadows)

- **Hide-pair idiom on one key**: `shadows` `{AWK}` and `shrine` `{AWK2}` both sit on
  key 1 — base↔awakening swap exactly like our vessel rows (visibility flags, not
  separate slots).
- **Passive entry**: `Unnamed` `{USE, AWK, AWK2, NOSTUN, NOCANCEL}` — `USE` marks a
  keep-alive/state entry; AWK+AWK2 together = visible in both forms.
- **`「SWITCH」` skill** (key 5, cd 5, tooltip `"AWK"`): one branch `na` gated by
  `Req: [{FLIP: true, K_NAME: "ULT"}]` — **new requirement keys `FLIP` and `K_NAME`**
  (branch fires on a flip/ULT condition). Tooltips are reused as markers by creators.
- **Awakening entry** `switch`: `duration: 1e+44` (junk magnitude from the exporter),
  `delay: 0`, `extra.COLOR: "100,0,0 0,0,0"`.
- Node kinds include **`ULTGIB` ×3** (game-accepted; our blocks coverage is
  catalog-only for it) and VISUAL **`HighlightCore` ×2** (not in our 47-list).

### yuji black flashes (Vessel)

- Three custom-M1 entries (`Unnamed`, `blackflash`, `Finisher`), all `prop={INV}`,
  29–35 lines each. Branch names are sloppy in the wild: `land`, `tar`, **`в`
  (Cyrillic)**, `d`, and an **empty-string** branch — our E_BRANCH rules still parse
  them, but expect noise from community imports.
- Kind histogram: `VISUAL×154 PARTICLE×73 SFX×43 WAIT×25 ANIM×19 VELO×18 STATE×12
  LOOP×6 HPGIB×6 HITBOX×3 GRAB×3 BRANCH×2`.
- **GRAB-based finisher** (`TIME 0.63`, HumanoidRootPart→HumanoidRootPart), STATE
  `Stun` + `DirectionLock`, `LOOP {BACK 5, AMOUNT 10}`, a bare `{"BRANCH":"BF"}`
  head mid-line (the first-winner idiom we deliberately DROP in our own builds),
  a looped `ANIM [10,22]` + `VELO TRUE RAGDOLL` black-flash beat, and
  `Screen Color` / `Field of View` flashes on `LAST HIT` variants.
- **PARTICLE stacks** carry the full emitter surface (FLIPBOOK MODE/SIZE/FRAMERATE,
  SPREAD ANGLE, ORIENTATION TYPE, TRANSPARENCY ranges, SQUASH, DRAG…) — `blocks.ts`
  exposes a subset; the full game shape stays in docs08.

## Catalog gaps observed (game accepts, our lists lack)

| Value seen in codes | Where | Our state |
| --- | --- | --- |
| VISUAL `EFFECT: "HighlightCore"` | Meguna ×2 | not in `VISUAL_EFFECTS` (47) → `W_VISUAL_UNKNOWN_EFFECT` warn |
| `STATE: "DirectionLock"` | yuji ×3 | not in `STATES` (6: IFrame/SpeedMultiplier/Stun/NoDash/NoBlock/NoM1) |
| `ANIM_USE` `[17,24] [17,6] [10,22] [10,23] [2,9] [2,4] [2,7] [8,10]` | yuji | not in `ANIMS` (set 17 unseen; several indices missing) |
| HITBOX field **`BRANCH TARGET`** | yuji HITBOX nodes | **was missing from `blocks.ts` HITBOX** (docs03 documents it; PROJECTILE/COUNTER already had it) → **added this pass** |

Why the others were **not** auto-added: `VISUAL_EFFECTS.length === 47` is pinned by
`tests/visual.test.ts` as game-export truth, and DirectionLock/ANIM pairs come only
from third-party code. Promote them after a fresh game export confirms (that update
must touch the pinned test deliberately).

## Validation implications

- Unknown VISUAL effect = **warn only** (`lib/validate.ts:245`) → community codes
  import with warnings, not hard errors.
- `ANIM_USE` membership is not validated (only set ≥1, index ≥0) → out-of-catalog
  pairs pass silently (good for import, hides drift).
- Awakening `duration` can arrive as `1e+44` — a sanity clamp would be a future
  validate improvement.

## Community build grammar (from the hubs' structure lines)

- Universal opener: `ANIM → SFX → WAIT → HITBOX → SFX → VISUAL`
- Counter kit: `ANIM → SFX → COUNTER → VISUAL → WAIT → HITBOX → VELO → SFX`
- Zoner: `ANIM → SFX → WAIT → PROJECTILE → SFX → VISUAL (×N)`
- STATE-gated rush: `ANIM → STATE → SFX → VELO → …`
- Mobility finisher: `… → HITCNCL → TELEPORT → ANIM → WAIT → HITBOX`
- Multi-hit: `WAIT → HITBOX` repeated with VELO uppercuts; loop finishers use
  `LOOP AMOUNT 10` + FOV/Screen-Color flashes (yuji).

## Next candidates (fetched, not yet decoded)

- ~~`dio-brando-jjs-moveset-code-depozz`~~ — **decoded → [12 — Dio Brando, decoded](./12-dio-brando-decoded.md)**.
- `overdrive-jjs-moveset-code-depozz` (Depozz · Vessel): Dash + Charge special +
  8 skills, 13 chunks.
- jjsskillbuilder `?preset=` kits — need their client-side data endpoint.

## Recommendations

1. Confirm `HighlightCore` / `DirectionLock` against a game export, then add them
   (and update the pinned47-effect test in the same commit).
2. HITBOX `BRANCH TARGET` added to `blocks.ts` this pass (docs03 already claimed it).
3. ~~Consider a warn for out-of-catalog `ANIM_USE` pairs (currently silent).~~
   **Shipped with docs 12: `W_ANIM_USE_UNK`.**
4. ~~Clamp absurd awakening durations on import.~~
   **Shipped with docs 12: AWAKENING `DURATION` clamped to [0, 3600] in `parseEntry`.**

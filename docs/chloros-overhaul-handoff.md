# Chloē Overhaul — Agent Handoff

> **For the next agent:** this document is the complete briefing for reworking
> Chloē, the Grove Warden (`characters/chloros-grove-warden.json`). Read it
> before touching the kit. The user's mandate is at the top; everything else is
> context, constraints, and hard-won lessons.

---

## 1. Mission (user, verbatim)

> "The special disappears when I try to use it, give a handoff to a new agent
> that will improve, overhaul/rework the character with more moves from
> community movesets and combos and connections, not just attacks that don't
> string together with no routes."

In short:

1. **Fix the broken special** (§2 — root cause already diagnosed).
2. **Overhaul the moveset** with more mechanics sourced from **community
   movesets** (§5 — not the site roster, ever).
3. **Build combos and connections — routes.** The current kit is a set of
   individually-gated attacks that do not string into each other (§4). The user
   wants real combo routes: hit-confirms, cancels, launchers, air-carry,
   enders — moves that connect.

---

## 2. Known bug: "the special disappears when I try to use it" — DIAGNOSED

The kit's mode-shift move **Chloē** (the intended `SPECIAL` entry) is exported
without a slot type, so the game never registers it as a special move.

Evidence (run `npx tsx tmp/dbg_special.ts` if it still exists, else reproduce
with the snippets below):

- The kit has 15 skills; exactly one has **no `slot` field**: `"Chloē"`.
  In the builder source (`tmp/build_chloros.ts`, `specialEntry()`, under the
  comment `── SPECIAL: Chloē (mode shift) ──`) the object is returned with
  `name`, `key: null`, `cd: 3` — **no `slot: "SPECIAL"`** (and it uses `cd`
  where `ParsedSkill` expects `cooldown`).
- Encoding writes `K_NAME: skill.slot` (`lib/klvu.ts` `buildEntry`) →
  `undefined` → JSON drops the key. The shipped code's 13th entry decodes to
  **`K_NAME: MISSING`**:
  ```
  doc entries: 15 | K_NAMEs: MELEE×4, SKILL×8, MISSING, AWAKENING, CHASE
  ```
- `decodeToSkills(encodeFromSkills(kit.skills))` **throws**
  `Unknown slot type "undefined"` — the direct roundtrip is already broken.

**Likely in-game effect:** the import contains an entry the game cannot
classify, so the special slot ends up empty/stubbed; pressing it consumes or
clears it → "the special disappears when I try to use it."

**Fix direction (verify in-game):**

- `specialEntry()` must return `slot: "SPECIAL"` and `cooldown: 3` (not `cd`).
  `lib/klvu.ts` then writes `COOLDOWN` for `SPECIAL`/`CHASE` entries properly.
- Rebuild, re-run all gates (§8). Watch for test pins that reference the
  special entry's shape — update pins only when the new behavior is intended,
  and say so in the PR.
- Secondary symptom already patched in the Studio: skills without `slot`
  crashed the skills list (`s.slot.slice`) — guarded in
  `components/Studio.tsx` (`(s.slot ?? "—").slice(0, 4)`); don't regress it.

---

## 3. Current character — shipped state

- **Repo:** `Clovetie/JJSskbuilder`, kit at
  `characters/chloros-grove-warden.json` (main at time of writing:
  `2c064ae`; PRs #7–#13 all merged & deployed).
- **Base:** Ten Shadows (Megumi). **Author:** arena-agent.
- **Stats:** 0 errors / 27 warnings (all `W_ANIM_USE_UNK` — known-acceptable),
  1,251 nodes, exported code 21,104 chars (`KLUv/…`), dmg 128, cast 18.46s.
- **Test suite:** `npm test` → **69/69** (includes pinned assertions for the
  community ports — see §7).

### Slot map (15 skills)

| # | slot | name | key | cd | notes |
|---|------|------|-----|----|-------|
| 0–2 | MELEE | Verdant Jab / Briar Hook / Thorn Rip | — | — | M1 string; branches Hit, Blocked, Victim, M1 Toxos, M1 Dendron |
| 3 | MELEE | Grove Slam | — | — | launcher family: DownSlam / Uppercut / M4 branches |
| 4–7 | SKILL | Rhízōma Charge / Ákantha Volley / Kórmion Rake / Dendra Fall | 1–4 | 1 | base-mode forms; each has CD Fail, Fin, Air Lyssa/Toxos/Dendron, Hit/Blocked tails; Rake has **Rake Rekka** chain |
| 8–11 | SKILL | Rhízōma Wreath / Ákantha Storm / Kórmion Quake / Dendra Cataclysm | 1–4 | 6 | mode forms (same keys → double-bound with #4–7) |
| 12 | **(missing)** | Chloē | null | (cd:3) | mode-shift special — **broken, §2** |
| 13 | AWAKENING | Ánthema | — | — | 91-node spike-rain finale |
| 14 | CHASE | Bramble Vault | — | 6 | chase/extender skeleton (branches Air, OnHitTarget, HitCheck…) |

### Tag economy (do not expand without reason)

- **Mode** — cycle 0→1 Lyssa→2 Toxos→3 Dendron→reset 0, driven by the special
  (`gte(MODE, n, …)` ladder runs **before** the +1 add; add-then-check would
  skip 3). Mode gates which form of keys 1–4 fires.
- **Bloom** — combo/resource counter; `Fin` gate is `Bloom ≥ 4`
  (`finGate()`). Grove tags (`GROVES[0..2]`) gate the planting ladder.
- Keys **1–4 are double-bound** (base form + mode form) — this is a hard
  constraint from the roster rules (§6), so new mechanics must **merge into
  existing skills/branches**, not add keys.

---

## 4. Design critique → what "routes" should mean here

**Current shape:** each special is a self-contained cast: tag gates → mode
branch → animation/visuals → a Hit/Blocked tail that mostly just flips to
Toxos/Dendron variants. M1s string among themselves, but specials do not flow
into anything: no cancel windows, no launcher→air→slam sequences, no
hit-confirm into follow-ups, no reason to press a second button mid-combo.
Result (user's words): *"attacks that don't string together with no routes."*

**Overhaul direction to explore (not prescriptive — you own the design):**

1. **Route tables first, moves second.** Write down 3–6 named routes per mode
   before building nodes, e.g.:
   `M1×3 → Grove Slam (Uppercut) → air special (Air Toxos) → chase Bramble Vault → finisher`.
   Every route must be executable with the existing four keys + M1s.
2. **Hit-confirm cancels.** On `Hit` branches, allow the next step of a route
   to fire (community **Rekka** pattern — repeated inputs, later parts
   confirm-only; see `docs/research/18-community-round2.md` and
   glossary.infil.net Rekka). Kórmion Rake already prototypes this with
   `Rake Rekka` / `Rake Rekka 2` — extend the idea, don't leave it one-off.
3. **Launcher / air-carry / ender grammar.** Grove Slam's Uppercut/DownSlam
   branches and the existing `Air Lyssa/Toxos/Dendron` branches are the raw
   material: make the air forms *the middle* of a route rather than alternate
   casts.
4. **Make tags route memory, not just gates.** Bloom already accumulates —
   design it so a string *earns* the finisher (Fin ≥ 4) as the route's payoff.
   Mode already swaps move forms mid-fight — treat mode changes as combo
   rewards, not skin swaps.
5. **Bramble Vault (CHASE) as the connective tissue** — chases that extend
   routes after knockback instead of being an isolated button.
6. **Special (once fixed) as the route driver** — mode shift should be a
   combo-accessible state change (it costs a press + CD 3 today).

Deliver the route design **in the PR description** as a small table
(route → keys → branches used) so the user can test it in-game checklist-style.

---

## 5. Community sources — where new moves must come from

**Rule: the site's own roster/kits are FORBIDDEN as design sources** (user:
*"don't take it from the site! … this is just more slop onto slop!"* /
*"DO NOT USE ANY FROM THE SITE … would result to 'inbreeding'"*). Roster JSON
is valid only as engine-syntax reference (`docs/research/15-…`).

**Catalog:** `docs/research/20-community-movesets-for-reuse.md` — append a row
to its "Ports shipped" table for every new port (kit, author, source URL).

Inventory at handoff (decode status in doc20):

- **Shipped so far:** yuji black flashes → grab-cage Fin; IZSeal → escape
  blink (plant TELEPORT); Pre-Shinjuku @Space → ragdoll tail; IZSeal → Speed
  state; ps Nue → inline TELEPORT.
- **Available to port:** Overdrive (Depozz) — 16 entries decoded in
  `tmp/community_codes/overdrive.txt` (Energy Stomp ≈ Katápates, etc.);
  ps spawn/Scrapped TELEPORT shapes; Mikiri-counter (Sekiro) posture-stomp
  idea; Scorpion spear pull (MK) — impale→pull→free hit; Rekka grammar
  (Fei Long) — already cited for combos.
- **Do not port:** Gojo (only 7/31 chunks decodable — citation only,
  `docs/research/18-…` §9); Dot's Ryu Breakstride (embeds base-game `SKILL`
  nodes — not portable); **IDK Sukuna = author said no repost — research
  only, never port** (`docs/research/18-…` §6).
- **Cite everything** in the kit's PR: source kit, author, URL.

---

## 6. Standing constraints (never reversed — from the user)

1. No roster/site kits as design sources (§5). Internet-sourced community
   mechanics only, each cited.
2. **Roster `key` max 4; all four Chloē keys double-bound** → new mechanics
   MERGE into existing skills/branches; **no new keys**.
3. **Charge dash must not be braced** (mobility feel) — Rhízōma Charge keeps
   its free dash.
4. **Retheme lock:** colors SEA `130,235,195` / PALE `205,255,238` /
   DEEP `52,168,136` / BARK `74,128,92`; **Greek naming**; mode/Trees/Bloom
   tag economy stays lean.
5. IDK Sukuna: research only (§5).
6. Ship flow: gates green → PR → merge → deploy → **report with an in-game
   test checklist**. The user tests on the deployed site/game.
7. Exported code may exceed the 20K import limit — the Studio Code tab shows
   **chunked copy fields** (≤20,000 chars each) automatically;
   `npx tsx tmp/export_code.ts` also writes `…part<N>.txt` files.

---

## 7. Build / export / test workflow

- **Kit builder (source of truth):** `tmp/build_chloros.ts` — manual edits
  only, then `npx tsx tmp/build_chloros.ts --write` rewrites the JSON.
  ⚠️ `tmp/` is **gitignored**: if the file is missing (fresh clone), the JSON
  is authoritative — edit it directly or recreate a builder, and always run
  the gates below.
- **Export:** `npx tsx tmp/export_code.ts` →
  `tmp/chloros-grove-warden-KLUv.txt` (+ `.part1.txt` / `.part2.txt` at 20K).
- **Gates (all must pass):**
  ```
  npm test                 # 69 tests — includes pins for community ports
  npm run build            # Next build
  npx tsx tmp/sim_v2.ts    # simulation sweep (15/15, err=0)
  npx tsx tmp/roundtrip_audit2.ts   # encode/decode stable
  npx tsx tmp/verify_code.ts        # KLUv/ prefix + byte size
  curl -s -o /dev/null -w "%{http_code}" localhost:3000/studio   # 200
  ```
  (If a `tmp/` audit script is missing, recreate from the API:
  `GET /api/characters/chloros-grove-warden` runs validate+simulate.)
- **Ship:** `gh pr create` → `gh pr checks <n>` → `gh pr merge <n> --merge`
  (merge command last in the chain) → Vercel `create_deployment` with the
  merge SHA (snake_case outer args, `git_source.repoId` camelCase, full SHA)
  → `get_deployment` until `READY` + `readySubstate PROMOTED` (never curl
  vercel.app — sandbox egress blocks it; the connector is the source of truth).
- **Tests:** `tests/character.test.ts` — the round-2 port pins (GRAB fields,
  Stun/DirectionLock, RAGDOLL launch, LOOP BACK 3 == `[VISUAL,PARTICLE,WAIT]`,
  TELEPORT fields) belong to PR #9's ports; if the overhaul reworks those
  nodes, update the pins deliberately and explain why in the PR.

---

## 8. Technical lessons (learned the hard way — do not relearn)

- **Validator timing model** (`lib/validate.ts`): `ANIM` double-counts its
  duration into `animEnd`; `GRAB`/`STATE`/`VELO` add only `+0.01`. To satisfy
  `W_ANIM_CUT`, pad the trailing `WAIT` to `animEnd − t` (round up 0.05) while
  keeping final STUN ≥ tail gap (`W_STUN_GAP`). Do not trust hand-rolled
  timing walks — read the validator.
- **`LOOP BACK` = number of body nodes** immediately before the LOOP (not
  instructions). `loop(3, 8)` → body of exactly 3 nodes.
- **Tag checks:** `">=N"` is the only form with in-game proof (kairo Focus,
  authorjjs King-of-Curses). `"==N"` and `CHECK "true"` got stuck in
  playtest. Ladder order matters: **highest check first** (a passing check
  replaces the rest of the line).
- **Special (§2):** checks run **before** the +1 add — add-then-check reads
  its own result and skips stage 3.
- **Simulator:** unsimulated node kinds push generic events (safe); `Fin`
  isn't reached at Bloom=0 — pass tags (`?tags=Bloom=5`) when testing gates.
- **Data quirks:** `DATA` fields are stringified `{Req,Line,Prop,Branch}` —
  `JSON.parse` before walking; Python walks need `n.get(f)` guards and
  `Number(b.STUN)` coercion.
- **Warnings:** `W_ANIM_USE_UNK×27` is the standing accepted set (0 errors is
  the gate). A new warning class = investigate before shipping.
- **Platform:** branch-status notes lag reality — trust `gh pr list` /
  `gh pr view`; check `gh pr list --state open` before opening a PR.
- **Never** strip the `KLUv/` prefix; user pastes may be chat-corrupted —
  never re-decode a corrupted paste.

---

## 9. Acceptance criteria for the overhaul

1. Special works in-game (mode shift fires, no disappearing move) — §2 fixed.
2. A documented **route table** (§4) — the user can execute named combos in
   a test checklist; moves string via hit-confirm/cancel/launcher grammar.
3. At least **2–3 new community-sourced mechanics**, each cited in the PR and
   rowed into `docs/research/20-…`.
4. Constraints (§6) all hold: no new keys, retheme lock, Greek names, Charge
   dash unbraced, 0 errors.
5. All gates green (§7), tests updated only with justification, chunked
   export re-generated, PR merged + deployed, report includes the in-game
   checklist.

## Round-5 addendum (2026-12-23) — stance switching actually works now

User playtest after PR #15/#16: "the special still doesn't change modes on
skills and m1s." Root cause: the SPECIAL climbed Mode with **ADD +1 TIME 60**.
Two documented traps (docs15): plain mutations are unreliable — **clear-then-
set** (`SET TIME 0`, then `SET`) is "the sure way"; `TIME 1e38` = forever and
**an expired tag matches no check**. The rmode template (docs07 §2) SETs the
absolute stance per branch + a Billboard VFX. Fixed for good in PR #17:
absolute clear-then-SET (Lyssa 1 / Toxos 2 / Dendron 3, TIME 1e38), Cancel-
tagged Billboard stance icon swapped per switch. Lesson: the simulator does
not model tag expiry or ADD failure — a sim-green cycle can still be dead in
game. Any future stance/resource tag that must persist needs TIME 1e38 and
clear-then-set; ADD is for transient counters (Bloom) only.

---

## 10. Playtest findings (shipped PR #18 — already fixed, do not regress)

The user playtested and corrected three engine semantics. A `normalize()`
pass in `tmp/build_chloros.ts` (runs over EVERY node each rebuild, including
the kairo M1 framework copies) enforces them:

1. **`ALT OPACITY` = the fade's TARGET transparency, not a duration.**
   `OPACITY 0 → ALT OPACITY 1` over `TIME` = slowly becomes invisible.
   `100` makes the engine race to "100 transparency" → effect vanishes
   almost instantly. Anything > 1 is clamped to 1. (Community exports use
   0/1 — docs06 was always right; the old "ALT OPACITY 100" belief came
   from misreading a raw export quote in docs07.)
2. **Tag node shapes:** check nodes carry ONLY `{TAG, VALUE, CHECK, BRANCH,
   LAST HIT}` — no TIME / ADD-REMOVE / SET toggles ("Check also just needs
   check"). Add nodes carry only add (never SET). Set nodes carry only set.
   Boolean `ADD/REMOVE: true` + string `VALUE` = malformed → normalized.
3. **Billboard letterbox bars removed** from the Ánthema cutscene (user:
   "remove the billboard") — Screen Color wash + whoosh + camera stay.
4. **The Q move must not hold the player.** The plant branches used
   `wait(7) + wait(8) + wait(2) + loop(3,14)` ≈ 45 s of caster lock
   ("seeding grows into a tree, players won't be able to use other
   skills"). Now: ~1.5 s cast; the anchor projectile pulses itself
   (`DAMAGE 5, STUN 0.6, FILTER INTERVAL 2, SIZE 16,14,16` for 47 s);
   mature-tree visuals fade over ~30 s (`TIME 30`, ALT OPACITY 1); grove /
   Trees tags decay via TTL (the explicit `tagRemove` at line end is gone).
5. **First route port:** Overdrive's Charged Uppercut → Grove Slam
   `Up Victim` (launch `0,90,40` ragdoll 2 + 0.4 s confirm-lock) — row #6
   in doc20. More Overdrive entries (Energized Rush confirm branches,
   Energy Stomp) remain unported for the overhaul.

Tests are at **74** — including `"Chloē playtest fixes: fade targets,
check-only tags, free plant, no billboard"` which pins all of the above.

---

## 11. Round-6 fills (PR #19) — where the routes are now

Four community moves replaced AI-flourish slop; every one strings:

| Route | Keys | Branches used |
| --- | --- | --- |
| Barrage → grab → sky | 2 (Volley) | line 3-hit barrage → `ga` grab-hold → ragdoll launch → re-press 2 in air → `Air Lyssa/Toxos/Dendron` |
| Dash → confirm string → launch | 1 (Charge) | line dash → `Hit` leap-slam → `Confirm` micro-loop → `Confirm End` + `Rush Victim` launch → air specials |
| Mikiri → free rekka | 3 (Rake) | `COUNTER` → `Katápates` forward-step stomp → `Rake Rekka` → `Rake Rekka 2` (banks Bloom) |
| Hook pull → free hit | M1×2 (Briar Hook) | `Hit` GRAB pull → unblockable 4/0.5 follow-up → point-blank `Thorn Rip` |

Sources: Overdrive (Depozz + @1Moises, docs13, raw `overdrive.txt`),
Sekiro Mikiri wiki, MK Scorpion pages — all cited in doc20 rows 15–18.
Still unported from Overdrive: `Energized Rush ga3` GRAB ender, `Detroit
Impact dash/ga` carry, `Vector Demolisher` teleport-grab, `Atomic Release`
debris loop; research-only: Gojo (partial), Dot's Ryu (base-game nodes),
IDK Sukuna (no repost).

---

## 12. Round-7 shelf pulls (PR #20) — Overdrive drained

| Route | Keys | Branches used |
| --- | --- | --- |
| Chase → carry → string | CHASE (Bramble) | `HitCheck` → `OnHit` grab → Detroit drag `0,0,-25` → `SETMELEE` → M1 string |
| Lance → blink → grab | 2 Toxos | `Toxos` lance → teleport `0,0,8` → grab → unblockable burst |
| Bloom earned → grab ender | 1 Fin ≥4 | `Fin` clear → grab TIME 1 → kick `50,25,0` → 8-dmg payout |
| Slam → debris field | 4 (Cataclysm) | `Hit` seed checks → stay-place marker → `30×12×30` pulse field ×12 |

All four = Overdrive (Depozz + @1Moises, docs13, raw `overdrive.txt`), doc20
rows 19–22. Deliberate skips: Atomic `SETCD` refund (cooldown economy),
their self-stun openers (ult-scale). Remaining shelf: none from Overdrive;
research-only holds (Gojo partial, Dot's Ryu, IDK Sukuna).

## 13. Round-8 (PR #21) — billboards gone, tags pure, rain random, M1 Killer ports

Four user calls in one pass:

1. **All billboards removed** — the four Chloē stance `modeicon` billboards
   (and their paired Cancel nodes) are gone kit-wide; the stance cycle still
   announces itself with SFX + themed burst (test reworked: asserts ZERO
   Billboards, not "modeicon only").
2. **Tag purity** — all 85 TAGs with a BRANCH or CHECK now carry explicit
   `SET: false` + `ADD/REMOVE: false` (community style, M1 Killer's own
   shape), no TIME. Covers every M1 and every tag check; round-8 test sweeps
   the whole kit.
3. **Ánthema petals** — main line gates `BRANCH RANDOM "a,b"` → two
   10-drop paths (was 9 linear), waits 0.13 → 0.08, `|x|` 4.5 → 13, z → 13,
   3 wedges per drop (was 2), both paths `BRANCH dive` into the shared
   finisher. Toxos: 3 wide circles (x ±13, z ±14), wave gaps 0.4 → 0.15.
   Dendron: zones widened to x 12/-11, falls 0.67 → 0.45s, LOOP AMOUNT
   14 → 20 (60 drops, total window preserved for the sim pin).
4. **Community ports (M1 Killer, @Thuso200)** — Blackflash → Thorn Rip
   `Hit` (row 23, launch `0,20,120 RAGDOLL 2` verbatim); Dismantle wave →
   Volley `Go` (row 24, `HITBOX 12` + launch `0,90,90 RAGDOLL 1` verbatim).

Gates: tests 77/77 · build ✓ · sim 15× err=0 · roundtrip stable 15 ·
verify 25,424 `KLUv/` · `/studio` 200 · export parts OK.

## 14. Round-8b (PR #22) — check toggle restored, grove trees built from growing blocks

Playtest report on round-8: (a) **"check is not toggled in the tags"** —
the explicit `SET: false` / `ADD/REMOVE: false` keys round-8 added to all
85 branch/check tags make the game flip its CHECK toggle off. Fix: strip
both keys entirely — canonical check node = `{TAG, VALUE, CHECK, BRANCH,
LAST HIT}`, set/add **absent** (= toggled off), check ON. (The round-8 user
rule "set and add must be false" holds: absent = false in-game; explicit
false fields are what broke the toggle.)

(b) **"can't see the trees built through blocks that grow"** — three
defects in the grove visuals: rider `POSITION`s on Slot B/C and ult
oakB/oakC were written **absolute** (`6,0,-4`) but riders use
projectile-**local** offsets (rain-wedge grammar) → trees rendered at
anchor+(12,-8), out of place; standing statics never grew (`SIZE 3.4`,
no ALT SIZE); ult oaks were 0.5s flashes. Rebuilt every site (Charge
Dendron/Slot B/Slot C + Ánthema Dendron ×3) as a **staged block oak**:
ground ring → trunk block 1 rises (`SIZE 0.5→1.9`, `ALT POSITION` up,
Exponential/Out) → WAIT 0.3 → block 2 → WAIT 0.3 → block 3 → canopy
sphere blooms (`0.7→5.2`) + halo + breath + SFX → standing tree for the
whole zone TTL (47s Charge / 34s ult), all local offsets. `Grove Full`
(now3+ nodes) celebrates with Wind Expand + halo + particles; all six
`Seed Burst` copies grow a canopy after the saplings.

Gates: tests 77/77 · build ✓ · sim 15× err=0 · roundtrip stable 15 ·
export 25,884 `KLUv/` parts [20000, 5884] · `/studio` 200.

## 15. Round-8c (PR #23) — Blackflash removed, Dendron M1s revived, gate audit, Spider-Man ports

User: "Keep adding more skills; remove the m1 blackflash and make sure
everything works as intended and nothing is gated."

1. **Blackflash out** — Thorn Rip `Hit` restored to the round-7 6-node
   confirm (Bloom Add → push → ANIM → petals); row-23 pins replaced with
   removal pins.
2. **Broken-as-intended fixes (audit)** — Briar/Thorn/Grove Slam
   `M1 Dendron` were 2-node `[WAIT, SFX]` stubs: in Dendron stance those
   M1s did nothing. Filled with the base attack (slice(2), timer + states
   + hitboxes) / the finisher dispatch. Dangling `SKILL "Pebble Throw"`
   (SPEED -1000, move doesn't exist) removed from Grove Slam `Down Hit`.
3. **Nothing gated (audit)** — 10 caster self-Stun/DirectionLock payoffs
   removed (`LAST HIT -1`, ≥0.7s): Charge `Fin`/`Hit`, Volley `Toxos`,
   Rake `Fin`, Grove Slam `DownSlam`/`Uppercut`/`M4`. Kept: victim-keyed
   states (`LAST HIT 1` — opponent lockdowns incl. Seed Burst), grab-
   animation locks (`ga`, carry), on-block recovery, M1 recovery frames,
   CD/Bloom/Grove/Seed economy. Both Toxos hit-loops: WAIT 1.5 → 0.4.
   Test sweep enforces the rule kit-wide (victim edges via `BRANCH
   TARGET`, GRAB-branch and Blocked exceptions only).
4. **Ports (Spider-Man, row 25–26)** — Web Shooters → Wreath `Toxos`
   (8/0.65 shot + webbed target); Web Trap → Storm `Dendron` (11/2 trap +
   entangled target). Their `SKILL` chain nodes stripped.

Gates: tests 78/78 · build ✓ · sim 15× err=0 · roundtrip stable 15 ·
export 26,768 `KLUv/` parts [20000, 6768] · `/studio` 200.

## 16. Round-8d — JJS canonical check-tag serialization (learned from the user's SPECIAL-block fix)

User: "Check the special block's export; i fixed the tags to check there, learn
how JJS does it and then provide it back to me with all the tag checks enabled
and fixed."

Recon: the user pasted their in-game re-export of the Chloē (SPECIAL) block.
Diffing it against the round-8b baseline showed their only functional edits
were **3 TAG checks** re-enabled on Chloē's line — and the game's own editor
writes check nodes in a shape our export never produced:

    8b (ours): { "TAG":"Mode", "VALUE":3, "CHECK":">=3", "BRANCH":"Reset", "LAST HIT":-1 }
    user fix : { "ADD/REMOVE":false, "TAG":"Mode", "SET":false, "K_NAME":"TAG", "BRANCH":"Reset", "CHECK":true, "VALUE":3 }

That is the canonical JJS shape for a routing check: **CHECK: true** (a boolean
toggle, not a string expression), **VALUE: n** holds the threshold, **SET:
false + ADD/REMOVE: false** explicitly present, and **LAST HIT** is dropped
entirely (the game default is -1 = self). A check that branches to another
branch carries ONLY the check toggled — set/add must be false ("tags that
branch to another branch MUST have only check toggled").

Why our ">=n" string form was wrong: the game's editor reads a string CHECK as
an **untoggled** check (the "check is not toggled in the tags" bug from
round-8b/8). The operator is never preserved in the editor — it strips >= to a
boolean toggle and keeps VALUE as the threshold. JJS tag checks are always
threshold comparisons (tag >= VALUE), which is why the user's re-toggled Mode
ladder (>=2, >=3) works again with CHECK:true + the same VALUE.

Two broken nodes in the user's own file (Chloē Mode 0 / Mode 1 clear-set) had
been converted to CHECK:true, SET:false with **no BRANCH** — that is a dead
no-op (a check with no target replaces the rest of the line with nothing, and
check outranks set, so the stance never cleared). Our kit still carries those
as proper **SET** nodes (SET:true, TIME:0 / TIME:1e38), so we left them alone —
only the 85 routing checks were converted.

Conversion (tmp/fix_round8d.ts, one-shot, idempotent on string CHECKs): all 85
TAG checks (>=1/2/3/4 on Mode/CD/Grove/Seed/Bloom) →
CHECK:true, SET:false, ADD/REMOVE:false, VALUE:n; LAST HIT kept only when
non-default (the 6 victim-keyed Seed checks keep LAST HIT:1). Test purity sweep
updated from "SET/ADD keys absent" to the positive pins
(CHECK===true, SET===false, ADD/REMOVE===false) plus all ">=n" CHECK-string
assertions changed to CHECK===true && VALUE===n. lib/presets.ts Echo preset
CHECK:"true" → CHECK:true (consistent canonical form).

Gates: tests 78/78 · build OK · sim 15× err=0 · roundtrip stable 15 ·
export 26,772 KLUv/ parts [20000, 6772] (concat == original) · verify fields
present · /studio 200 (prod curl egress-limited → 000 in sandbox).

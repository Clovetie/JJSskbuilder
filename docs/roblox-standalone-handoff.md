# Handoff — recreate JJS Skill Studio as a standalone Roblox experience

Target reader: an agent (or engineer) with no context who will build a new
Roblox project from this document plus this repository. This repo stays the
reference implementation; the new project is a port with two additions.

**Scope, stated once:** rebuild the Studio — kit editor, block palette,
timeline, linter, simulator, import/export — as a Roblox experience that
runs entirely in Roblox (no web backend), and extend the timeline with two
things JJS does not have:

1. a **`CAMERA` block** — camera cuts/eases/follow/shake keyframed on the
   timeline, simulated during preview and playtest;
2. **`VISUAL` with `SCOPE = "Overlay"`** — screen-space UI simulations
   (flash, vignette, letterbox, name plate, cast bar) on the same clock as
   everything else.

Plus: the builder UI itself must be proper human-grade tool UI (§9). The
anti-slop rules in §9.7 are binding, not advisory.

---

## 0. Vocabulary (use these words, no synonyms)

| Term | Meaning |
| --- | --- |
| **Kit** | one character's full document: metadata + skills (this repo: `characters/*.json`) |
| **Slot** | entry type: `MELEE`, `SKILL`, `SPECIAL`, `AWAKENING`, `CHASE` |
| **Sequence** | the ordered node list of one slot's main line (JJS calls it `Line`) |
| **Node / Block** | one timeline element (`WAIT`, `HITBOX`, `CAMERA`, …). "Block" in UI, "node" in code |
| **Branch** | named sub-sequence dispatched to by `BRANCH` / checks (`Branch` dict in JSON) |
| **Lane** | presentation track in the editor: ACTION, CAMERA, HUD (§3.3) |
| **Playhead** | the shared time cursor across all lanes |
| **Tag** | the shared numeric variable store (8-field `TAG` block, §4.2) |
| **Lint** | validation pass; output uses this repo's exact issue codes (§7.4) |
| **Sim** | deterministic timeline interpreter producing an event stream (§7) |

---

## 1. Source map — read this repo in this order

All paths relative to the repo root. Sizes are lines, as of commit
`dfa04d4`.

| Order | File | What you take from it |
| --- | --- | --- |
| 1 | `docs/research/README.md` | index of all domain research; read the TL;DR section |
| 2 | `docs/research/03-block-reference.md`, `08-blocks-complete.md` | every JJS node, fields, defaults, semantics |
| 3 | `lib/blocks.ts` (551) | **the catalog**: 35 blocks × fields × types × defaults × doc strings. Port this file to Luau, do not re-derive it |
| 4 | `lib/simulate.ts` (348) | **the interpreter**: clock rules, event shapes, loop cap, tag store, gates. Port line-by-line; §7 lists the invariants |
| 5 | `lib/validate.ts` (502) | **the linter**: every `E_*/W_*` code, thresholds, hints. Port as `Validate.luau` |
| 6 | `lib/types.ts` (183), `lib/klvu.ts` (201) | kit JSON schema; KLUv codec (read for import later, §8.5) |
| 7 | `lib/tags.ts` (78) | tag check grammar (`>=5`, `==2`, `<3`…) and mutation semantics |
| 8 | `lib/gamedata.ts` (183) | catalogs: 28 STATES, 48 EFFECTS, 5 attack types, ANIM sets, SFX ids, bases |
| 9 | `components/Studio.tsx` (1108) | existing UX flows, field editors, doc-string tooltips — behavior reference, not visual reference |
| 10 | `tests/*.test.ts` (60 tests) | **the acceptance suite** — every assertion here must have a Luau twin (§11) |
| 11 | `docs/research/09-mechanics-timings.md`, `15-handbook-semantics-patterns.md` | combat semantics: LAST HIT windows, stun gaps, branch fall-through |
| 12 | `docs/research/17-skill-builder-wiki.md` | field-by-field wiki↔JSON key map, timings, counterability |
| 13 | `characters/*.json` (9 kits) | golden inputs for parity tests (§11.1) |

Do **not** port: React, the web KLUv codec's byte-level quirks (§8.5),
`components/Viewport3D.tsx` (web-only renderer — Roblox has real 3D).

### 1.1 One-shot exporter (ships in this repo)

`scripts/export_for_roblox.ts` is committed here. Run:

```bash
npx tsx scripts/export_for_roblox.ts     # writes tmp/roblox-export/
```

It emits two things:

- **`Catalog.luau`** — `lib/blocks.ts` serialized as a Luau literal: all
  35 blocks with fields, types, defaults, and doc strings verbatim.
  Multi-word keys are bracketed (`["LAST HIT"] = -1`); identifier keys
  stay bare. Never hand-edit or hand-copy the catalog — when
  `lib/blocks.ts` changes, re-run the exporter.
- **`golden.<kit>.json`** — one per kit in `characters/`, **segmented per
  skill** (each skill's stream restarts at `t=0`, so parity must compare
  per skill):

```json
{ "kit": "authorjjs",
  "skills": [
    { "name": "Collapse", "slot": "SKILL",
      "events": [ { "t": 0.03, "kind": "SKILL", "node": 0, "label": "…" } ],
      "codes": ["W_ANIM_USE_UNK"] }
  ] }
```

Copy both into the Roblox repo: `src/Shared/Catalog.luau` and
`src/Shared/Goldens/`. These files are the parity contract (§11.1). If the
exporter itself needs a change (new event field), change it in this repo
and regenerate — the Roblox side never edits golden files.

---

## 2. Product definition

### 2.1 What v1 ships

- **Kit screen**: list kits, create, import (paste Kit JSON), delete.
- **Editor**: header (kit name, slot tabs, lint pill, Simulate, Export),
  palette, three-lane timeline, inspector, sim console.
- **Linter**: identical codes to `lib/validate.ts` (§7.4), inline: click a
  warning → select the offending block and scroll it into view.
- **Simulator**: deterministic event stream, visualized on the timeline
  (moving playhead), in the 3D viewport (dummy, hitboxes, VFX), through
  the camera (§5), and through the HUD (§6).
- **Playtest**: one button — run the current slot against a live dummy in
  the workspace with the real Roblox camera and real GUI.
- **Export**: Kit JSON (copy to clipboard + downloadable string). KLUv
  export only if the kit contains no `CAMERA`/`OVERLAY` nodes (§8.5).

### 2.2 Explicit non-goals (v1)

- Multiplayer combat, matchmaking, damage balance, progression.
- KLUv decode inside Roblox (§8.5 explains the bridge; the decoder is a
  later milestone).
- Marketplace, badges, chat, servers beyond a single build place.
- Importing JJS animations by id beyond what `ANIM_USE [set, index]` maps
  to — the animation table ships as data (§8.4).

### 2.3 The loop (must feel identical to the web Studio)

Build → lint (auto, on every edit, debounced 150 ms) → Simulate (Space) →
watch playhead + camera + HUD + dummy → fix warnings → Export.

---

## 3. Data model

### 3.1 Kit JSON (schema v2)

Byte-compatible with this repo's `characters/*.json` plus one additive
top-level field (`schemaVersion`) and the node additions of §5–§6. One
file = one kit.

```jsonc
{
  "schemaVersion": 2,              // new; absent = v1 (imported JJS kit)
  "name": "AuthorJJS",
  "base": "Vessel (Yuji)",
  "author": "…",
  "description": "…",
  "mechanic": "…",
  "skills": [
    {
      "name": "Collapse", "slot": "SKILL", "key": 1, "cooldown": 14,
      "req": [], "prop": {}, "extra": { "TOOL TIP": "…" },
      "line": [
        { "K_NAME": "SPECIAL", "COOLDOWN": 0, "DATA": "…" },
        { "K_NAME": "ANIM", "ANIM_USE": [26, 3], "PREVIEW": [0, 0.333] },
        { "K_NAME": "WAIT", "TIME": 0.34 },
        { "K_NAME": "CAMERA", "CAM MODE": "Ease", "POS": "0, 6, -14",
          "TIME": 0.4, "EASING STYLE": "Quad", "EASING DIR": "Out" },   // new
        { "K_NAME": "VISUAL", "SCOPE": "Overlay", "KIND": "Flash",      // new
          "COLOR": "255, 80, 40", "OPACITY": 1, "ALT OPACITY": 0,
          "TIME": 0.25 },
        { "K_NAME": "HITBOX", "DAMAGE": 4, "STUN": 0.6, "…": "…" }
      ],
      "branches": { "Hit": { "Line": [ /* … */ ], "Req": [] } }
    }
  ]
}
```

Rules:

- `K_NAME` values are exact strings; never rename, never "fix" spelling
  (`VELO` not `VELOCITY`, `HITCNCL`, `SETMELEE`…).
- Vector fields are strings `"x, y, z"` (rule 6 of `AGENTS.md`).
- `line` order is the single source of truth for time (§3.3).
- v1 kits (no `schemaVersion`) import unchanged; `CAMERA`/`OVERLAY` can
  only be authored, never imported from JJS.

### 3.2 Node time model

The sequence is sequential and wall-clock: each node advances the clock by
its own cost. Non-blocking nodes cost `0.01 s` (this repo's `BUFFER`).
Blocking nodes cost their `TIME` (`WAIT`), or their embed duration, or —
for `HITBOX`/`VISUAL`/… — `0.01` plus whatever `WAIT`s follow. The sim
never sleeps; it computes timestamps. Playback maps timestamps to
`task.wait` / `RenderStepped`.

### 3.3 Lanes (editor presentation only)

Three lanes share one playhead and one ruler:

| Lane | Contains | Clock |
| --- | --- | --- |
| **ACTION** | every blocking node + inline feedback nodes (the whole JJS sequence) | sequential — drives time |
| **CAMERA** | `CAMERA` nodes, x-position = its computed start time, width = `TIME` (Cut = 12 px diamond) | derived |
| **HUD** | `VISUAL` nodes with `SCOPE="Overlay"`, x = start, width = `TIME` | derived |

Sequence stays authoritative. Drag within a lane = splice the node to the
position whose simulated start time matches the drop (recompute start
times after each edit — sequences are ≤ a few hundred nodes; recompute is
O(n), do it on every mutation). Drag across lanes = same splice, lane
membership follows `K_NAME`/`SCOPE`.

---

## 4. Block catalog port

### 4.1 The 35 existing blocks (port from `lib/blocks.ts`)

```
Timing:    WAIT
Combat:    HITBOX  PROJECTILE  COUNTER  HITCNCL  GRAB  SETMELEE
Feedback:  ANIM  SFX  VISUAL  PARTICLE
Movement:  VELO  TELEPORT  LOOK
State:     STATE  SETCD
Logic:     BRANCH  LOOP  TAG  CONNECT  HITBOXGATE
Utility:   SKILL  SPECIAL  (gates: AIR JUMP HP AIM HOLD ULT DOMAIN DUR BAR)
Embed:     HPGIB  ULTGIB  EVGIB
```

Each block: name, category, field list (key, type, default, one-line doc),
exactly as in `lib/blocks.ts`. The doc strings are shipped in the inspector
under each control (§9.4) — copy them verbatim; they encode wiki knowledge
(`docs/research/17`).

New for the Roblox catalog: `CAMERA` (§5) and `VISUAL.SCOPE/KIND/…`
(§6). Total block types: 36.

### 4.2 Semantics that must survive the port (from `lib/simulate.ts`)

1. **Clock**: `t += 0.01` per non-blocking node; `WAIT` adds its `TIME`
   (values < 0.05 are legal but lint as `I_WAIT_TINY`; the game may skip
   them — keep the info code).
2. **LOOP**: `LOOP BACK` = number of preceding nodes to replay, `LOOP
   AMOUNT` iterations, hard cap **25** (`MAX_LOOP_ITER`), `W_LOOP_NOOP`
   when either ≤ 0, `W_LOOP_OVERREACH` when back reaches before index 0.
3. **TAG**: 8 fields. `CHECK` is evaluated **before** mutate (check wins);
   a passing check **replaces the rest of the sequence** (dispatches its
   `BRANCH`). `LAST HIT`: `1` = opponent, `-1` = self. Check grammar from
   `lib/tags.ts` (`>=`, `<=`, `==`, `!=`, `<`, `>` + number).
4. **BRANCH node**: unconditional jump; the rest of the source sequence is
   dropped. Branch labels must match a skill name or branch label
   character-for-character (`E_BRANCH_MISSING`).
5. **Req gates**: `AIR/JUMP/HP/AIM/HOLD/ULT/DOMAIN/DUR/BAR` are evaluated
   when the skill dispatches; failure = skill does not run (sim: no events
   + a note).
6. **LAST HIT windows**: `HITBOX`/`ANIM`/`STATE` `LAST HIT > 0` activates
   only if a target was hit within N seconds; `-1/0` = self. Research:
   `docs/research/15`.
7. **Stun gap**: `W_STUN_GAP` — final stun must cover the tail to the next
   hitbox (the linter computes the number; copy the formula from
   `validate.ts`).
8. **`W_ANIM_CUT`**: move end vs. anim end (`t + preview span`); a later
   ANIM supersedes an earlier one (assign, not max — see `validate.ts`
   around the `animEnd` assignment).
9. **Event stream**: `{ t, kind, node, label, … }`, kinds and payload keys
   exactly as §7.2; events with duration carry `end`.
10. **Speed/preview rules**: negative `SPEED` plays reversed (valid), `SPEED
    0` on looped anims is the game default (valid), `PREVIEW [0,0]` +
    SPEED 1 cancels the current animation.

### 4.3 Catalogs (`lib/gamedata.ts`)

Ship as data modules: `STATES` (28), `VISUAL_EFFECTS` (48 — includes
`Strong Lightning`), `ATTACK_TYPES` (5), `ANIM_SETS` (25 sets × ~20 rows —
export with the exporter), `SFX` ids used by kits, `BASES`. Lint codes
`W_VISUAL_UNKNOWN_EFFECT` / `W_ANIM_USE_UNK` are **advisory, never
blocking** — catalogs are subsets of the live game.

---

## 5. NEW BLOCK: `CAMERA`

### 5.1 Fields

| Key | Type | Default | Meaning |
| --- | --- | --- | --- |
| `CAM MODE` | enum `Cut` / `Ease` / `Follow` / `Shake` | `Ease` | |
| `POS` | `"x, y, z"` | `"0, 0, 0"` | target position (Cut/Ease), follow offset (Follow) |
| `LOOK` | `"x, y, z"` | `""` | look-at point; when set, overrides `ROT` |
| `ROT` | `"pitch, yaw, roll"` | `"0, 0, 0"` | degrees; used when `LOOK` is empty |
| `RELATIVE` | bool | `true` | `POS`/`ROT` are offsets from the camera CFrame at node start (true) or world-absolute (false) |
| `TIME` | number | `0.5` | Ease tween seconds; Shake duration. Cut ignores it |
| `FOV` | number | `0` | target field of view; `0` = unchanged |
| `EASING STYLE` | enum (same 11 as VISUAL: Linear, Sine, Quad, Cubic, Quart, Quint, Exponential, Circular, Back, Bounce, Elastic) | `Quad` | |
| `EASING DIR` | enum `In` / `Out` / `InOut` | `Out` | |
| `FOLLOW` | enum `Self` / `Target` | `Self` | Follow subject: the caster, or the sim's current target (last-hit victim) |
| `SMOOTH` | number | `0.15` | Follow lag seconds; per-frame alpha = `1 - exp(-dt / SMOOTH)` |
| `SHAKE AMP` | number | `0.6` | Shake: peak studs, linear decay to 0 across `TIME` |
| `SHAKE FREQ` | number | `18` | Shake: Hz |

### 5.2 Timeline semantics

- **Non-blocking**: costs `0.01 s` on the ACTION clock, like `VISUAL`.
  It still *starts* at its position in the sequence and is drawn on the
  CAMERA lane.
- **One camera channel.** A new `CAMERA` node cancels any in-flight tween
  or follow from an earlier node, capturing the current CFrame as its
  implicit `from`. Never blend two camera nodes.
- `Cut`: set CFrame (and FOV) instantly at `t`.
- `Ease`: tween current → resolved target over `TIME` with the easing
  pair. Resolve order: if `RELATIVE`, target = from × offset(`POS`,
  `ROT`); else world `POS` + `ROT`. If `LOOK` non-empty, orientation =
  lookAt(from.Position, parse(`LOOK`)) instead of `ROT`.
- `Follow`: from `t` until the next `CAMERA` node or sequence end, every
  `RenderStepped`: subject CFrame → smoothed by `SMOOTH` → apply offset →
  camera. No end time of its own.
- `Shake`: from `t` for `TIME` seconds, add to the camera:
  `offset = AMP * (1 - age/TIME) * noise(age * FREQ * 2π)` per axis
  (position studs + rotation ~2° scaled by AMP). After `TIME`, offset is 0
  — no cleanup node needed.
- `FOV ≠ 0`: tween `Camera.FieldOfView` over the same `TIME`/easing (Cut:
  instant). FOV is part of the channel — a later node with `FOV 0` leaves
  FOV where it is (do not reset).

### 5.3 Sim event

```lua
{ t = 1.20, kind = "CAMERA", node = 6,
  label = "camera Ease → (0, 6, -14) 0.4s Quad/Out",
  mode = "Ease", pos = {0,6,-14}, look = nil, rot = {0,0,0},
  relative = true, dur = 0.4, fov = 0,
  easing = { style = "Quad", dir = "Out" },
  follow = nil, smooth = 0.15, shake = nil }
```

Follow nodes: `mode="Follow"`, `follow="Self"|"Target"`, `dur = nil`
(until replaced). Shake: `shake = { amp=0.6, freq=18 }`, `dur = TIME`.

### 5.4 Lint codes (add to `Validate.luau`)

| Code | Severity | Trigger |
| --- | --- | --- |
| `E_CAM_BAD_VEC` | error | `POS`/`LOOK`/`ROT` not parseable to 3 numbers (`LOOK` may be empty) |
| `E_CAM_NEG_TIME` | error | `TIME < 0` |
| `W_CAM_EASE_TIME0` | warning | `CAM MODE=Ease` with `TIME=0` — hint: "use Cut" |
| `W_CAM_FOV_RANGE` | warning | `FOV` set and outside 1–120 — hint: game default is 70 |
| `W_CAM_NO_OP` | warning | `Cut` with default `POS`/`ROT`/`FOV` — moves nothing |
| `W_CAM_ON_SHAKE` | warning | `SHAKE AMP`/`FREQ` set while mode ≠ Shake — dead fields |

### 5.5 Roblox runtime (`CameraRig.luau`)

```lua
-- single channel; called by the sim scheduler
function CameraRig:play(ev)          -- ev = CAMERA event
  self.channel = { ev = ev, from = workspace.CurrentCamera.CFrame,
                   start = clock(), fovFrom = workspace.CurrentCamera.FieldOfView }
end

RunService.RenderStepped:Connect(function(dt)
  local ch = self.channel; if not ch then return end
  local cam = workspace.CurrentCamera
  local ev, age = ch.ev, clock() - ch.start
  if ev.mode == "Cut" then cam.CFrame = resolve(ev, ch.from) ; self.channel = nil
  elseif ev.mode == "Ease" then
    local k = ease(ev.easing.style, ev.easing.dir, math.clamp(age / ev.dur, 0, 1))
    cam.CFrame = ch.from:Lerp(resolve(ev, ch.from), k)
    if ev.fov ~= 0 then cam.FieldOfView = lerp(ch.fovFrom, ev.fov, k) end
    if age >= ev.dur then self.channel = nil end
  elseif ev.mode == "Follow" then
    local subject = ev.follow == "Target" and state.targetPart or state.casterPart
    if subject then
      local goal = followGoal(ev, subject.CFrame)
      local alpha = 1 - math.exp(-dt / math.max(ev.smooth, 0.01))
      cam.CFrame = cam.CFrame:Lerp(goal, alpha)
    end
  elseif ev.mode == "Shake" then
    local k = 1 - math.clamp(age / ev.dur, 0, 1)
    cam.CFrame = cam.CFrame * shakeCFrame(ev.shake, age, k)
    if age >= ev.dur then self.channel = nil end
  end
end)
```

`resolve`, `ease`, `shakeCFrame` are pure functions — unit-test them
headless. Disable the default Roblox camera scripts while the simulator or
playtest owns the camera; restore on stop (`Camera.CameraType =
Enum.CameraType.Scriptable` during runs).

---

## 6. NEW: `VISUAL` with `SCOPE = "Overlay"` (the UI-simulation block)

The existing `VISUAL` block gains `SCOPE` plus the Overlay-only fields
below. `SCOPE = "World"` (default) behaves exactly as today — no golden
changes.

### 6.1 Fields added to `VISUAL`

| Key | Type | Default | Meaning |
| --- | --- | --- | --- |
| `SCOPE` | enum `World` / `Overlay` | `World` | screen-space when Overlay |
| `KIND` | enum `Flash` / `Vignette` / `Letterbox` / `Plate` / `Bar` | `Flash` | Overlay only |
| `OPACITY` | number 0–1 | `1` | **start** opacity — plain scale, 0 = transparent (world VISUAL's inverted opacity rule does NOT apply here; say this in the doc string) |
| `ALT OPACITY` | number 0–1 | `0` | end opacity at `TIME` (default = fade out) |
| `TIME` | number | `0.2` | effect lifetime / fade duration (seconds) |
| `EASING STYLE` / `EASING DIR` | enum | `Linear` / `Out` | opacity/value curve |
| `X` | number 0–1 | `0.5` | screen-scale position (Plate/Bar anchor) |
| `Y` | number 0–1 | `0.5` | |
| `SIZE` | number | `1` | scale multiplier: Plate text = `clamp(28 * SIZE, 12, 72)` design px; Bar width = `0.30 * SIZE` of screen width |
| `TEXT` | string | `""` | Plate only (e.g. `"DISMANTLE"`, `"DOMAIN EXPANSION"`) |
| `VALUE` / `ALT VALUE` | number 0–1 | `0` / `1` | Bar only: fill fraction start/end (cast-bar progress) |
| `THICK` | number | `0.12` | Letterbox only: bar height as fraction of screen height |

World-only fields (`EFFECT`, `BODY PART`, `RUN ON SERVER`, …) are ignored
when `SCOPE = "Overlay"` — lint `W_OVL_WORLD_FIELD` (info) if present.
Overlay is **always local HUD**: never replicated, `RUN ON SERVER` is
meaningless (lint `W_OVL_SERVER` warning if set).

### 6.2 Per-kind behavior (all local `ScreenGui`)

| KIND | Construction | Motion over `TIME` |
| --- | --- | --- |
| `Flash` | full-screen `Frame`, `BackgroundColor3 = COLOR`, `ZIndex = 90` | `BackgroundTransparency`: `1-OPACITY` → `1-ALT OPACITY`, eased |
| `Vignette` | full-screen `ImageLabel`, radial alpha texture (ship one 128×128 radial PNG; fallback: four edge frames with `UIGradient`), tint `COLOR` | transparency per opacity curve |
| `Letterbox` | two `Frame`s (top/bottom), height `THICK × screen`, `COLOR` | slide from ±`THICK` off-screen to seated (position tween, eased); at `TIME` they remain seated until a new Letterbox node or sequence end — letterbox is a *state*, not a blink |
| `Plate` | `TextLabel` at `(X, Y)` scale, `GothamBlack`, `TextColor3 = COLOR`, text = `TEXT`, outline `UIStroke` 1 px `#0b0f14` at 60% | opacity per curve; holds while opacity > 0; removed when opacity reaches 0 |
| `Bar` | container `Frame` at `(X, Y)`, width `0.30 × SIZE`, height 28 design px, bg `COLOR` at 70% transparency, fill child keyed to `VALUE` | fill tween `VALUE → ALT VALUE` over `TIME` eased; opacity per curve; removed at `TIME` |

Design reference resolution: **1920×1080**. All positions are scale units;
all px values are design px multiplied by one `UIScale` =
`camera.ViewportSize.Y / 1080`.

**Channel rule (mirrors CAMERA):** one instance per `KIND`. A new node of
the same KIND replaces the running one immediately. At `TIME` the element
is destroyed (except Letterbox, which holds until replaced — and a
Letterbox node with `ALT OPACITY = 0` closes the bars).

### 6.3 Sim event

```lua
{ t = 0.34, kind = "OVERLAY", node = 12,
  label = "overlay Flash 255,80,40 1→0 in 0.25s",
  fx = "Flash", color = {255,80,40},
  opFrom = 1, opTo = 0, dur = 0.25,
  easing = { style = "Linear", dir = "Out" },
  x = 0.5, y = 0.5, size = 1, text = nil,
  valueFrom = nil, valueTo = nil, thick = nil }
```

### 6.4 Lint codes

| Code | Severity | Trigger |
| --- | --- | --- |
| `E_OVL_BAD_COLOR` | error | `COLOR` not `r, g, b` with channels 0–255 (same rule as `E_VISUAL_BAD_COLOR`) |
| `E_OVL_BAD_KIND` | error | `KIND` outside the five values |
| `E_OVL_NEG_TIME` | error | `TIME < 0` |
| `W_OVL_NO_TEXT` | warning | `KIND=Plate`, `TEXT=""` — "the plate renders nothing" |
| `W_OVL_BAR_NO_VALUE` | warning | `KIND=Bar`, `VALUE` missing — "bar never fills" |
| `W_OVL_OP_RANGE` | warning | `OPACITY`/`ALT OPACITY` outside 0–1 |
| `W_OVL_WORLD_FIELD` | info | world-only field set while `SCOPE=Overlay` |
| `W_OVL_SERVER` | warning | `RUN ON SERVER` set on an overlay |

### 6.5 Why these five kinds

They cover what real JJS-style moves need on screen: impact flash (hit
feedback), damage vignette (low-HP state), domain/expansion letterbox
(cutscene framing), skill/callout nameplate (cast identity), cast or
awakening bar (charge feedback). Anything stateful beyond a bar (combo
counters, kill feeds) is gameplay UI for the future combat mode, not
timeline content — do not add kinds to hit speculative needs.

---

## 7. Simulation engine

### 7.1 Structure

Pure, headless, deterministic: `Sim.run(skill, opts) -> { events,
notes, durationSec, totalDamage, hits, dps, tags }` (same shape as
`simulateSkill` in `lib/simulate.ts`). No Roblox API calls in the core — the same
module runs in Studio tests and in playtest. `opts.tags` seeds the tag
store; `opts.maxIter` defaults to the loop cap (25).

Port `lib/simulate.ts` directly. Invariants: `BUFFER = 0.01` per
non-blocking node; event `t` is monotonic non-decreasing; `end > t` for
duration events; `label` strings formatted like the reference (they appear
in the console — keep format `wait 0.2s`, `hitbox 3 dmg · 0.7s stun`,
`camera Ease → (0, 6, -14) 0.4s Quad/Out`).

### 7.2 Event vocabulary

The 19 reference kinds with payload keys (from this repo's simulator —
goldens pin them):

| kind | keys beyond `t,node,label` |
| --- | --- |
| `WAIT` | `end` |
| `ANIM` | `end` |
| `HITBOX` | `damage, pos, size` |
| `PROJECTILE` | `damage, pos, end` |
| `COUNTER` | `end` |
| `HITCNCL` | — |
| `SFX` | `sfx` |
| `VISUAL` | `effect, color, lastHit, end` |
| `PARTICLE` | — (label carries fields) |
| `VELO` | `force, end` |
| `STATE` | `end` |
| `TAG` | — |
| `BRANCH` | `branch` |
| `LOOP` | — |
| `SETCD` / `SETMELEE` | — |
| `TELEPORT` | — |
| `SKILL` / `SPECIAL` | — (embeds are not expanded in v1 sim; note when they would be) |
| `HPGIB` / `UL TGIB`-class (default-case kinds) | — |

Default rule (port it): any `K_NAME` without an explicit case emits
`{ t, kind = K_NAME, node, label }` at `+0.01 s` — this is how `HPGIB`,
`ULTGIB`, `EVGIB`, `GRAB`, `LOOK`, `CONNECT`, `HITBOXGATE`, and every
gate node reach the stream. Plus the two new: `CAMERA` (§5.3), `OVERLAY`
(§6.3).

### 7.3 Scheduler (playback)

Sorted array of events, index pointer, one clock (`os.clock()` in
playtest; a virtual clock in tests). On each frame: advance pointer while
`events[i].t <= elapsed`, dispatch each to its rig (`WorldRig`,
`CameraRig`, `OverlayRig`). Duration events (`end`) are handled by the rig
(lifetime), not by the scheduler. Loop-generated events already have
absolute `t` — the scheduler never re-enters the sequence.

### 7.4 Linter port (`Validate.luau`)

Port every code from `lib/validate.ts`:

```
E_ANIM_NO_USE  E_BRANCH_EMPTY  E_BRANCH_MISSING  E_DUPLICATE_KEY
E_EMPTY_BRANCH E_EMPTY_DOC     E_EMPTY_LINE      E_MISSING_KEY
E_NEG_COOLDOWN E_NO_KNAME      E_SFX_NO_ID       E_TAG_BAD_CHECK
E_TAG_NO_NAME  E_VISUAL_BAD_COLOR E_VISUAL_NO_EFFECT E_WAIT_NAN
E_WAIT_SHORT   (+ KLUv decode errors only if/when §8.5 lands)

W_ANIM_BAD_PREVIEW W_ANIM_BAD_USE W_ANIM_CUT W_ANIM_NO_PREVIEW
W_ANIM_USE_UNK W_BAD_ATTACK_TYPE W_BRANCH_SPACES W_HITBOX_NO_DMG
W_HITBOX_NO_STUN W_HITBOX_ZERO_SIZE W_LOOP_NOOP W_LOOP_OVERREACH
W_NO_COOLDOWN W_NO_NAME W_STUN_GAP W_TAG_NOOP W_UNKNOWN_BLOCK
W_UNKNOWN_FIELD W_VELO_ZERO W_VISUAL_NO_LIFETIME W_VISUAL_UNKNOWN_EFFECT
W_VISUAL_ZERO_SIZE W_ZERO_COOLDOWN W_MELEE_COUNT
(+ §5.4 and §6.4 codes)

I_WAIT_TINY (info — sub-frame waits)
```

Severity contract: errors block export; warnings and info never block
(export is allowed with warnings — this repo's rule: never ship `errors >
0`, warnings are advisory). Advisory codes (`W_ANIM_USE_UNK`,
`W_VISUAL_UNKNOWN_EFFECT`) must never be promoted to errors — catalogs are
subsets of the live game.

---

## 8. Roblox project architecture

### 8.1 Repository layout

```
JJSStudioRoblox/
  default.project.json          -- Rojo tree (serve with Rojo; if Rojo is
                                  unavailable, mirror the tree manually --
                                  the structure below is the contract)
  src/
    Shared/
      Catalog.luau              -- generated from lib/blocks.ts (§1.1)
      Schema.luau               -- kit types + defaults + K_NAME enum
      Validate.luau             -- §7.4
      Sim/
        Init.luau               -- Sim.run (§7.1)
        Tags.luau               -- tag store + check grammar (lib/tags.ts)
        Easing.luau             -- pure easing fns (11 styles × 3 dirs)
        Resolve.luau            -- vec parse, CFrame resolve, lookAt
      Goldens/                  -- golden.*.json (§1.1)
    Server/
      Init.luau
      | `HPGIB` / `ULTGIB` / `EVGIB` (default-case kinds) | — |
                                   save on BindToClose, one kit per key
                                   "kit_<slug>", version field
      PlaytestHost.luau         -- dummy spawn/cleanup (v1: local-only;
                                   keep the module boundary for later
                                   server authority)
    Client/
      Init.luau
      App.luau                  -- screen router: KitScreen | Editor
      State/
        Kit.luau                -- current kit, mutations, undo/redo
        Sel.luau                -- selected slot/node, playhead time
        Lint.luau               -- debounced Validate.run (150 ms)
      Rigs/
        WorldRig.luau           -- dummy, anims, hitboxes, sfx, vfx, tags
        CameraRig.luau          -- §5.5
        OverlayRig.luau         -- §6.5 ScreenGui host
        SimPlayer.luau          -- scheduler (§7.3) + transport UI state
      UI/
        Theme.luau              -- §9.1 constants, no hex outside this file
        Widgets/                -- Button, IconButton, Field, EnumPick,
                                   Vec3Field, ColorField, Stepper, Tooltip
        KitScreen/  Editor/
          Header.luau  Palette.luau  Timeline.luau  Lanes.luau
          Inspector.luau  Console.luau  ExportModal.luau
      Import/
        KitJson.luau            -- parse/validate schema v2 (+ v1 upgrade)
  assets/
    radial-vignette.png         -- 128×128 radial alpha (§6.2)
    icons.png                   -- 16 px stroke sheet (§9.6)
```

State management: **Fusion v3** (or an equivalent state/scope library) if
you can vendor it; otherwise a 60-line observable (`Value`, `Computed`,
`Observer`) written in `State/Observable.luau` — the UI layer must not
read kit state ad hoc. No Roact/React; the UI is small enough that
explicit `:Render()` on state change is fine, but it must be centralized.

### 8.2 Persistence

`DataStoreService`, key `kit_<slug>`, JSON body = kit. Debounced writes
(30 s after last edit + `BindToClose`). Slug = lowercase name, deduped
with `_2` suffix. Max kit size guard: 200 KB (reject with a modal copy:
"Kit too large — split it or trim branches"). No profiles, no economy.

### 8.3 Networking

v1 is single-player: no remotes required for building or playtest. Keep
`PlaytestHost` server-side anyway (dummy spawn), called via one
`RemoteEvent "Playtest"` so adding co-op later doesn't restructure the
sim. Never send the event stream over the wire — the sim runs where the
timeline runs.

### 8.4 Animation and asset data

`ANIM_USE [set, index]` maps to the 25-set table exported from
`lib/gamedata.ts` (§1.1). Ship a `AnimTable.luau` of set name → row →
`{name = "…", assetId = …}`. If asset ids are unavailable at port time,
rows keep their names and the WorldRig falls back to a visible marker
(a `BillboardGui` with the row name) plus a console note — never
silently skip an animation. SFX: same export, `Sound` instances with
`SoundId = "rbxassetid://<id>"`, `Volume`/`Speed`/`TimePosition` from the
node (`START`/`END`/`FADE IN`… — note: SFX `FADE OUT` is broken in the
live game per `docs/research/17`; the standalone game may implement it
correctly and should note the divergence in the block doc).

### 8.5 Import / export decision (KLUv)

- **v1 import:** paste **Kit JSON** (the format of §3.1). This repo's
  API already converts KLUv → JSON (`POST /api/skills/decode` returns the
  skills array; `characters/*.json` is the kit file) — add a small "Copy
  as Kit JSON" button to this web Studio as a companion task so users can
  bridge codes without touching JSON by hand.
- **v1 export:** Kit JSON only.
- **Later milestone:** in-Roblox KLUv decode needs zstd decompression.
  Options, in order of preference: (a) vendor a pure-Luau zstd
  decompressor (verify MIT/Apache license before vendoring); (b) keep the
  web bridge. Do not ship a half-working base64-only "decoder" — a wrong
  kit is worse than no import (`E_BAD_MAGIC` must stay honest).
- KLUv export from Roblox: only when the kit has no `CAMERA`/`OVERLAY`
  nodes; encode path = this repo's `lib/klvu.ts` semantics (zstd
  compress is equally out of scope for v1 — so: no KLUv export in v1,
  JSON only. State this in the Export modal: "JJS code export arrives
  with the KLUv milestone").

---

## 9. UI specification

### 9.1 Design tokens (port of `app/globals.css` — one source: `Theme.luau`)

```lua
Theme = {
  bg      = Color3.fromHex("0b0f14"),  bg2     = Color3.fromHex("0f151d"),
  panel   = Color3.fromHex("131a24"),  panel2  = Color3.fromHex("182130"),
  border  = Color3.fromHex("243044"),
  text    = Color3.fromHex("e6edf6"),  muted   = Color3.fromHex("8b9bb4"),
  accent  = Color3.fromHex("7c5cff"),  accent2 = Color3.fromHex("22d3ee"),
  good    = Color3.fromHex("34d399"),  warn    = Color3.fromHex("fbbf24"),
  bad     = Color3.fromHex("f87171"),  info    = Color3.fromHex("60a5fa"),
  -- block category tints (background of block chips; text stays --text)
  cat = {
    Timing = "1c2536", Combat = "2c1f28", Feedback = "1e2a24",
    Movement = "24213a", State = "2a2418", Logic = "1a2733",
    Utility = "251f2e", Embed = "2b2438", Camera = "17263a", HUD = "2d1f30",
  },
  radius  = { control = 4, chip = 4, modal = 8 },   -- panels: 0 (sharp)
  space   = { xs = 4, sm = 8, md = 12, lg = 16 },   -- 4 px grid
  type    = { xs = 10, sm = 12, md = 14, lg = 18, xl = 24 },
  row     = { inspector = 40, palette = 28, block = 32, ruler = 24 },
  motion  = { hover = 0.12, panel = 0.16, tooltipDelay = 0.4, fade = 0.08 },
}
```

Fonts: `Gotham` (labels), `GothamMedium` (controls/body),
`GothamBlack` (display: kit name, plate text in-game). Section headers:
`Gotham` 10 px, uppercase, `TextStrokeTransparency`-free, letter-spaced by
+0.6 px (Roblox: simulate tracking with `TextService` or accept default —
never fake it with spaces).

Signature element carried from the web app: the accent→accent2 gradient
(`92deg`, `#7c5cff → #22d3ee`) is used in exactly two places — the
primary button ("Simulate") and the playhead handle. Nowhere else.

### 9.2 Screen: Kit list

- Table, rows 48 px: `Name` (GothamMedium 14) · `Base` (12, muted) ·
  `Edited` (12, muted) · row actions (Open, Duplicate, Delete as text
  buttons, muted until hover).
- Header: "Kits" (GothamBlack 24) + `New kit` (primary gradient) +
  `Import` (outline).
- Empty state, exact copy: **"No kits yet."** / body: "Import a Kit JSON
  or start from the M1 preset." / one action: `Import`.
- Delete confirm modal: "Delete `{name}`? This cannot be undone." ·
  buttons `Cancel` / `Delete` (bad tint).

### 9.3 Screen: Editor layout (design at 1600×900, min 1280×720)

```
┌────────────────────────────────────────────────────────────────┐
│ Header 48 px: [kit name] [M1|Skill|Special|Awakening|Chase]    │
│              lint pill "0 errors · 3 warnings"   Simulate ▸    │
├──────────┬──────────────────────────────────────┬──────────────┤
│ Palette  │ Timeline                             │ Inspector    │
│ 240 px   │  ruler 24 px                         │ 280 px       │
│ search   │  CAMERA lane  40 px                  │ field rows   │
│ groups   │  ACTION lane  auto (min 96 px)       │ 40 px each   │
│ 28 px    │  HUD lane     40 px                  │ doc line 11  │
│ rows     │  ← horizontal scroll, zoom 8–120 px/s │ px muted     │
├──────────┴──────────────────────────────────────┴──────────────┤
│ Console (collapsible, default open, 160 px): sim event rows     │
│ t=0.34  HITBOX   hitbox 3 dmg · 0.7s stun          [damage 12] │
└────────────────────────────────────────────────────────────────┘
```

- **Lane rules:** CAMERA and HUD lanes show only their node types;
  empty lanes render one muted line: "No camera blocks yet." / "No
  overlay blocks yet." (their palette groups say which block to drop).
- **Blocks:** height 32 px, radius 4, width = duration × px/s (min 28
  px), label = block name (Gotham 12) + key sub-label when relevant
  (`WAIT 0.34`). Selected: 1 px `accent` border + `panel2` fill. Hover:
  `panel2`. Category tint per §9.1. Drag:1:1 follow, snap to 0.05 s grid
  (magnet within 6 px of the playhead or a neighbor edge), invalid drop =
  no move + 1 px shake, no color flash.
- **Playhead:** 2 px `accent` line across all lanes, handle =10 px
  gradient square (the second and last gradient use). Scrub by dragging
  the ruler; clicking a lane moves the playhead to that x.
- **Zoom:** Ctrl+wheel, 8–120 px/s, default 40; `F` frames the selected
  block (scroll + center).

### 9.4 Inspector

- Header: block name (GothamMedium 14) + `K_NAME` in muted 10 px caps
  (`HITBOX`) + delete (icon).
- Rows: 40 px, label column 96 px (muted 12), control right. Under each
  control, when the catalog has a doc string: 11 px muted, one line,
  ellipsized, full text in the tooltip.
- Type-aware controls: number → stepper (click-to-type + drag handle);
  bool → 32×18 toggle; enum → dropdown (40 px rows, check mark on
  current); `"x, y, z"` → three 64 px inputs with `,` separators;
  color → swatch + hex field + the palette row from `VISUAL_RGB` when
  the block is `VISUAL`; json array → inline chip editor.
- Empty selection: "Select a block to edit it." (muted, centered).

### 9.5 Console

- Rows: `t=1.20` (tabular, muted 12) · kind chip (category tint, 10 px
  caps) · label (12, text). Click row = seek playhead to `t`.
- Tabs: `Events` | `Lint` (lint rows carry code + message + "Fix" = select
  node). Damage tally pinned right: `total 36.5 · dps 8.2`.
- Sim notes (loop cap, gate failures) render as `info` rows.

### 9.6 Icons and imagery

- No emoji, no stock art, no gradients on chrome (the two exceptions in
  §9.1), no mascots. Icons = one uploaded 16 px stroke sheet (play,
  pause, stop, undo, redo, search, chevron, warning, trash, copy) —
  `ImageLabel` with `ImageRectSize = 16`. If asset upload is blocked at
  dev time: text buttons (`Play`, `Stop`, `Undo`) in `GothamMedium` 12 —
  acceptable; emoji are not.
- 3D viewport styling: default Roblox lighting untouched; the sim draws
  hitboxes as `SelectionBox`-style wireframes (`Color3` per attack type:
  Melee `#60a5fa`, Bullet `#fbbf24`, Domain `#a371f7`), stun as a 0.9
  scale `Highlight` on the dummy.

### 9.7 Anti-slop rules (binding)

1. Every visible string is written in this doc or the block docs — no
   runtime-generated prose, no "Manage", "Explore", "Get started".
2. No emoji anywhere (UI or docs shipped in-product).
3. No color without meaning: accent = selection/primary only; category
   tints only on blocks; `good/warn/bad` only on lint state.
4. Max two font weights per screen; radius ≤ 8; no drop shadows except
   modals (one: `0 4 px` black at 40%).
5. Motion: ease-out 120–160 ms for chrome; playhead and drags are linear
   and immediate; tooltip delay 400 ms; nothing bounces, nothing loops.
6. Empty states: one sentence + one action, always (examples in §9.2,
   §9.3). Errors: what happened + what to do ("Paste a complete Kit
   JSON — the code must start with `{`").
7. Unimplemented features are hidden, never disabled-with-a-badge. No
   "Coming soon". No placeholder kits named "Test Kit 1" ship in the
   build — seed data is the M1 preset and `AuthorJJS` (with permission of
   the kit's own description field).
8. Keyboard map (document it in a `?` modal, 6 rows):
   `Space` simulate/stop · `Ctrl+Z / Ctrl+Shift+Z` undo/redo ·
   `Ctrl+D` duplicate block · `Del` delete · `Ctrl+C/X/V` clipboard ·
   `/` palette search · `F` frame selected · `[ ]` zoom · `Esc` close
   modal / deselect.

---

## 10. Playtest runtime

1. **Entry:** header `Playtest` (or from Simulate → `Play in world`).
   Camera mode → Scriptable, owned by `CameraRig`.
2. **Dummy:** R15, 100 HP (or kit-defined), spawned 12 studs in front of
   the caster on a 16×16 pad; `Name = "Sim Dummy"`, `Highlight` outline
   `#34d399` (idle) → `#f87171` (stunned). Respawn 1.5 s after death;
   console logs `dummy died at t=…`.
3. **Execution:** the scheduler (§7.3) drives:
   - `HITBOX` → `GetPartBoundsInBox` at `pos` (offset from caster HRP),
     `size`, active for 0.1 s or until first hit (match this repo's
     window semantics — port from `simulate.ts`), damage →
     `dummy:TakeDamage`, stun → `WalkSpeed = 0` + freeze for `STUN`s;
   - `ANIM` → `Animator:LoadAnimation` on caster (table §8.4), play at
     `SPEED`, `PREVIEW` = `TimePosition` window, `LOOPED` → looped
     track; negative speed → play backwards (Roblox: play then set
     `Speed` negative works on `AnimationTrack.Speed`);
   - `SFX`/`VISUAL`/`PARTICLE`/`VELO`/`TELEPORT`/`STATE`/`TAG` → direct
     equivalents; `GRAB` → weld dummy to caster HRP for `TIME`;
   - `CAMERA`/`OVERLAY` → §5.5 / §6.5.
4. **Transport:** console time + a bottom-center transport strip
   (play/pause/stop, time `0.34 / 2.10`, restart). Stop restores camera
   type, clears overlays, kills the dummy.
5. **Determinism note:** playtest is a *visualizer* of the same event
   stream; physics ticks may drift ±1 frame. The headless sim (§7.1)
   remains the source of truth for tests.

---

## 11. Testing & acceptance

### 11.1 Parity harness (the contract)

1. Run `npx tsx scripts/export_for_roblox.ts` in THIS repo (§1.1); copy
   `tmp/roblox-export/` into the Roblox repo (`src/Shared/Goldens/`,
   `src/Shared/Catalog.luau`).
2. For each golden: run `Sim.run` on the same kit skills (seeded tags
   `{}`) and deep-compare events: same count, same kind sequence, `t`
   within ±0.001, same payload keys (labels compared after normalizing
   float formatting).
3. Lint parity: `Validate.run` on each kit → multiset of codes equals the
   golden's `codes` (message text may drift; codes may not).
4. Gate: the Roblox CI (or a Studio command bar script — `make test` via
   `lune`/`selene` if available, else a `RunService`-driven test scene)
   must pass parity for all 9 kits before any UI milestone merges.

### 11.2 Unit tests (TestEZ or vendored equivalent)

- `Easing.luau`: all 11 styles × 3 dirs — `k(0)=0`, `k(1)=1` (except
  documented overshoot: Back/Bounce/Elastic may exceed [0,1] mid-curve —
  assert endpoints only), monotonic for the monotonic styles.
- `Resolve.luau`: vec parsing (`"1, 2, 3"`, junk → `E_CAM_BAD_VEC`),
  relative vs absolute camera resolve, lookAt vs rot.
- `Validate`: one fixture per code — each `E_*`/`W_*` has a minimal node
  that triggers exactly it (mirror `tests/visual.test.ts` structure).
- `CameraRig`/`OverlayRig` channel rule: second node of same channel
  replaces the first; Letterbox holds; overlay destroyed at `TIME`.
- Undo/redo: 20-step mutation script, state hash equality after
  undo×20/redo×20.

### 11.3 Performance budgets

| Surface | Budget |
| --- | --- |
| Validate, 5,000-node kit | ≤ 8 ms (measure; port the reference's structure, not its React debounce) |
| Sim, 10,000 events | ≤ 16 ms build, O(1) per frame dispatch |
| Timeline render, 1,000 blocks | 60 fps — render only viewport ±200 px (virtualized) |
| Overlay/Camera rigs | zero per-frame allocation in `RenderStepped` (preallocate lerps, reuse instances) |
| Kit autosave | ≤ 200 KB payload, debounced 30 s |

### 11.4 Human QA script (run before calling UI done)

1. Create kit → add `WAIT`, `HITBOX`, `CAMERA`, `VISUAL(Overlay Flash)`
   by dragging from palette — each drag is 1:1 with the cursor.
2. Edit `TIME` in the inspector by typing; timeline width updates same
   frame.
3. `Space` → playhead moves; camera eases; flash fires; dummy reacts;
   console rows appear in time order; click a row → playhead seeks.
4. Introduce a stun gap → lint pill becomes "1 warning"; click it → the
   hitbox is selected and scrolled into view; message shows the number.
5. Undo ×5 → blocks return exactly; redo ×5 → returns to end state.
6. Tooltip appears at ~400 ms with the block's doc line; no tooltip
   flickers when crossing adjacent blocks.
7. Resize window to 1280×720 → no clipped labels, lanes still usable.
8. Everything in §9.7 is audited line by line (grep the codebase for
   emoji: `grep -P "[\x{1F300}-\x{1FAFF}]" -r src/` must be empty).

---

## 12. Milestones (exit criteria only, no dates)

| # | Deliverable | Exit |
| --- | --- | --- |
| M0 | Exporter (`scripts/export_for_roblox.ts`) output committed; Roblox scaffold (Rojo tree, Theme, Observable, empty screens) | goldens committed; place opens with themed shell |
| M1 | `Catalog.luau`, `Schema`, `Validate`, `Sim` headless | §11.1 parity green on all 9 kits; every lint code has a fixture |
| M2 | Editor: palette, single-lane timeline, inspector, console, undo, autosave | QA §11.4 items 1–2, 5–6 on ACTION lane; lint click-to-node works |
| M3 | `CAMERA` + `VISUAL/OVERLAY`: catalog fields, lint codes, rigs, three-lane timeline | unit tests §11.2 channel rules; a demo kit with camera+flash+letterbox plays back correctly |
| M4 | Playtest runtime (dummy, hitboxes, anims, sfx, transport) | AuthorJJS `Collapse` and `Pursuit` playtest end-to-end; stun/damage match sim totals |
| M5 | Kit screen, import/export JSON, presets (M1 framework + `AuthorJJS` seed), data persistence | QA §11.4 full; reload restores kit byte-identical |
| M6 | Polish pass: §9.7 audit, perf budgets, `?` shortcut modal, publish | §11.3 budgets met; §11.4 signed off; no open `E_*` on any shipped kit |

---

## 13. Risks and standing decisions

| Risk / question | Decision |
| --- | --- |
| Catalog drift between TS and Luau | Generated from this repo (§1.1); never hand-edit `Catalog.luau`. Re-run exporter when `lib/blocks.ts` changes |
| KLUv in Roblox (zstd) | JSON first (§8.5); KLUv decode = later milestone with a licensed pure-Luau decompressor; no partial decoders |
| Camera fights Roblox default camera | Scriptable mode while sim/playtest owns it; restore on stop; never mutate `CameraModule` internals |
| Overlay opacity semantics differ from world visuals (plain vs inverted) | Documented on the field (§6.1); unit test pins Flash `OPACITY=1` → `BackgroundTransparency = 1-1 = 0` (fully visible at start) |
| Non-blocking camera/HUD nodes confuse timing | Lanes derive from computed start times (§3.3); inspector shows computed `t` read-only for every node |
| Animation asset ids unknown at port | Names ship first, marker fallback (§8.4); ids backfill without schema change |
| Sim diverges from live JJS behavior | This repo's goldens are the contract; live-game divergences are recorded in `docs/research/` — update goldens only with this repo's code, never by hand |
| Scope creep (combat mode, multiplayer) | §2.2 non-goals; new kinds/blocks require a spec addendum in this file first |

**Standing rule inherited from this repo:** the game export is the
reference. Where the live JJS game and any document disagree, decoded
game exports win; where this repo and the Roblox port disagree, the
goldens from this repo win. Never "repair" values that came from a real
export (negative `SPEED`, `[26, x]` anim pairs, `Strong Lightning`,
sub-frame waits) — the linter may advise, never block, never rewrite.

# Applying animations & better visuals (JJS Skill Builder)

Research synthesis for making moves *look* right, not just simulate right.
Enforced in-tooling where possible — see [Tooling](#tooling) at the bottom.

## 1. Animations (ANIM node)

### How the game stores them
`ANIM_USE: [set, index]` — `set` = ordinal of the animation's origin
character (**oldest → newest**: Gojo=1, Yuji=2, Hakari=3, …), `index` = row
inside that character's list. `PREVIEW: [start, end]` is the **trim window**
(the in-game slider): the seconds of the animation you keep. The rest of the
timeline should line up inside that window.

Two catalogs:

- **All 515 native IDs** with `[set, index]` + Roblox asset IDs, searchable:
  <https://jjsskillbuilder.com/animation-ids>
- **Impact-frame timestamps** (which second the punch actually lands):
  <https://tuke10.github.io/> — bundled subset in `lib/gamedata.ts → ANIMS`.

Only use native JJS animations. Roblox blocks third-party uploaded animations
in other games, so a custom asset ID plays nothing for other players.

### The calibration loop (how to actually apply one)

```
ANIM [set, index]  →  WAIT 0.12–0.25s  →  HITBOX  →  impact SFX
        └─ PREVIEW [start, end] brackets the impact frame
```

1. Pick the animation, set `PREVIEW` to the window you keep.
2. Read the impact timestamp from the catalog (e.g. Twofold Kick lands
   within `[0, 1.33]`; Rapid Punches barrage runs `1.49–5.04`).
3. Put a `WAIT` after `ANIM` ≈ windup length, then the `HITBOX` + impact
   `SFX` on the same frame. There is no universal delay — every anim differs.
4. Tune in small increments (±0.03s) against the in-game preview dummy.

### Playback settings that matter

| Field | Rule of thumb |
| --- | --- |
| `SPEED` | `1.25` rapid M1 chains · `0.75` heavy telegraphed heavies · `1` default |
| `FADE IN` / `FADE OUT` | `0.08–0.15`s when chaining two anims — otherwise limbs teleport |
| `LOOPED` | Stances, barrages, charging poses **only**; single strikes must be off |
| `TARGET` | `-1` = the user (the normal case) |

### Animation cancel: pad the end with a WAIT

If the move ends before the animation does, the animation is **cancelled with
no fadeout** — a half-swing snap that reads as jank. The game stops the anim
the instant the timeline runs out of nodes, so **give the animation time to
finish**: append a trailing `WAIT` whose `TIME` covers the animation's end.

```jsonc
// …last hit, glow, SFX, then:
{ "K_NAME": "WAIT", "TIME": 0.45 }   // = animEnd − timelineEnd, rounded up to 0.05
```

How to compute it: `animEnd = position_of_ANIM + (PREVIEW[1] − PREVIEW[0])`,
`timelineEnd = sum of WAITs + 0.01 × other nodes`, pad = `animEnd − timelineEnd`
rounded **up** to the 0.05 s floor. The validator does this for you —
`W_ANIM_CUT` fires whenever a line (main or branch) ends mid-animation and its
hint carries the exact `WAIT ≥ X` to append. Roster rule: **zero `W_ANIM_CUT`
on every character** (see `characters/*.json` — each affected timeline ends
with the computed wait). Note the pad is cosmetic: it keeps the *user's*
animation alive, so it does not need to be covered by the victim's stun.

### Mixing sets
Each `ANIM` node resolves independently, so you can splice Gojo punches,
Yuji finishers and Hakari kicks inside one kit. Keep consecutive anims from
the same character unless you *want* a style switch, and blend with
`FADE IN 0.1`.

## 2. Visuals (VISUAL node)

### Coordinate & field semantics (the parts people get wrong)

| Field | Meaning |
| --- | --- |
| `EFFECT` | Native name, **exact spelling/capitalization** — a misspelled effect spawns nothing. The game ships **exactly 47**; the full list lives in `lib/gamedata.ts → VISUAL_EFFECTS` (served at `GET /api/blocks → gamedata.visualEffects`), cross-verified against pythonshenanigans + tuke10. There is **no `Explosion`/`Spark`/`Lightning`/`Aura`/`Smoke`/`Wind`/`Shockwave`** — use `Burst`/`Sparks`/`Weak Lightning`/`Circle Glow`/`Wind Streak`/`360 Wind`/`Clash`. |
| `SIZE` / `ALT SIZE` | **Multipliers, not Vector3.** Final size = `SIZE × ALT SIZE`. To grow from 25 → 2 use `ALT SIZE = 0.08`. |
| `COLOR` / `ALT COLOR` | `"r, g, b"` 0–255; `ALT COLOR` is what it fades **into** over `TIME`. |
| `OPACITY` / `ALT OPACITY` | `0` = fully visible → `1` = transparent. Fade a flash out with `OPACITY 0 → ALT OPACITY 1`. |
| `POSITION` | Offset in the **limb's frame** (the effect copies the limb's CFrame). Hand tip ≈ `"0, -1, 0.15"`; in front of the body ≈ `"0, 0, 2"` (Z) or `-2` Y in front of a fist. |
| `LIMB` | Where it attaches — `"Humanoid Root Part"` = whole body. |
| `LAST HIT` | `0` off · `1` = spawn on enemies hit within 1s · `-1` = the user. |
| `VISUAL TAG` / `PROJECTILE TAG` | Labels for `CANCEL` matching / riding a projectile. |
| `TIME` | Lifetime seconds. Specials: `Field of View` amount = zoom, `Screen Color` amount `1 → 0.01` = opacity (negative = invert, for impact frames), `Blood` amount = drops + `SIZE` = radius. |

Effects spawn at the **center of the selected limb**; everything after that
is offset math in that limb's coordinate frame.

### Recipes that carry a kit

- **Hit confirmation (community standard):** `Glow` on
  `LIMB: Humanoid Root Part`, `SIZE 0.95`, `LAST HIT 1`,
  `OPACITY 0 → ALT OPACITY 1`, `TIME 0.25` — placed right after the `WAIT`,
  on the same frame as the `HITBOX` and impact `SFX`.
- **Black Flash frame:** `EFFECT Black Flash`, `COLOR "220, 20, 40"`,
  impact `SFX 91186117342`, `WAIT 0.3–0.4` after the triggering skill
  (the game's variant window for Focus Strike / Divergent Fist / Cleave Rush).
- **Element palettes** (`lib/gamedata.ts → VISUAL_RGB`): Lapse Blue
  `40, 160, 255` · Hollow Purple `168, 85, 247` · Jackpot emerald
  `34, 211, 128` · ember `255, 120, 40` · frost `180, 230, 255` ·
  storm `255, 235, 120`.
- **Sync rule:** `WAIT → VISUAL + HITBOX + SFX` on one frame. A flash that
  lands a frame off the damage reads as jank.

### Performance
Heavy/mesh visuals lag the whole server. Use 1–2 native `VISUAL` nodes per
hit, keep `TIME` short, and reserve `Mesh`/`Run on Server`-class effects for
auras and weapons. Build the shortest version that works, then prettify.

## 3. Tooling

What the studio now enforces / provides:

| Rule / feature | Where | What it catches |
| --- | --- | --- |
| `E_VISUAL_NO_EFFECT` | validator | VISUAL with no effect name |
| `W_VISUAL_UNKNOWN_EFFECT` | validator | effect not in the verified list (likely misspelled) |
| `E_VISUAL_BAD_COLOR` | validator | COLOR/ALT COLOR not `"r, g, b"` 0–255 |
| `W_VISUAL_NO_LIFETIME` / `W_VISUAL_ZERO_SIZE` | validator | invisible effects |
| `W_ANIM_NO_PREVIEW` / `W_ANIM_BAD_PREVIEW` | validator | anim with no trim window (can't time hits) or inverted window |
| `W_ANIM_BAD_SPEED` / `W_ANIM_BAD_USE` | validator | SPEED ≤ 0 · bad `[set, index]` |
| `W_ANIM_CUT` | validator | line ends mid-animation → hint carries the trailing `WAIT ≥ X` to append |
| `W_MELEE_COUNT` | validator (character) | M1 chain ≠ exactly 4 `MELEE` entries (the game reads 4, top-down) |
| `W_BAD_ATTACK_TYPE` | validator | `ATTACK TYPE`/`ATTACK TYPE2` outside the real 5 (`Melee/Bullet/Explosion/Swarm/Domain`) |
| `GET /api/blocks` | API | `gamedata.visualEffects`, `gamedata.anims` (+ `VISUAL_RGB`, `ANIM_CATALOG` in `lib/gamedata.ts`) |
| Timeline swatch + richer summaries | studio | VISUAL rows show a color dot; ANIM rows show `[set, index] window ×speed` |
| Preview canvas | studio | renders each VISUAL with the **authored COLOR** (falls back to effect default) |

## Sources

- Fandom wiki — Skill Builder node tables (Animation slider/speed/loop/fade,
  Visual 23 settings): jujutsu-shenanigans.fandom.com/wiki/Build_Mode/Skill_Builder
- jjsskillbuilder.com/animation-ids (515 native IDs) · /mesh-ids (47 VFX names,
  RGB presets) · /guides
- tuke10.github.io — animation index with impact-frame timestamps
- scribd "JJS-Skill-Builder Tutorial" — full Visual field semantics
  (opacity, alt size math, limb frame, visual/projectile tags)
- r/JujutsuShenanigans + r/JJSSkillBuilder — glow/last-hit hit-confirm,
  particle + native VFX mixing, black-flash extraction techniques
- bloxodes.com + robloxdatabase.com — node counts, Black Flash wait windows

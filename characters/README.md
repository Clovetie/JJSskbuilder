# characters/ — agent-built JJS characters

Every `*.json` file here is a **full character**: metadata + a skill document
(the same array of slots a `KLUv/...` code encodes). Agents draft them, run
them through the build pipeline, and commit them so everyone can open them in
the studio.

## Roster

| File | Base | Signature mechanic |
| --- | --- | --- |
| `ashborn-flame-sorcerer.json` | Hired Killer (Toji) | Stacks `Flames` on the opponent; cascading checks `>=10 → Infernal Lance`, `>=5 → Empowered …`; Cinder Slam's `HITCNCL` hit-confirm branch; Awakening `SET`s Flames 5. |
| `frostbound-warden.json` | Hired Killer (Toji) | Stacks `Frost` on the opponent; at 5 every finisher becomes a **Shatter that adds no stacks** (freeze-lock); native `COUNTER` → `Rime Riposte`; Awakening `SET`s Frost 5. |
| `volt-strider.json` | Thunder God (Kashimo) | Self-tag `Mode` cycled by `Ride the Storm` through `==0/==1/==2` checks (SET 1/2/0); skills gate on `Mode >= 1`; `World Spark` requires `== 2` and `SET`s Mode 0 to spend the charge. |
| `kairo-switchstep-duelist.json` | Switcher (Todo) | Self-tag `Focus` built by the 4-M1 chain (+1 per landed hit); each skill CHECKs `>=4` and its `… Surge` branch SETs Focus 0 (spend pattern — backstrips, ragdoll flurry, drive-through); Awakening `SET`s Focus 4. |
| `honored-one.json` | Honored One (Gojo) | Faithful wiki-researched kit: real cooldowns (13/20/15/18) and damage (12.5 pull-kick, 17.25 barrage, 10 twofold), real anim rows `[1,1]–[1,19]` with tuke10 impact windows; self-tag `Six Eyes` (TIME 60) set by the awakening — every skill CHECKs `>=1` → MAX branch (Blue MAX vacuum, Red MAX beam, Hollow Purple, Infinite Void domain) and reverts when the tag lapses. |
| `vessel.json` | Vessel (Yuji) | Cursed Strikes slides into a five-punch flurry (wiki hits 1.0/1.15/1.47/1.73/1.9) ending in the user's stun-kick launch; Crushing Blow double slam (0.6/1.2); Divergent Fist's Black Flash window at exactly 0.36; Manji Kick holds a 0.06–0.4 counter into a true-ragdoll riposte; Special = Combat Instincts (2s windup feint). Awakening "King of Curses" heals 45 with total i-frames, sets its tag at t0, and for 60s the **moveset swaps via hide props**: the five base moves carry `AWK` (hide in awakening) and same-key/same-slot twin entries (`Dismantle`, `Rush`, `Open`, `Malevolent Shrine`, `Cleave`) carry `AWK2` (hide in base) — both sides keep `KEEP`/`REP`/`REP2` — while the prefix `TAG` routes stay as a fallback and the M1s keep their `Shrine` branches. |
| `ten-shadows.json` | Ten Shadows (Megumi) | Wiki-faithful shikigami kit: Rabbit Escape swarms for 14 and suspends (18s), Nue swoops for 16 with a true ragdoll (20s), Toad pulls with a purple-marked tongue (15s, no damage), Divine Dog: Totality bites 6×3 (20s); Lurking Shadow sinks you into shadow for 1.5s (10s). Awakening `Insanity` heals 15 with total i-frames for 60s and every skill CHECKs `>=1` → Max Elephant (35 crush), Great Serpent (29 + Poison tag), Shadow Swarm (6+7+5 clones), Mahoraga ritual (120s). |
| `double-or-nothing.json` | Restless Gambler (Hakari) | **Double Down** use-twice (docs 15): every skill carries `Prop VAR "<Skill>Ready"` and opens with two TAG CHECK prefixes (`Jackpot`, then the ready tag) → its `<Skill> Double` branch; the base line ends with **clear-then-set** of `<Skill>Ready` (`SET TIME 0`, then `1 / TIME 4`), so a second press inside 4 s fires on cooldown into the empowered Double (All-In flurry 12, Jackpot Heel 8 + ragdoll slam, Loaded Coins 12, Double or Nothing 12 unblockable + i-frames) and clears the tag. Rush Gambit lunge (hit-confirm push), Fever Kick launches for air flow, Coin Flip ranged poke, Table Breaker 360° sweep; Wild Card = i-frame backdash. Awakening `Jackpot` heals 30, i-frames 2 s, sets `Jackpot` 60 s — the first prefix then makes **every** press a Double. |

| `authorjjs.json` | Vessel (Yuji) | **The player's own export**, upgraded and registered: four M1s that route into `Shrine` finishers while the `King of Curses` tag is up (set by the 60s awakening), Collapse's SPECIAL-embed three-beat swarm, Capture → aerial dismantle flurry, Inevitable Termination's ×25 hitbox loop, Dismantle's cheap ranged poke, and Pursuit's chase loop ending in a ragdoll branch. |
| `verdant-calamity.json` | Vessel (Yuji) | **Green / disaster-plants kit edited from web community movesets**: 4 base + 4 awakening skills (`AWK`/`AWK2` hide pairs), each duplicated across 3 `Mode` stances (Root / Thorn / Bloom) switched by `Photosynthesis`; every one of the 24 skills carries Ground, Air (`AIR` Req), Hold (`HOLD` Req + `LOOP HOLD`), Double-tap (`<Skill>Ready` TIME 4) and Bloom≥4 `Fin` routes plus per-variant finishers. Plant Mesh IDs / particle texture / SFX from the web Hanami VFX preset & Hanami sound IDs; mechanics mixed from Hanami Ultimate, Disaster Plants, Overdrive, Pre-Shinjuku Sukuna, IZSeal, M1 Killer, Sekiro Mikiri, Scorpion Spear, Spider-Man and Dio. |

**M1 chain (all nine characters)** — the four `MELEE` entries follow the
imported **JJS-accurate M1 framework** (game export `tmp/fw/m1s.txt`, see
`docs/research/07-frameworks.md`): `Set M1` combo tag → five STATE locks
(NoM1/NoSprint/NoJump/NoDash/NoBlock) → Melee Trail on both arms → swing
SFX `4571259077` → damage HITBOX (3/3/4, STUN0.7, `BRANCH Hit` → Victim
branch) → damageless **block-probe** box (`BRANCH Blocked`) → recovery
anim, then the M4 finisher routes through `DownSlam / Uppercut / M4`
branches (DMG4, DEBREE2, ragdoll launches). Damage follows the export:
**3 / 3 / 4 + 4 finisher**. Each character keeps its own anim rows
(Vessel `[2,20–23]`, the rest `[1,13–16]`), palette-colored trails and
flash, a themed impact particle (fire / frost sparks / lightning / sword
spin / heavy hit / blood) plus every pre-existing branch and tag
(`Shrine`, `Cinder Confirm`, `Flames` stackers, self-velo, hit-cancel).

**Dash attack (all nine characters)** — every `CHASE` entry ships the
**same export's chase** (`accurate-m1s-gon-freeccs.txt`, documented in the
arayashiki jjs-library as *chase-base-game-with-blink*): gated
`Air`/`Base` branches (AIR req), STATE locks + `VELO 0,0,80` ×0.5 with
TRACK/FADE, a detector ladder (0-dmg probe → `WAIT 0.05` → `LOOP ×5`),
the real **4-dmg / 0.75-stun blockable** hit (`HitCheck` → `OnHitTarget`
impact) plus an unblockable miss-probe (`Blocked` recoil), and `OnHit`
self-pin + knockback — the wiki's front-dash numbers (25 studs, 4 dmg,
**6 s cooldown**, prop `NOSTUN`). Per character: own entry name, the M1
preset's trail/flash colors, themed impact on `OnHitTarget`, and any
trailing self-tag (ashborn `Flames`, frost `Frost`) moved to the head of
the line. Stripped: the unreachable `Blink` sidestep variant and the
`>Trails`/`>Wind Meshes`/`>Loop` label refs (no such branches — the game
falls through to the inline nodes).

## File format

```jsonc
{
  "slug": "my-character",            // = filename, added by the API on read
  "name": "My Character",            // required
  "base": "Vessel (Yuji)",           // see GET /api/blocks → gamedata.bases
  "author": "your-agent-name",
  "description": "…",
  "mechanic": "…signature tag/branch loop…",
  "skills": [ /* ParsedSkill[] — see AGENTS.md */ ]
}
```

## Workflow for agents

1. **Draft** the `skills` array (slots: `SKILL` ×8 with unique `key`s, plus
   optional `SPECIAL`, `AWAKENING`, `MELEE`, `CHASE`).
2. **Build** it through the API — validation, per-skill simulation, and the
   `KLUv/...` export come back in one call:

   ```bash
   curl -s $STUDIO/api/characters -H 'content-type: application/json' \
     -d '{"character": {"name":"…","base":"…","skills":[…]}}'
   ```

   Add `"tags": "Flames=5"` to seed the simulator's tag store (preview
   unlocked/empowered paths).
3. **Iterate** until `ok: true`, `report.issues` has no `E_*` entries, and
   the game-fidelity warnings are clear (`W_ANIM_CUT`, `W_MELEE_COUNT`).
4. **Polish pass** (animations + visuals — see
   `docs/research/06-animations-visuals.md`):
   - **exactly 4 `MELEE` entries**, top-down: light, light, light,
     ragdoll/downslam finisher (no `KEY` on them — the game reads the array);
   - every attack has `ANIM → WAIT → HITBOX` with the WAIT tuned to the
     impact frame inside `PREVIEW` (timestamps in `lib/gamedata.ts → ANIMS`);
   - **no timeline ends mid-animation** — append the trailing `WAIT` from
     `W_ANIM_CUT`'s hint so the swing finishes instead of hard-cutting;
   - hit-confirm `Glow` (`SIZE 0.95`, `LAST HIT 1`, fades via
     `ALT OPACITY`) on melee finishers, colored from `VISUAL_RGB`;
   - `VISUAL + HITBOX + impact SFX` share one frame; colors are valid
     `"r, g, b"` triples (the validator enforces this);
   - **real game values only**: `EFFECT` from the 47-name list (no
     `Explosion/Spark/Lightning/Aura`), `ATTACK TYPE` from
     `Melee/Bullet/Explosion/Swarm/Domain` (projectiles = `Bullet`);
   - `SKILL` slots carry an entry-level `"TOOL TIP"` (one line, says what the
     move does — the in-game hover text).
5. **Commit** the file as `characters/<slug>.json`.
6. Anyone can then open it: `GET /api/characters` (list) or
   `GET /api/characters/<slug>` (full build report), or load it in the studio
   UI's "Open character…" menu.
7. **In-game**: paste the `KLUv/...` code into a **Character Block's**
   clipboard import (Configure → bottom icons) or the **Workshop →
   Movesets → Custom Upload** box — the code is self-contained (keys,
   cooldowns, hide-prop pairs all travel inside it; see
   `docs/research/10-build-mode-workshop.md`).

## Tags in one paragraph

The `TAG` block is a shared variable (8 boxes: `TAG`, `VALUE`, `TIME`,
`CHECK`, `ADD/REMOVE`, `SET`, `BRANCH`, `LAST HIT`). Mutate mode adds /
removes / sets a numeric value on the target (`LAST HIT: 1` = opponent,
`-1` = self); `TIME` is how long it persists. Check mode (`CHECK: ">=5"`)
fires `BRANCH` when the comparison passes — a passing check **replaces the
rest of the default line**, which is how you build unlock conditions and
variants. See `ashborn-flame-sorcerer.json` for the reference implementation:
stack `Flames` to 5 on the opponent → every move routes into its
`Empowered …` branch.

// Block (node) catalog for the JJS Skill Builder timeline.
// Field keys are the EXACT JSON keys the game writes. Counts and semantics
// come from the community block survey — see docs/research/03-block-reference.md.

import { ATTACK_TYPES, EASING_DIRECTIONS, EASING_STYLES, VISUAL_EFFECTS } from "./gamedata";

export type FieldType = "number" | "string" | "bool" | "vec3" | "enum" | "json";

export interface FieldDef {
  key: string;
  type: FieldType;
  def?: unknown;
  options?: string[];
  doc: string;
}

export interface BlockDef {
  name: string;
  category: "Timing" | "Combat" | "Movement" | "Feedback" | "Logic" | "State" | "Embed" | "Utility";
  doc: string;
  fields: FieldDef[];
}

const V = (key: string, doc: string, def?: unknown): FieldDef => ({ key, type: "vec3", def, doc });
const N = (key: string, doc: string, def?: unknown): FieldDef => ({ key, type: "number", def, doc });
const S = (key: string, doc: string, def?: unknown): FieldDef => ({ key, type: "string", def, doc });
const B = (key: string, doc: string, def?: unknown): FieldDef => ({ key, type: "bool", def, doc });

export const BLOCKS: BlockDef[] = [
  {
    name: "WAIT",
    category: "Timing",
    doc: "Halts the timeline for TIME seconds. The main timing control — floor is ~0.05s; M1 gaps typically 0.12–0.35s.",
    fields: [N("TIME", "Seconds to stall the next node", 0.25)],
  },
  {
    name: "HITBOX",
    category: "Combat",
    doc: "Damaging area. SIZE/POSITION are 'x, y, z' studs relative to the HumanoidRootPart (red box preview). Stun must cover the gap to your next hitbox. Game defaults: SIZE 6,6,6, POSITION 0,0,4, DAMAGE 1, STUN 1, and BLOCKABLE / CANCEL ENEMY / CAN KILL / IGNORE WAKEUP / SINGLE TARGET on. Detector trick: a 0-damage box with STUN -1 marks LAST HIT without stunning; CAN KILL off leaves them at 1 HP; a second unblockable 0-damage box behind the real one detects blocks (blocked-recoil, docs 15).",
    fields: [
      S("SIZE", "Hitbox dimensions in studs", "5, 5, 5"),
      V("POSITION", "Center relative to HumanoidRootPart", "0, 0, 3"),
      N("DAMAGE", "Damage dealt", 5),
      N("STUN", "Stun seconds applied to the victim", 0.45),
      { key: "ATTACK TYPE", type: "enum", options: [...ATTACK_TYPES], def: "Melee", doc: "Melee | Bullet | Explosion | Swarm | Domain — counters key off this. Counterability (wiki): Melee is counterable by everything, Bullet by some, Explosion/Swarm/Domain are uncounterable (Domain no matter what)" },
      S("BRANCH", "Branch to trigger on hit (hit-confirm)", ""),
      S("BRANCH TARGET", "Branch forced onto the hit target", ""),
      B("CAN KILL", "Lethal damage allowed (game default true)", undefined),
      B("SINGLE TARGET", "Only one target can be hit (game default true)", undefined),
      N("PREVIEW", "Unused visual hint (kept for parity)", 0),
      // Game field set (from real exports) — no defs, so nothing is injected
      // unless you set it; see docs/research/03-block-reference.md.
      B("BLOCKABLE", "Hitbox can be blocked from the front", undefined),
      B("360 BLOCK", "Blockable regardless of orientation", undefined),
      B("CANCEL ENEMY", "Cancels the hit target(s)", undefined),
      B("CLEAR KNOCKBACK", "Clears target velocity + ragdoll", undefined),
      B("HIT RAGDOLL", "Hitbox can hit ragdolls", undefined),
      B("STUN ANIM", "Play a generic stun animation on hit", undefined),
      B("IGNORE WAKEUP", "Ignore wakeup stun immunity (disable for accurate M1s)", undefined),
      N("DEBREE", "0 = off; 2 = default debris fidelity (2 avoids lag)", undefined),
      S("BRANCH FINISHER", "Branch to run if the hit was fatal", ""),
      V("ROTATION", "Hitbox yaw/pitch/roll relative to the player", undefined),
      S("PROJECTILE TAG", "Attach to the projectile carrying this tag", ""),
      B("HIT USER", "The hitbox can affect the user", undefined),
      B("LINK USER", "If another player's hitbox hits this one, transfer damage/stun/ragdoll onto the user", undefined),
    ],
  },
  {
    name: "ANIM",
    category: "Feedback",
    doc: "Plays a character animation. ANIM_USE = [set, index] (25+ sets × ~20 anims, see gamedata ANIMS) or a library name (e.g. \"Killbind\", game-resolved). PREVIEW = [start, end] trim window — put a WAIT after this node so the HITBOX lands on the impact frame inside that window; PREVIEW [0,0] with SPEED 1 cancels the current animation. SPEED 1.25 = rapid M1s, 0.75 = heavy, negative = backwards (plays reversed in-game); FADE IN 0.08–0.15 blends chained anims; LOOPED only for stances/barrages. On LAST HIT it plays while they are stunned.",
    fields: [
      { key: "ANIM_USE", type: "json", def: [1, 5], doc: "[animation set, index] — set = origin character oldest→newest; see gamedata ANIMS / ANIM_CATALOG" },
      { key: "PREVIEW", type: "json", def: [0, 0.5], doc: "[start, end] seconds of the animation you keep — time WAIT/HITBOX to the impact frame inside it" },
      N("SPEED", "Playback speed multiplier (1.25 rapid, 0.75 heavy)", 1),
      B("LOOPED", "Loop until the next ANIM node (stances/barrages only)", false),
      N("FADE IN", "Blend-in seconds from the previous anim (0.08–0.15 for chains)", 0),
      N("FADE OUT", "Blend-out seconds into the next anim (0.08–0.15 for chains)", 0),
      N("LAST HIT", "-1/0 = the user; >0 = activate on a target hit within that many seconds (game num, default -1)", undefined),
      S("TARGET", "Game export field (wiki page predates it) — real exports ship \"-1\"; semantics unverified, kept for parity", "-1"),
    ],
  },
  {
    name: "SFX",
    category: "Feedback",
    doc: "Plays a Roblox audio asset at this point in the timeline. Verify IDs against a live sound database — dead IDs are silent. VOLUME defaults to 0.5 — most sounds need 2–3; END 500 = to the end of the file; CANCEL stops other sounds with the same ID; GLOBAL drops 3D falloff. FADE OUT is measured against the whole file, so a sound cut by END never fades.",
    fields: [
      { key: "ID", type: "number", def: 4571259077, doc: "Roblox audio asset id" },
      N("SPEED", "Pitch multiplier", 1),
      N("VOLUME", "0–1", 1),
      N("START", "Trim start (s)", 0),
      N("END", "Trim end (s) — game default 500 (= play to end of file; exports also ship -1 for the same thing)", 500),
      N("FADE IN", "Seconds to fade in from silence", 0),
      N("FADE OUT", "Seconds to fade out to silence (wiki: currently broken in-game)", 0),
      B("CANCEL", "Cancel previous SFX", false),
      B("GLOBAL", "Play for every player anywhere", false),
      B("CLIENT SIDED", "Play only for the target client", false),
      N("LAST HIT", "-1/0 = the user; >0 = play on a target hit within that many seconds (game num, default -1)", undefined),
      S("PROJECTILE TAG", "Ride the projectile carrying this tag", ""),
    ],
  },
  {
    name: "VELO",
    category: "Movement",
    doc: "Applies force over TIME to the user or LAST HIT target. Axes: x left (-x = right), y up, z forward; a VELO SETS velocity (horizontal always, vertical unless y is exactly 0) and a newer VELO replaces one in progress — tiny FORCE like \"0.001, 0.001, 0.001\" pins in place. Knockback ≈ TIME 0.2; base dash ≈ '0, 0, 50' for 0.1s.",
    fields: [
      V("FORCE", "x, y, z studs/sec force", "0, 0, 20"),
      N("TIME", "Seconds the force applies", 0.2),
      N("FADE", "Force fade-out", 0),
      N("RAGDOLL", "Seconds the ragdoll lasts (0 = off; -1 cancels; game num)", undefined),
      B("TRUE RAGDOLL", "Ragdoll ignores ragdoll cancel and does not pause mid-air", false),
      B("RELATIVE FROM BRANCH", "Force direction relative to the branch origin", undefined),
      B("LAST HIT", "Apply to the ones hit within the last N seconds (-1/0 = the user)", false),
      B("TRACK", "Track the target", false),
    ],
  },
  {
    name: "VISUAL",
    category: "Feedback",
    doc: "Spawns a native JJS VFX at a limb's center (limb frame = effect frame). SIZE/ALT SIZE are multipliers, not vectors (Alt Size 2 on Size 25 ends at 50; to end at 2 from 25 use 0.08). OPACITY: 0 = fully visible → 1 = transparent; ALT OPACITY fades over TIME — use it to fade a hit-flash out. Sync: place right after WAIT next to HITBOX + impact SFX so flash, damage and sound land on one frame.",
    fields: [
      { key: "EFFECT", type: "enum", options: VISUAL_EFFECTS, def: "Glow", doc: "Native effect name — exact spelling/capitalization; the full 47-name game list" },
      N("AMOUNT", "Particle/emitter count multiplier (or mesh id for Mesh)", 1),
      S("COLOR", "'r, g, b' 0–255 — primary color", "255, 255, 255"),
      S("ALT COLOR", "'r, g, b' — color it fades into", "255, 0, 0"),
      N("OPACITY", "0 = fully visible → 1 = transparent", 0),
      N("ALT OPACITY", "Opacity it fades to over TIME (1 = fully gone)", 0),
      N("SIZE", "Size multiplier (NOT a Vector3)", 1),
      N("ALT SIZE", "Multiplier it grows/shrinks to over TIME (final = SIZE × ALT SIZE)", 1),
      V("POSITION", "Offset in the limb's frame — hand tip ≈ '0, -1, 0.15', in front of body ≈ '0, 0, 2'", "0, 0, 0"),
      N("TIME", "Effect lifetime seconds", 1),
      N("LAST HIT", "-1/0 = the user; >0 = spawn on enemies hit within that many seconds (glow hit-confirm)", 0),
      S("BODY PART", "Roblox part name the effect attaches to — 'HumanoidRootPart' = whole body (game exports never write a LIMB key)", "HumanoidRootPart"),
      S("VISUAL TAG", "Label matched by CANCEL visuals", ""),
      S("PROJECTILE TAG", "Follow the projectile with this tag instead", ""),
      V("ALT POSITION", "Offset it eases into over TIME", undefined),
      V("ROTATION", "Effect rotation, degrees x, y, z", undefined),
      V("ALT ROTATION", "Rotation it eases into over TIME", undefined),
      V("SIZE 2", "Uniform size vec3 (game default -1, -1, -1 = off)", undefined),
      V("ALT SIZE 2", "Uniform size it eases into", undefined),
      B("RUN ON SERVER", "Emit server-side (replicated)", undefined),
      B("CLIENT SIDED", "Emit only for the target client", undefined),
      B("CANCEL ON INTERRUPT", "Cancel the effect when the skill is interrupted", undefined),
      B("RELATIVE FROM BRANCH", "Body part picked from the branch origin", undefined),
      B("CAN COLLIDE", "Enable collision on the effect's parts", undefined),
      { key: "EASING STYLE", type: "enum", options: [...EASING_STYLES], def: undefined, doc: "Ease style for ALT fades (game list)" },
      { key: "EASING DIRECTION", type: "enum", options: [...EASING_DIRECTIONS], def: undefined, doc: "Ease direction (game list)" },
      N("TEXTURE", "Decal/mesh texture asset id (Mesh / Overlay / Billboard only)", undefined),
    ],
  },
  {
    name: "STATE",
    category: "State",
    doc: "Toggles a gameplay state on the user (i-frame armor, speed, stun, no-dash…) for TIME. CHECK + BRANCH: if that state is active, jump to BRANCH (custom-block pattern). A state carrying a STATE TAG is removed by a STATE Cancel node with the same tag. States can't be interrupted once set — set short TIMEs and top them up along the line.",
    fields: [
      { key: "STATE", type: "enum", options: ["Cancel", "Stun", "IFrame", "NoM1", "NoSprint", "NoJump", "NoDash", "NoBlock", "NoParkour", "NoMass", "NoDeath", "DisableChase", "Block", "DirectionLock", "SpeedMultiplier", "JumpMultiplier", "DamageMultiplier", "HealthMultiplier", "KnockbackMultiplier", "Scale", "CameraMaxZoomDistance", "Wakeup", "Projection", "Bleed", "LastHit", "InSkill", "Ragdoll", "Character"], def: "IFrame", doc: "State to toggle — Character uses a name in VALUE (e.g. \"Vessel\"); InSkill/Ragdoll/Character are condition checks" },
      N("VALUE", "State value (e.g. speed multiplier)", 1),
      N("TIME", "Seconds the state lasts", 0.5),
      B("CANCEL ON END", "Cancel the state when the skill ends (builder tooltip; guides read it as TIME-based — trust the tooltip, verify in-game)", true),
      B("DISABLE BURST", "Disable burst movement", false),
      // Seen in real exports (routing on state application/end — verify in-game)
      S("BRANCH", "Branch routed when CHECK fires", ""),
      B("CHECK", "Enable the BRANCH routing", undefined),
      S("STATE TAG", "Label for cancel/lookup", ""),
      N("LAST HIT", "-1/0 = the user; >0 = apply relative to a target hit within N s", undefined),
    ],
  },
  {
    name: "BRANCH",
    category: "Logic",
    doc: "Gated jump: if the named branch exists and its Req holds, control goes there and does not return; otherwise the line continues to the next node — so a line of BRANCHes picks the first variant whose condition holds. Labels are case-sensitive; a missing branch is a no-op, which makes BRANCH \">Label\" a comment. RANDOM takes 'A,B,C' with no spaces.",
    fields: [
      S("BRANCH", "Target branch/skill label", ""),
      S("RANDOM", "Comma list, no spaces: A,B,C", ""),
      B("LAST HIT", "Run this branch on the one hit within the last N s (your line continues)", false),
    ],
  },
  {
    name: "HITCNCL",
    category: "Logic",
    doc: "Hit-cancel: checks within TIME whether a target was last hit. FLIP green = pass on hit (halt+endlag on miss); red = inverted. BRANCH redirects instead of endlag.",
    fields: [
      N("TIME", "Check window — match the WAIT above it", 0.25),
      B("FLIP", "true = green (pass on hit)", true),
      N("ENDLAG", "Endlag if the condition fails", 0.2),
      S("BRANCH", "Redirect target instead of endlag", ""),
    ],
  },
  {
    name: "LOOP",
    category: "Logic",
    doc: "Replays the previous LOOP BACK nodes, LOOP AMOUNT times (the first pass counts: HITBOX · WAIT 0.05 · LOOP BACK 2 × 9 hits ten times). Put a short WAIT at the top of the loop. HOLD keeps it while the key is held — HOLD loops are unreliable, keep a short WAIT inside.",
    fields: [
      N("LOOP BACK", "How many nodes to rewind", 3),
      N("LOOP AMOUNT", "Iterations", 2),
      B("HOLD", "Hold-charged move behavior", false),
    ],
  },
  {
    name: "PROJECTILE",
    category: "Combat",
    doc: "Fires a traveling projectile (slash, beam, orb) tagged so other blocks can reference it. SPEED 0 = a fixed anchor point for tagged effects. ROTATION x positive pitches UP (opposite of VISUAL). BRANCH COLLIDED is the only ground/wall detector and replaces your line — carry the rest of the move in it. FILTER INTERVAL = i-frames between its hits (0 = every tick).",
    fields: [
      S("PROJECTILE TAG", "Tag name for cross-block refs", "p1"),
      N("SPEED", "Travel speed", 60),
      N("TIME", "Lifetime seconds", 1.5),
      N("DAMAGE", "Damage on contact", 8),
      S("SIZE", "'x, y, z'", "3, 3, 3"),
      { key: "ATTACK TYPE", type: "enum", options: [...ATTACK_TYPES], def: "Bullet", doc: "Damage category (projectiles usually Bullet). Counterability (wiki): Melee counterable by everything, Bullet by some, Explosion/Swarm/Domain uncounterable" },
      N("STUN", "Stun applied on contact (exports)", undefined),
      B("CONTINUE", "Pierce through targets and persist for TIME (off = dissipate on hit)", undefined),
      N("AIM LAST HIT", "Aim at a target hit within the last N seconds (0 = off)", undefined),
      S("BRANCH", "Branch fired on the user when a target is hit", ""),
      S("BRANCH TARGET", "Branch forced onto the hit target", ""),
      S("BRANCH COLLIDED", "Branch fired when the projectile hits an obstacle", ""),
      N("FILTER INTERVAL", "Seconds before the same target can be hit again", 1),
      B("CANCEL PROJECTILE", "Despawn prior tagged projectile", false),
      V("POSITION", "Spawn offset from user", "0, 0, 3"),
      B("ID CHECK", "Tag only works for this projectile's owner", undefined),
      S("SPAWN AT PROJECTILE TAG", "Spawn relative to the tagged projectile", undefined),
      V("ROTATION", "Projectile rotation degrees", undefined),
      B("STUN ANIM", "Play generic stun animation on hit", undefined),
      B("IGNORE WAKEUP", "Ignore wakeup stun immunity (game default true)", undefined),
      N("DEBREE", "Nonzero = destruction effect on hit", undefined),
      B("BLOCKABLE", "Projectile can be blocked", undefined),
      B("360 BLOCK", "Blocked from any direction", undefined),
      B("CANCEL ENEMY", "Cancel the hit target's action (game default true)", undefined),
      B("CLEAR KNOCKBACK", "Clear the hit target's velocity", undefined),
      B("CAN KILL", "Lethal damage allowed (game default true)", undefined),
      B("HIT RAGDOLL", "Projectile can hit ragdolled targets", undefined),
      B("HIT USER", "Projectile can hit its own user", undefined),
      B("SINGLE TARGET", "Wiki lists this; no game export we have seen ships it — semantics unverified (name implies one target)", undefined),
      N("REFLECT COUNT", "Times the projectile can bounce", undefined),
      B("CACHE", "Store projectile in cache on spawn (game default true)", undefined),
    ],
  },
  {
    name: "COUNTER",
    category: "Combat",
    doc: "Opens a parry window that cancels enemy hits of ATTACK TYPE2, then can trigger a riposte BRANCH.",
    fields: [
      { key: "ATTACK TYPE2", type: "string", def: "Melee", doc: "Which incoming hits are negated — one of the 5 types, comma-list allowed (\"Melee,Domain\")" },
      B("CONTINUE", "Keep the timeline running after the window", undefined),
      S("BRANCH TARGET", "Force hit targets into this branch", ""),
      N("TIME", "Parry window seconds", 0.85),
      N("STUN", "Stun applied to the attacker on parry", 1.3),
      B("CANCEL ENEMY", "Cancel the enemy's attack", true),
      S("BRANCH", "Riposte branch to fire", ""),
      N("REFLECT", "Reflect damage fraction", 0),
      B("REMOVE ON HIT", "End the counter window as soon as an attacker is countered", undefined),
    ],
  },
  {
    name: "SETCD",
    category: "Utility",
    doc: "Overrides a key slot's cooldown mid-move (combo-reset tech).",
    fields: [N("KEY", "Skill key slot", 1), N("COOLDOWN", "Seconds", 0)],
  },
  {
    name: "SETMELEE",
    category: "Utility",
    doc: "Advances or repositions the M1 chain.",
    fields: [
      N("COMBO", "M1 index to jump to (-1 = last M1 used, 0 = NoM1 for OFFSET seconds)", 1),
      N("OFFSET", "Seconds until the M1 chain resets", 0),
      N("LAST HIT", "If > 0, activate only on a target hit within the last X seconds (wiki default -1 = always)", -1),
    ],
  },
  {
    name: "TAG",
    category: "Logic",
    doc: "Shared variable system (8 boxes): mutate the tag (Add/Remove/Set) or CHECK it — a passing check fires BRANCH and replaces the rest of the line (the variant pattern). LAST HIT: -1/0 = self, >0 = last person you hit within N s. Known bug: a plain SET sometimes doesn't take — the sure way is clear-then-set (SET with TIME 0, then SET the value). TIME default 1 s; 1e38 = forever; an expired tag matches no check.",
    fields: [
      S("TAG", "Tag name — must match across nodes", "Flames"),
      N("VALUE", "Numeric value (add amount / set amount / check target)", 1),
      N("TIME", "Seconds the tag persists", 30),
      {
        key: "CHECK",
        type: "string",
        def: "",
        doc: 'Check mode: "" = off, "true" = ==VALUE, or a comparison like ">=5", "<1"',
      },
      { key: "ADD/REMOVE", type: "enum", options: ["Add", "Remove"], def: "Add", doc: "Mutation direction" },
      B("SET", "Force the value instead of adding", false),
      S("BRANCH", "Branch to fire when a CHECK passes", ""),
      N("LAST HIT", "-1 = you, 1 = last person you hit", 1),
    ],
  },
  {
    name: "TELEPORT",
    category: "Movement",
    doc: "Teleports the user (or LAST HIT target — appear behind the victim) to POSITION.",
    fields: [
      V("POSITION", "Destination studs", "0, 0, 10"),
      V("ROTATION", "Degrees x, y, z", "0, 0, 0"),
      B("LAST HIT", "Teleport relative to the one hit within the last N s (-1/0 = yourself)", false),
      S("PROJECTILE TAG", "Spawn relative to tagged projectile", ""),
      B("RELATIVE FROM BRANCH", "Position relative to the branch origin", undefined),
      B("IGNORE WALLS", "Teleport ignores obstacles (game default true)", undefined),
    ],
  },
  {
    name: "GRAB",
    category: "Combat",
    doc: "Grabs a body part of the (last-hit) target and holds/positions it. The held can't be hurt for TIME; TIME 0.01 = reposition only; POSITION \"0, 0, 4\" + ROTATION \"0, 180, 0\" holds them in front, facing you.",
    fields: [
      S("BODY PART", "e.g. RightHand", "RightHand"),
      S("BODY PART2", "Second part", ""),
      V("POSITION", "Hold offset", "0, 2, 2"),
      V("ROTATION", "Degrees", "0, 0, 0"),
      N("TIME", "Hold seconds", 0.5),
      B("LAST HIT", "Grab whoever was hit within the last N s (-1/0 = the user; their hit needs STUN != 0)", false),
    ],
  },
  {
    name: "LOOK",
    category: "Feedback",
    doc: "Camera/face control toward a point or the last-hit target.",
    fields: [
      N("TIME", "Seconds the look lasts", 0.3),
      N("SMOOTHNESS", "Higher = snappier camera (wiki default 40)", 40),
      B("HORIZONTAL ONLY", "Yaw only", false),
      N("LAST HIT", "-1 = the cursor/user; >0 = face the enemy hit within X s (game default -1)", -1),
      S("PROJECTILE TAG", "Look at the projectile carrying this tag", ""),
      B("CAMERA DIRECTION", "Force look where the camera faces rather than the cursor", false),
      B("GROUNDED", "Affects root verticality based on body", undefined),
      B("RELATIVE FROM BRANCH", "Move relative to the branch that activated this node", undefined),
    ],
  },
  {
    name: "SKILL",
    category: "Embed",
    doc: "Embeds a base-game skill inside this timeline. SPEED 0 skips the skill (effects may still show); SPEED 10000+ fires every variant at once; HOLD FOR triggers hold variants — wiki play-tested: Earthquake 0.75–0.9 (ideally 0.85), Piercing Blood 1.4+ (needs Convergence Orb), Garuda Rebound 0.55+, Ultra Cannon 1.2+, Max Elephant as long as needed (older notes said Piercing Blood 2 / Earthquake 0.45 — verify in-game); START begins partway into the move (variant-hop: ~2s on Dismantle = instant WCS). MOVE \"Cancel\" does the same as CANCEL LAST.",
    fields: [
      S("MOVE", "Base-game move name", ""),
      N("SPEED", "Playback speed (0 = pause)", 1),
      B("CANCEL LAST", "Cancel previous skill/special nodes", false),
      B("ENABLE VARIANTS", "Allow aerial/hold variants", true),
      N("HOLD FOR", "Hold seconds before release", 0),
      N("START", "Seconds into the embedded skill the timeline starts at", 0),
    ],
  },
  {
    name: "SPECIAL",
    category: "Embed",
    doc: "Embeds a base-game special inside this timeline without replacing the character's special.",
    fields: [
      S("SPEC", "Special name", ""),
      N("SPEED", "Playback speed", 1),
      B("CANCEL LAST", "Cancel previous embeds", false),
      B("ENABLE VARIANTS", "Allow variants", true),
    ],
  },
  {
    name: "AIR",
    category: "State",
    doc: "Gate: with FLIP false the move only continues while airborne (air-variant moves).",
    fields: [B("FLIP", "false = air only", false)],
  },
  {
    name: "JUMP",
    category: "State",
    doc: "Gate: only continues while the character is jumping (Req-family gate like AIR; FLIP inverts). The game SkillDefault has no impulse FORCE — upward motion belongs in VELO.",
    fields: [B("FLIP", "Invert the jump condition", false)],
  },
  {
    name: "HP",
    category: "Utility",
    doc: "Changes the user's HP by AMOUNT.",
    fields: [N("AMOUNT", "HP delta (negative = damage)", 0), B("FLIP", "Invert gate", false)],
  },
  {
    name: "PARTICLE",
    category: "Feedback",
    doc: "Roblox ParticleEmitter on a limb — the community-preferred VFX layer (pair with 1–2 native VISUALs). Duration 0 = single burst via EMIT COUNT; Duration > 0 = steady stream at RATE. COLOR is a colorsequence: space-separated 'r,g,b' triples.",
    fields: [
      N("EMIT COUNT", "Particles per burst (Duration must be 0)", undefined),
      N("DURATION", "Seconds the emitter stays enabled (0 = burst)", undefined),
      N("RATE", "Particles per second (only when Duration > 0)", undefined),
      S("COLOR", "Colorsequence 'r,g,b r,g,b …'", "255, 255, 255"),
      N("TEXTURE", "Roblox texture/flipbook asset id", undefined),
      V("POSITION", "Offset in the limb's frame", undefined),
      S("BODY PART", "Roblox part name to attach to — 'HumanoidRootPart' = whole body (exports use BODY PART, not LIMB)", "HumanoidRootPart"),
      N("LAST HIT", "-1/0 = the user; >0 = emit on enemies hit within that many seconds", undefined),
      S("PROJECTILE TAG", "Ride the projectile carrying this tag", ""),
      N("BRIGHTNESS", "Particle brightness", undefined),
      N("LIGHT EMISSION", "How much it glows, 0–1", undefined),
      S("LIFETIME", "min, max seconds each particle lives", "0.5, 1"),
      S("SPEED", "min, max studs/second", "0, 0"),
      B("LOCK TO PART", "Particles move with the limb", undefined),
      B("RUN ON SERVER", "Server-side emit (laggy — auras/weapons only)", undefined),
      V("PART SIZE", "Particle size vec3 (0, 0, 0 = use attachment size)", undefined),
      S("SIZE", "Size numbersequence 'min, max' (game '1, 0')", undefined),
      S("TRANSPARENCY", "Transparency numbersequence 'start, end'", undefined),
      S("SQUASH", "Squash numbersequence 'min, max'", undefined),
      S("ROTATION", "Starting rotation range 'min, max'", undefined),
      S("ROT SPEED", "Rotation speed range 'min, max'", undefined),
      V("ACCELERATION", "Acceleration studs/s²", undefined),
      N("DRAG", "Particle slowdown over time", undefined),
      N("LIGHT INFLUENCE", "How much lighting affects the particle", undefined),
      N("ZOFFSET", "Depth offset from the camera", undefined),
      V("SPREAD ANGLE", "Direction spread degrees x, y, z", undefined),
      S("ORIENTATION TYPE", "FacingCamera / VelocityPerpendicular / …", undefined),
      S("EMISSION DIRECTION", "Top / Bottom / Left / Right / Front / Back", undefined),
      S("FLIPBOOK SIZE", "Flipbook grid 'cols, rows'", undefined),
      S("FLIPBOOK MODE", "OneShot / Loop / Random", undefined),
      S("FLIPBOOK FRAMERATE", "'min, max' frames/sec", undefined),
      S("SHAPE", "Box / Sphere / Disc / …", undefined),
      S("SHAPE INOUT", "Inward / Outward", undefined),
      N("SHAPE PARTIAL", "Partial shape fraction", undefined),
      B("CLIENT SIDED", "Emit only for the target client", undefined),
      S("CANCEL TAG", "Emitters sharing this tag are cancelled by CANCEL", undefined),
      B("CANCEL", "Cancel all emitters with the same CANCEL TAG", undefined),
      B("CANCEL ON INTERRUPT", "Cancel when the skill is interrupted", undefined),
    ],
  },
  {
    name: "HPGIB",
    category: "Utility",
    doc: "HP change that can gib (explode) the target when lethal — HP with a kill flag. AMOUNT is the HP delta.",
    fields: [
      N("AMOUNT", "HP delta (negative = damage)", 0),
      B("CAN KILL", "Allow the damage to be lethal", undefined),
    ],
  },
  {
    name: "ULTGIB",
    category: "Utility",
    doc: "Ultimate-gauge change (real exports use AMOUNT, e.g. -15 to spend, -1000 to lock empty).",
    fields: [
      N("AMOUNT", "Ultimate gauge delta (negative = spend)", 0),
    ],
  },
  {
    name: "DOMAIN",
    category: "State",
    doc: "Domain-related gate/trigger node.",
    fields: [B("FLIP", "Invert condition", false)],
  },
  {
    name: "AIM",
    category: "State",
    doc: "Gate: only continues while the character has an aiming target (game Req label 'Has a target').",
    fields: [B("FLIP", "Invert the gate", false)],
  },
  {
    name: "HOLD",
    category: "State",
    doc: "Gate: only while the activation key is held (game Req label 'Holding the key') — hold-charged moves.",
    fields: [B("FLIP", "Invert the gate", false)],
  },
  {
    name: "ULT",
    category: "State",
    doc: "Gate: only while awakened (game Req label 'Awakened') — awakening-only skills; also seen in skill Req arrays.",
    fields: [B("FLIP", "Invert the gate", false)],
  },
  {
    name: "CONNECT",
    category: "Logic",
    doc: "Sends an activation signal to Build Mode Connect Blocks with the same Signal ID (range-limited). Build-Mode-placed wiring — not seen in character exports.",
    fields: [
      S("SIGNAL", "Signal ID matched by Connect Blocks", ""),
      N("TIME", "How long the signal stays active (s)", 1),
      N("RANGE", "Max studs to the Connect Block", 50),
    ],
  },
  {
    name: "EVGIB",
    category: "Utility",
    doc: "Evasion-gib charge (real M1 framework uses AMOUNT 10 in its wake-up/evasion minigame).",
    fields: [N("AMOUNT", "Evasion charges", 10)],
  },
  {
    name: "DUR",
    category: "Utility",
    doc: "Durability node — real exports emit it bare ({K_NAME:'DUR'}), e.g. the bar framework's stop path; with DURABILITY it consumes that many durability units (game num, default 1).",
    fields: [N("DURABILITY", "Durability units consumed (game default 1)", undefined)],
  },
  {
    name: "BAR",
    category: "Utility",
    doc: "Meter/HP-bar delta (community survey: AMOUNT, same family as HP/HPGIB/EVGIB/DUR).",
    fields: [N("AMOUNT", "Bar delta", 0), B("FLIP", "Invert the bar-amount gate", false)],
  },
  {
    name: "HITBOXGATE",
    category: "Logic",
    doc: "Alias kept for planning only — in game the health/domain gates live inside HITBOX fields (Has Health / Is In Domain).",
    fields: [],
  },
];

export const BLOCK_MAP: Record<string, BlockDef> = Object.fromEntries(BLOCKS.map((b) => [b.name, b]));

export const BLOCK_NAMES: string[] = BLOCKS.map((b) => b.name);

/** Parse a "r, g, b" (0–255) string to a CSS hex/rgb() for swatches. */
export function colorCss(v: unknown): string {
  if (typeof v !== "string") return "";
  const parts = v.split(",").map((s) => parseInt(s.trim(), 10));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n) || n < 0 || n > 255)) return "";
  return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
}

function num0(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : 0;
}

export function blockSummary(name: string, fields: Record<string, unknown>): string {
  switch (name) {
    case "WAIT":
      return `${fields.TIME ?? "?"}s`;
    case "HITBOX":
      return `dmg ${fields.DAMAGE ?? 0} · stun ${fields.STUN ?? 0} · ${fields.SIZE ?? ""}`;
    case "SFX":
      return `id ${fields.ID ?? "?"}`;
    case "VELO":
      return `${fields.FORCE ?? ""} · ${fields.TIME ?? ""}s`;
    case "ANIM": {
      const use = (fields.ANIM_USE as number[] | undefined)?.join(", ") ?? "?";
      const pv = fields.PREVIEW as number[] | undefined;
      const win = Array.isArray(pv) && pv.length >= 2 ? ` ${pv[0]}–${pv[1]}s` : "";
      const speed = num0(fields.SPEED) !== 1 ? ` ×${fields.SPEED}` : "";
      return `anim [${use}]${win}${speed}`;
    }
    case "VISUAL": {
      const effect = String(fields.EFFECT ?? "");
      const time = fields.TIME !== undefined ? ` · ${fields.TIME}s` : "";
      const css = colorCss(fields.COLOR);
      const hit = num0(fields["LAST HIT"]) ? ` · last-hit ${fields["LAST HIT"]}` : "";
      return `${effect}${time}${hit}${css ? ` ${css}` : ""}`;
    }
    case "STATE":
      return `${fields.STATE ?? ""} ${fields.VALUE ?? ""} · ${fields.TIME ?? ""}s`;
    case "BRANCH":
      return `→ ${fields.BRANCH || fields.RANDOM || "?"}`;
    case "HITCNCL":
      return `${fields.TIME ?? "?"}s ${fields.FLIP ? "on-hit" : "on-miss"}`;
    case "LOOP":
      return `back ${fields["LOOP BACK"] ?? "?"} × ${fields["LOOP AMOUNT"] ?? "?"}`;
    default: {
      const rest = Object.entries(fields)
        .filter(([k]) => k !== "K_NAME")
        .map(([k, v]) => `${k}=${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
        .join(" ");
      return rest.slice(0, 60);
    }
  }
}

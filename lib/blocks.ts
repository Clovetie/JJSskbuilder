// Block (node) catalog for the JJS Skill Builder timeline.
// Field keys are the EXACT JSON keys the game writes. Counts and semantics
// come from the community block survey — see docs/research/03-block-reference.md.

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
    doc: "Damaging area. SIZE/POSITION are 'x, y, z' studs relative to the HumanoidRootPart (red box preview). Stun must cover the gap to your next hitbox.",
    fields: [
      S("SIZE", "Hitbox dimensions in studs", "5, 5, 5"),
      V("POSITION", "Center relative to HumanoidRootPart", "0, 0, 3"),
      N("DAMAGE", "Damage dealt", 5),
      N("STUN", "Stun seconds applied to the victim", 0.45),
      { key: "ATTACK TYPE", type: "enum", options: ["Melee", "Explosion", "Domain", "Projectile"], def: "Melee", doc: "Damage category" },
      S("BRANCH", "Branch to trigger on hit (hit-confirm)", ""),
      B("LAST HIT", "Geometry resolves relative to last opponent hit", false),
      N("PREVIEW", "Unused visual hint (kept for parity)", 0),
    ],
  },
  {
    name: "ANIM",
    category: "Feedback",
    doc: "Plays a character animation. ANIM_USE = [set, index]; PREVIEW = [start, end] timestamps of the animation — line waits/hitboxes up to these.",
    fields: [
      { key: "ANIM_USE", type: "json", def: [1, 5], doc: "[animation set, index] — see gamedata ANIM table" },
      { key: "PREVIEW", type: "json", def: [0, 0.5], doc: "[start, end] animation seconds" },
      N("SPEED", "Playback speed multiplier", 1),
      B("LOOPED", "Loop the animation", false),
      N("FADE IN", "Fade-in seconds", 0),
      S("TARGET", "-1 = the user", "-1"),
    ],
  },
  {
    name: "SFX",
    category: "Feedback",
    doc: "Plays a Roblox audio asset at this point in the timeline. Verify IDs against a live sound database — dead IDs are silent.",
    fields: [
      { key: "ID", type: "number", def: 4571259077, doc: "Roblox audio asset id" },
      N("SPEED", "Pitch multiplier", 1),
      N("VOLUME", "0–1", 1),
      N("START", "Trim start (s)", 0),
      N("END", "Trim end (s)", 0),
      B("CANCEL", "Cancel previous SFX", false),
    ],
  },
  {
    name: "VELO",
    category: "Movement",
    doc: "Applies force over TIME to the user or LAST HIT target. Knockback ≈ TIME 0.2; base dash ≈ '0, 0, 50' for 0.1s.",
    fields: [
      V("FORCE", "x, y, z studs/sec force", "0, 0, 20"),
      N("TIME", "Seconds the force applies", 0.2),
      N("FADE", "Force fade-out", 0),
      B("RAGDOLL", "Ragdoll the target", false),
      B("LAST HIT", "Apply to last opponent hit", false),
      B("TRACK", "Track the target", false),
    ],
  },
  {
    name: "VISUAL",
    category: "Feedback",
    doc: "Spawns a native JJS VFX. Size fields are multipliers, not vectors. Use LAST HIT for hit-confirmation flashes.",
    fields: [
      { key: "EFFECT", type: "enum", options: ["Black Flash", "Slash", "Glow", "Explosion", "Spark", "Smoke", "Aura", "Ring"], def: "Glow", doc: "Native effect name (47 in game — subset listed)" },
      N("AMOUNT", "Particle/emitter count multiplier", 1),
      S("COLOR", "'r, g, b' 0–255", "255, 255, 255"),
      S("ALT COLOR", "'r, g, b' 0–255", "255, 0, 0"),
      N("TIME", "Effect lifetime seconds", 1),
      N("LAST HIT", "0 = off; else resolve relative to last hit", 0),
      S("TARGET", "-1 = the user", "-1"),
    ],
  },
  {
    name: "STATE",
    category: "State",
    doc: "Toggles a gameplay state on the user (i-frame armor, speed, stun, no-dash…). 'Cancel on end' should almost always be true.",
    fields: [
      { key: "STATE", type: "enum", options: ["IFrame", "SpeedMultiplier", "Stun", "NoDash", "NoBlock", "NoM1"], def: "IFrame", doc: "State to toggle" },
      N("VALUE", "State value (e.g. speed multiplier)", 1),
      N("TIME", "Seconds the state lasts", 0.5),
      B("CANCEL ON END", "Revert state when TIME elapses", true),
      B("DISABLE BURST", "Disable burst movement", false),
    ],
  },
  {
    name: "BRANCH",
    category: "Logic",
    doc: "Triggers a named branch (sub-timeline) or a skill. Labels must match character-for-character or the timeline stalls. RANDOM takes 'A,B,C' with no spaces.",
    fields: [
      S("BRANCH", "Target branch/skill label", ""),
      S("RANDOM", "Comma list, no spaces: A,B,C", ""),
      B("LAST HIT", "Resolve relative to last hit", false),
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
    doc: "Replays the previous LOOP BACK nodes, LOOP AMOUNT times. Put a short WAIT at the top of the loop. HOLD keeps it while the key is held.",
    fields: [
      N("LOOP BACK", "How many nodes to rewind", 3),
      N("LOOP AMOUNT", "Iterations", 2),
      B("HOLD", "Hold-charged move behavior", false),
    ],
  },
  {
    name: "PROJECTILE",
    category: "Combat",
    doc: "Fires a traveling projectile (slash, beam, orb) tagged so other blocks can reference it.",
    fields: [
      S("PROJECTILE TAG", "Tag name for cross-block refs", "p1"),
      N("SPEED", "Travel speed", 60),
      N("TIME", "Lifetime seconds", 1.5),
      N("DAMAGE", "Damage on contact", 8),
      S("SIZE", "'x, y, z'", "3, 3, 3"),
      { key: "ATTACK TYPE", type: "enum", options: ["Melee", "Explosion", "Domain", "Projectile"], def: "Projectile", doc: "Damage category" },
      B("CANCEL PROJECTILE", "Despawn prior tagged projectile", false),
      V("POSITION", "Spawn offset from user", "0, 0, 3"),
    ],
  },
  {
    name: "COUNTER",
    category: "Combat",
    doc: "Opens a parry window that cancels enemy hits of ATTACK TYPE2, then can trigger a riposte BRANCH.",
    fields: [
      { key: "ATTACK TYPE2", type: "enum", options: ["Melee", "Explosion", "Domain", "Projectile"], def: "Melee", doc: "Which incoming hits are negated" },
      N("TIME", "Parry window seconds", 0.85),
      N("STUN", "Stun applied to the attacker on parry", 1.3),
      B("CANCEL ENEMY", "Cancel the enemy's attack", true),
      S("BRANCH", "Riposte branch to fire", ""),
      N("REFLECT", "Reflect damage fraction", 0),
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
    fields: [N("COMBO", "Melee index to jump to", 1), N("OFFSET", "Chain offset", 0), B("LAST HIT", "Relative to last hit", false)],
  },
  {
    name: "TAG",
    category: "Logic",
    doc: "Shared variable system (8 boxes): mutate the tag (Add/Remove/Set) or CHECK it — a passing check fires BRANCH and replaces the rest of the line (the variant pattern). LAST HIT: -1 = self, 1 = last person you hit.",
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
      B("LAST HIT", "Teleport relative to last hit", false),
      S("PROJECTILE TAG", "Spawn relative to tagged projectile", ""),
    ],
  },
  {
    name: "GRAB",
    category: "Combat",
    doc: "Grabs a body part of the (last-hit) target and holds/positions it.",
    fields: [
      S("BODY PART", "e.g. RightHand", "RightHand"),
      S("BODY PART2", "Second part", ""),
      V("POSITION", "Hold offset", "0, 2, 2"),
      V("ROTATION", "Degrees", "0, 0, 0"),
      N("TIME", "Hold seconds", 0.5),
      B("LAST HIT", "Grab the last opponent hit", false),
    ],
  },
  {
    name: "LOOK",
    category: "Feedback",
    doc: "Camera/face control toward a point or the last-hit target.",
    fields: [
      N("TIME", "Seconds", 0.3),
      N("SMOOTHNESS", "0–1", 0.5),
      B("HORIZONTAL ONLY", "Yaw only", false),
      B("LAST HIT", "Look at last hit", false),
      S("TARGET", "-1 = user", "-1"),
    ],
  },
  {
    name: "SKILL",
    category: "Embed",
    doc: "Embeds a base-game skill inside this timeline. SPEED 0 pauses it; HOLD FOR triggers hold variants (Piercing Blood 2, Earthquake 0.45).",
    fields: [
      S("MOVE", "Base-game move name", ""),
      N("SPEED", "Playback speed (0 = pause)", 1),
      B("CANCEL LAST", "Cancel previous skill/special nodes", false),
      B("ENABLE VARIANTS", "Allow aerial/hold variants", true),
      N("HOLD FOR", "Hold seconds before release", 0),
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
    category: "Movement",
    doc: "Impulses the user upward.",
    fields: [N("FORCE", "Upward force", 50)],
  },
  {
    name: "HP",
    category: "Utility",
    doc: "Changes the user's HP by AMOUNT.",
    fields: [N("AMOUNT", "HP delta (negative = damage)", 0), B("FLIP", "Invert gate", false)],
  },
  {
    name: "DOMAIN",
    category: "State",
    doc: "Domain-related gate/trigger node.",
    fields: [B("FLIP", "Invert condition", false)],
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
    case "ANIM":
      return `anim [${(fields.ANIM_USE as number[] | undefined)?.join(", ") ?? "?"}]`;
    case "VISUAL":
      return `${fields.EFFECT ?? ""}`;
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

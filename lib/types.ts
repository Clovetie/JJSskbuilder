// Canonical, agent-facing skill model for JJS Skill Studio.
// The game's own interchange format (KLUv/...) is converted to/from this model
// in lib/klvu.ts. Keep this schema stable — it is documented in AGENTS.md.

export type SlotType = "SKILL" | "SPECIAL" | "AWAKENING" | "MELEE" | "CHASE";

/** One node on a skill timeline. K_NAME is the game's exact node identifier. */
export interface Block {
  K_NAME: string;
  [key: string]: unknown;
}

/** The body of a skill, as carried in the entry's DATA string. */
export interface SkillBody {
  Line: Block[];
  Req: unknown[];
  /** Game exports carry Prop as an OBJECT ({REP, DMG, USE, INV, …});
   *  studio-authored bodies historically used an array. Preserve both. */
  Prop: unknown[] | Record<string, unknown>;
  /** Named sub-timelines targeted by BRANCH nodes. The game's key is
   *  `Branch` (singular) and each value is `{ Line, Req }` — verified
   *  against game/template exports. We accept the legacy `Branches` key
   *  and bare-array values when reading; we always WRITE the game shape. */
  Branch?: Record<string, SkillBranch>;
  /** Legacy key from earlier studio exports — still read on decode. */
  Branches?: Record<string, SkillBranch>;
  [key: string]: unknown;
}

/** A branch as stored in a skill body: game shape `{Line, Req}` or the
 *  studio's legacy bare `Block[]`. Use branchLine()/branchReq() to read. */
export type SkillBranch = Block[] | { Line: Block[]; Req?: unknown[]; Prop?: unknown[] };

/** The nodes of a branch, whichever shape it is stored in. */
export function branchLine(b: SkillBranch | undefined): Block[] {
  if (!b) return [];
  return Array.isArray(b) ? b : Array.isArray(b.Line) ? b.Line : [];
}

/** The start-condition list of a branch (empty for legacy bare arrays). */
export function branchReq(b: SkillBranch | undefined): unknown[] {
  if (!b || Array.isArray(b)) return [];
  return Array.isArray(b.Req) ? b.Req : [];
}

/** One entry of the decoded outer JSON array (a KLUv code's top level). */
export interface SkillEntry {
  NAME: string;
  K_NAME: SlotType;
  KEY?: number;
  COOLDOWN?: number;
  ADD?: boolean;
  DURATION?: number;
  DELAY?: number;
  /** Stringified SkillBody — two levels of JSON escaping. */
  DATA: string;
  [key: string]: unknown;
}

/** Decoded KLUv document: an array of skill entries. */
export type KluvDoc = SkillEntry[];

/** Parsed, ready-to-edit skill (the studio's working shape). */
export interface ParsedSkill {
  name: string;
  slot: SlotType;
  key?: number;
  cooldown?: number;
  add?: boolean;
  duration?: number;
  delay?: number;
  line: Block[];
  req: unknown[];
  /** Entry's Prop — an object in real game exports ({REP, DMG, …}), an
   *  array in studio-authored bodies. Round-tripped verbatim. */
  prop: unknown[] | Record<string, unknown>;
  branches?: Record<string, SkillBranch>;
  /** Untouched entry fields (icon, tooltip, …) preserved for export. */
  extra?: Record<string, unknown>;
}

export type IssueSeverity = "error" | "warning" | "info";

export interface Issue {
  severity: IssueSeverity;
  /** Stable rule id, e.g. "E_DUPLICATE_KEY" — safe for agents to switch on. */
  code: string;
  message: string;
  /** Skill the issue belongs to, when applicable. */
  skill?: string;
  /** Index of the offending node within the skill's Line. */
  node?: number;
  hint?: string;
}

export interface ValidationReport {
  ok: boolean;
  issues: Issue[];
  stats: SkillStats;
}

export interface SkillStats {
  skills: number;
  nodes: number;
  errors: number;
  warnings: number;
  infos: number;
  durationSec: number;
  totalDamage: number;
  dps: number;
}

/** A deterministic simulation event produced by lib/simulate.ts. */
export interface SimEvent {
  /** Trigger time in seconds from cast. */
  t: number;
  /** End time for spanning events (WAIT, STATE, HITBOX window…). */
  end?: number;
  kind: string;
  /** Index of the source node in Line (-1 for skill-level events). */
  node: number;
  label: string;
  damage?: number;
  /** Hitbox geometry, studs, relative to the user. */
  pos?: [number, number, number];
  size?: [number, number, number];
  force?: [number, number, number];
  effect?: string;
  /** "r, g, b" source string for VISUAL events (render as a swatch). */
  color?: string;
  /** VISUAL spawned on the enemy hit within 1s (LAST HIT 1) vs the user. */
  lastHit?: boolean;
  /** VISUAL OPACITY start + ALT OPACITY fade target (screen-fx overlays). */
  opacity?: number;
  altOpacity?: number;
  /** VISUAL SIZE multiplier (letterbox bar scale in the overlays). */
  sizeMul?: number;
  sfx?: number;
  branch?: string;
}

export interface SimResult {
  events: SimEvent[];
  durationSec: number;
  totalDamage: number;
  hits: number;
  dps: number;
  /** Tag store AFTER the cast (name → value). */
  tags: Record<string, number>;
  /** Non-fatal simulator notes (unresolved branches, capped loops…). */
  notes: string[];
}

export interface SimOptions {
  /** Starting tag store — e.g. { "Flames": 5 } to preview empowered paths. */
  tags?: Record<string, number>;
  /** Assume every hitbox contact lands: HITBOX branch-on-hit and HITCNCL
   *  pass-on-hit paths are taken (inlined, replace the rest of the line).
   *  Default false = the whiff/miss path — line continues past the hitbox. */
  assumeHit?: boolean;
}

/** A full character: metadata + the skill document agents assemble. */
export interface Character {
  /** File slug, e.g. "ashborn-flame-sorcerer" (characters/<slug>.json). */
  slug?: string;
  name: string;
  base: string;
  author?: string;
  description?: string;
  /** Human-readable note about the signature mechanic. */
  mechanic?: string;
  skills: ParsedSkill[];
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  skills: ParsedSkill[];
}

/** Thrown by decode/encode helpers; surfaced as issues by the API layer. */
export class KluvError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "KluvError";
  }
}

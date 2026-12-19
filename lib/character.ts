// Character = metadata + a skill document. This is the unit agents create:
// validate every skill, simulate each one (optionally from a seeded tag
// store), and export a game-ready KLUv/... code.

import { encodeFromSkills } from "./klvu";
import { simulateSkill } from "./simulate";
import { validateSkills } from "./validate";
import { branchLine, type Character, type Issue, type SimOptions, type SimResult, type ValidationReport } from "./types";

export interface CharacterSimulation {
  name: string;
  slot: string;
  sim: SimResult;
}

export interface CharacterBuild {
  ok: boolean;
  /** Character-level issues (C_*) + every skill issue. */
  issues: Issue[];
  report: ValidationReport;
  simulations: CharacterSimulation[];
  stats: {
    skills: number;
    nodes: number;
    errors: number;
    warnings: number;
    totalDamage: number;
    /** Sum of per-skill durations (each cast simulated independently). */
    castSeconds: number;
    tags: Record<string, number>;
  };
  /** Paste-ready import code (only when ok). */
  code?: string;
}

const err = (code: string, message: string, extra: Partial<Issue> = {}): Issue => ({ severity: "error", code, message, ...extra });
const warn = (code: string, message: string, extra: Partial<Issue> = {}): Issue => ({ severity: "warning", code, message, ...extra });

/** Validate + simulate + (when clean) encode a whole character. */
export function buildCharacter(character: Character, opts: SimOptions = {}): CharacterBuild {
  const charIssues: Issue[] = [];

  if (!character || typeof character !== "object") {
    charIssues.push(err("E_NO_CHARACTER", "Body must include a character object"));
    return emptyBuild(charIssues);
  }
  if (!character.name?.trim()) charIssues.push(err("C_NO_NAME", "Character needs a name"));
  if (!character.base?.trim()) charIssues.push(warn("C_NO_BASE", "Character has no base character selected"));
  if (!Array.isArray(character.skills) || !character.skills.length) {
    charIssues.push(err("C_EMPTY", "Character has no skills — add at least one timeline"));
    return emptyBuild(charIssues);
  }

  const report = validateSkills(character.skills);
  const issues = [...charIssues, ...report.issues];

  const hasHitbox = character.skills.some(
    (s) =>
      s.line.some((n) => n.K_NAME === "HITBOX") ||
      Object.values(s.branches ?? {}).some((b) => branchLine(b).some((n) => n.K_NAME === "HITBOX"))
  );
  if (!hasHitbox) issues.push(warn("C_NO_COMBAT", "No HITBOX anywhere — the character cannot deal damage"));

  const slots = new Set(character.skills.map((s) => s.slot));
  if (!slots.has("MELEE") && !slots.has("SKILL")) {
    issues.push(warn("C_NO_ATTACKS", "Neither MELEE nor SKILL slots defined — only special/awakening moves exist"));
  }

  // The game's M1 chain reads exactly 4 MELEE entries, top-down.
  const meleeCount = character.skills.filter((s) => s.slot === "MELEE").length;
  if (meleeCount !== 4) {
    issues.push(
      warn(
        "W_MELEE_COUNT",
        meleeCount === 0
          ? "No MELEE entries — the base character's M1 chain stays unchanged"
          : `Got ${meleeCount} MELEE entries — the game's M1 chain reads exactly 4, top-down (you are missing M1 #${meleeCount + 1})`,
        { hint: "Add light hits for slots 1–3 and a ragdoll finisher for slot 4" }
      )
    );
  }

  const simulations: CharacterSimulation[] = character.skills.map((skill) => ({
    name: skill.name || `[${skill.slot}]`,
    slot: skill.slot,
    sim: simulateSkill(skill, opts),
  }));

  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;

  let code: string | undefined;
  if (errors === 0) {
    try {
      code = encodeFromSkills(character.skills);
    } catch (e) {
      issues.push(err("E_ENCODE", e instanceof Error ? e.message : "Failed to encode KLUv code"));
    }
  }

  const tags: Record<string, number> = {};
  for (const s of simulations) for (const [k, v] of Object.entries(s.sim.tags)) tags[k] = v;

  return {
    ok: errors === 0 && Boolean(code),
    issues,
    report: { ...report, issues },
    simulations,
    stats: {
      skills: character.skills.length,
      nodes: report.stats.nodes,
      errors,
      warnings,
      totalDamage: simulations.reduce((a, s) => a + s.sim.totalDamage, 0),
      castSeconds: +simulations.reduce((a, s) => a + s.sim.durationSec, 0).toFixed(3),
      tags,
    },
    code,
  };
}

function emptyBuild(issues: Issue[], _unused?: Issue[]): CharacterBuild {
  return {
    ok: false,
    issues,
    report: { ok: false, issues, stats: { skills: 0, nodes: 0, errors: issues.length, warnings: 0, infos: 0, durationSec: 0, totalDamage: 0, dps: 0 } },
    simulations: [],
    stats: { skills: 0, nodes: 0, errors: issues.length, warnings: 0, totalDamage: 0, castSeconds: 0, tags: {} },
  };
}

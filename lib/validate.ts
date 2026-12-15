// Semantic validator for JJS skills — the "test" half of build → test → export.
// Rule ids are stable (E_*/W_*/I_*) so agents can switch on them.

import { BLOCK_MAP } from "./blocks";
import type { Block, Issue, ParsedSkill, ValidationReport } from "./types";

function num(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : fallback;
}

function vec(v: unknown): [number, number, number] | null {
  if (Array.isArray(v) && v.length >= 3) return [num(v[0]), num(v[1]), num(v[2])];
  if (typeof v === "string") {
    const parts = v.split(",").map((s) => parseFloat(s.trim()));
    if (parts.length === 3 && parts.every((p) => Number.isFinite(p))) return [parts[0], parts[1], parts[2]];
  }
  return null;
}

/** Collect every label a BRANCH node may legally target.
 *  Definitions only: skill names and branch labels defined in `branches`
 *  maps — usages on BRANCH/HITCNCL/COUNTER nodes are NOT definitions. */
function collectTargets(skills: ParsedSkill[]): Set<string> {
  const targets = new Set<string>();
  for (const s of skills) {
    if (s.name) targets.add(s.name);
    if (s.branches) for (const b of Object.keys(s.branches)) targets.add(b);
  }
  return targets;
}

/** Simulated timeline positions (seconds) of hitboxes, for stun-coverage checks. */
function hitboxTimes(line: Block[]): { idx: number; t: number }[] {
  const out: { idx: number; t: number }[] = [];
  let t = 0;
  line.forEach((node, idx) => {
    if (node.K_NAME === "WAIT") t += num(node.TIME, 0.25);
    else t += 0.01;
    if (node.K_NAME === "HITBOX") out.push({ idx, t });
  });
  return out;
}

export function validateSkills(skills: ParsedSkill[]): ValidationReport {
  const issues: Issue[] = [];
  const err = (code: string, message: string, extra: Partial<Issue> = {}) =>
    issues.push({ severity: "error", code, message, ...extra });
  const warn = (code: string, message: string, extra: Partial<Issue> = {}) =>
    issues.push({ severity: "warning", code, message, ...extra });
  const info = (code: string, message: string, extra: Partial<Issue> = {}) =>
    issues.push({ severity: "info", code, message, ...extra });

  if (!skills.length) {
    err("E_EMPTY_DOC", "Document has no skills");
  }

  const targets = collectTargets(skills);
  const seenKeys = new Map<number, string>();
  let nodes = 0;
  let totalDamage = 0;
  let duration = 0;

  for (const skill of skills) {
    const sName = skill.name || `[${skill.slot}]`;
    nodes += skill.line.length;

    if (skill.slot === "SKILL") {
      if (!skill.name.trim()) warn("W_NO_NAME", "Skill has an empty NAME", { skill: sName });
      if (skill.key === undefined || skill.key === null) {
        err("E_MISSING_KEY", "SKILL entry has no KEY slot", { skill: sName });
      } else {
        const prev = seenKeys.get(skill.key);
        if (prev) {
          err("E_DUPLICATE_KEY", `Key slot ${skill.key} is used by both "${prev}" and "${sName}"`, { skill: sName });
        } else seenKeys.set(skill.key, sName);
      }
      if (skill.cooldown === undefined) {
        warn("W_NO_COOLDOWN", "Skill has no COOLDOWN (imports usually define one)", { skill: sName });
      } else if (skill.cooldown < 0) {
        err("E_NEG_COOLDOWN", `Negative cooldown (${skill.cooldown})`, { skill: sName });
      } else if (skill.cooldown === 0) {
        warn("W_ZERO_COOLDOWN", "Cooldown is 0 — the move can be spammed", { skill: sName });
      }
    }

    if (!skill.line.length) {
      err("E_EMPTY_LINE", "Skill has an empty timeline (Line)", { skill: sName });
      continue;
    }

    let t = 0;
    let hasSfx = false;
    let lastHitT = -1;
    let lastHitStun = 0;
    let lastHitIdx = -1;

    skill.line.forEach((node, idx) => {
      const k = node.K_NAME;
      if (typeof k !== "string" || !k) {
        err("E_NO_KNAME", `Node ${idx} is missing K_NAME`, { skill: sName, node: idx });
        return;
      }

      if (!BLOCK_MAP[k] && k !== "HITBOXGATE") {
        warn("W_UNKNOWN_BLOCK", `Unknown node "${k}" — kept as-is (future game nodes pass through)`, {
          skill: sName,
          node: idx,
        });
      }

      switch (k) {
        case "WAIT": {
          const time = num(node.TIME, NaN);
          if (!Number.isFinite(time)) {
            err("E_WAIT_NAN", "WAIT has no numeric TIME", { skill: sName, node: idx });
          } else if (time < 0.05) {
            err("E_WAIT_SHORT", `WAIT TIME ${time}s is below the ~0.05s floor — the timeline may skip it`, {
              skill: sName,
              node: idx,
              hint: "Use 0.05 or more",
            });
          }
          t += Number.isFinite(time) ? time : 0.25;
          break;
        }
        case "HITBOX": {
          const dmg = num(node.DAMAGE, 0);
          const stun = num(node.STUN, 0);
          const size = vec(node.SIZE);
          if (dmg <= 0) {
            warn("W_HITBOX_NO_DMG", "HITBOX has no damage (stun-only utility hitbox?)", { skill: sName, node: idx });
          }
          if (size && size.every((x) => x === 0)) {
            warn("W_HITBOX_ZERO_SIZE", "HITBOX SIZE is 0,0,0 — nothing can be hit", { skill: sName, node: idx });
          }
          if (stun <= 0 && dmg > 0) {
            warn("W_HITBOX_NO_STUN", "Damaging HITBOX with 0 stun — combos will drop", { skill: sName, node: idx });
          }
          // stun coverage: stun must bridge to the next hitbox
          if (lastHitT >= 0 && lastHitStun > 0) {
            const gap = t - lastHitT;
            if (lastHitStun + 1e-6 < gap) {
              warn(
                "W_STUN_GAP",
                `Stun ${lastHitStun}s from node ${lastHitIdx} does not cover the ${gap.toFixed(2)}s gap to this hitbox`,
                { skill: sName, node: lastHitIdx, hint: `Raise STUN to ≥ ${gap.toFixed(2)}` }
              );
            }
          }
          totalDamage += dmg;
          lastHitT = t;
          lastHitStun = stun;
          lastHitIdx = idx;
          t += 0.01;
          break;
        }
        case "SFX": {
          hasSfx = true;
          if (!Number.isFinite(num(node.ID, NaN)) || num(node.ID, 0) <= 0) {
            err("E_SFX_NO_ID", "SFX has no valid ID", { skill: sName, node: idx });
          }
          t += 0.01;
          break;
        }
        case "ANIM": {
          const use = node.ANIM_USE;
          if (!Array.isArray(use) || use.length < 2) {
            err("E_ANIM_NO_USE", "ANIM requires ANIM_USE as [set, index]", { skill: sName, node: idx });
          }
          t += 0.01;
          break;
        }
        case "BRANCH": {
          const br = String(node.BRANCH ?? "").trim();
          const random = String(node.RANDOM ?? "").trim();
          if (!br && !random) {
            err("E_BRANCH_EMPTY", "BRANCH node has neither BRANCH nor RANDOM target", { skill: sName, node: idx });
          } else {
            const wanted = br ? [br] : random.split(",").map((x) => x.trim()).filter(Boolean);
            for (const w of wanted) {
              if (!targets.has(w)) {
                err("E_BRANCH_MISSING", `Branch target "${w}" does not match any skill or branch label`, {
                  skill: sName,
                  node: idx,
                  hint: "Labels must match character-for-character",
                });
              }
            }
            if (random && random.includes(" ")) {
              warn("W_BRANCH_SPACES", 'RANDOM list contains spaces — use "A,B,C" with no spaces', {
                skill: sName,
                node: idx,
              });
            }
          }
          t += 0.01;
          break;
        }
        case "HITCNCL": {
          const br = String(node.BRANCH ?? "").trim();
          if (br && !targets.has(br)) {
            err("E_BRANCH_MISSING", `HITCNCL branch "${br}" does not exist`, { skill: sName, node: idx });
          }
          t += 0.01;
          break;
        }
        case "COUNTER": {
          const br = String(node.BRANCH ?? "").trim();
          if (br && !targets.has(br)) {
            err("E_BRANCH_MISSING", `COUNTER riposte branch "${br}" does not exist`, { skill: sName, node: idx });
          }
          t += 0.01;
          break;
        }
        case "VELO": {
          const f = vec(node.FORCE);
          if (f && f.every((x) => x === 0)) {
            warn("W_VELO_ZERO", "VELO FORCE is 0,0,0 — nothing moves", { skill: sName, node: idx });
          }
          t += 0.01;
          break;
        }
        case "LOOP": {
          const back = num(node["LOOP BACK"], 0);
          const amount = num(node["LOOP AMOUNT"], 0);
          if (back <= 0 || amount <= 0) {
            warn("W_LOOP_NOOP", "LOOP with no iterations (LOOP BACK / LOOP AMOUNT ≤ 0)", { skill: sName, node: idx });
          }
          if (back > idx + 1) {
            warn("W_LOOP_OVERREACH", `LOOP BACK ${back} reaches before the start of the timeline`, {
              skill: sName,
              node: idx,
            });
          }
          t += 0.01;
          break;
        }
        default:
          t += 0.01;
      }
    });

    duration += t;
    if (!hasSfx) {
      info("I_NO_SFX", "Timeline has no SFX — moves feel flat without audio feedback", { skill: sName });
    }
    if (lastHitT >= 0 && lastHitStun > 0) {
      const gap = t - lastHitT;
      if (lastHitStun + 1e-6 < gap) {
        warn("W_STUN_GAP", `Final stun ${lastHitStun}s does not cover the ${gap.toFixed(2)}s tail of the move`, {
          skill: sName,
          node: lastHitIdx,
        });
      }
    }
  }

  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;
  const infos = issues.filter((i) => i.severity === "info").length;

  return {
    ok: errors === 0,
    issues,
    stats: {
      skills: skills.length,
      nodes,
      errors,
      warnings,
      infos,
      durationSec: +duration.toFixed(3),
      totalDamage,
      dps: duration > 0 ? +(totalDamage / duration).toFixed(2) : 0,
    },
  };
}

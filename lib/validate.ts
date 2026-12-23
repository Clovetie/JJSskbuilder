// Semantic validator for JJS skills — the "test" half of build → test → export.
// Rule ids are stable (E_*/W_*/I_*) so agents can switch on them.
// Validates the default line AND every named branch of a skill.

import { BLOCK_MAP } from "./blocks";
import { ANIMS, ATTACK_TYPES, VISUAL_EFFECTS } from "./gamedata";
import { parseTagCheck } from "./tags";
import { branchLine, type Block, type Issue, type ParsedSkill, type ValidationReport } from "./types";

/** True when v is a valid "r, g, b" triple with each channel 0–255. */
function isRgb(v: unknown): boolean {
  if (typeof v !== "string") return false;
  const parts = v.split(",");
  if (parts.length !== 3) return false;
  return parts.every((p) => {
    const n = Number(p.trim());
    return Number.isInteger(n) && n >= 0 && n <= 255;
  });
}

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

/** Definitions a BRANCH/HITCNCL/COUNTER/TAG-check node may legally target:
 *  skill names and branch labels defined in `branches` maps (not usages).
 *  Exported so the studio can offer them as pickers. */
export function collectTargets(skills: ParsedSkill[]): Set<string> {
  const targets = new Set<string>();
  for (const s of skills) {
    if (s.name) targets.add(s.name);
    if (s.branches) for (const b of Object.keys(s.branches)) targets.add(b);
  }
  return targets;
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
  const seenKeys = new Map<number, { names: string[]; hides: Array<"AWK" | "AWK2" | null> }>();
  /** Which hide flag a prop object carries (AWK = hide in awakening, AWK2 = hide in base). */
  const propHide = (prop: unknown): "AWK" | "AWK2" | null => {
    if (!prop || typeof prop !== "object" || Array.isArray(prop)) return null;
    const p = prop as Record<string, unknown>;
    if (p.AWK === true) return "AWK";
    if (p.AWK2 === true) return "AWK2";
    return null;
  };
  let nodes = 0;
  let totalDamage = 0;
  let duration = 0;

  const checkBranchUsage = (raw: unknown, sName: string, idx: number, via: string) => {
    const br = String(raw ?? "").trim();
    if (br && !targets.has(br)) {
      err("E_BRANCH_MISSING", `${via} branch "${br}" does not match any skill or branch label`, {
        skill: sName,
        node: idx,
        hint: "Labels must match character-for-character",
      });
    }
  };

  /** Validate one timeline (main line or a named branch). Returns [hasSfx, duration]. */
  const validateLine = (line: Block[], sName: string, branchLabel: string | null): [boolean, number] => {
    let t = 0;
    let hasSfx = false;
    let lastHitT = -1;
    let lastHitStun = 0;
    let lastHitIdx = -1;
    /** Latest moment any ANIM in this line is still playing (cut check). */
    let animEnd = 0;
    const where = branchLabel ? `branch "${branchLabel}" · ` : "";

    line.forEach((node, idx) => {
      const k = node.K_NAME;
      if (typeof k !== "string" || !k) {
        err("E_NO_KNAME", `${where}node ${idx} is missing K_NAME`, { skill: sName, node: idx });
        return;
      }

      if (!BLOCK_MAP[k] && k !== "HITBOXGATE") {
        warn("W_UNKNOWN_BLOCK", `${where}unknown node "${k}" — kept as-is (future game nodes pass through)`, {
          skill: sName,
          node: idx,
        });
      }

      // Field-level parity (docs 14/15): BLOCK_MAP mirrors the game's
      // SkillDefault field table, so anything else is a field the game
      // ignores (e.g. legacy ANIM TARGET, community "RUN IN SERVER").
      const fieldSource = BLOCK_MAP[k] ?? (k === "HITBOXGATE" ? BLOCK_MAP.HITBOX : undefined);
      if (fieldSource) {
        for (const fk of Object.keys(node)) {
          if (fk === "K_NAME") continue;
          if (!fieldSource.fields.some((f) => f.key === fk)) {
            warn("W_UNKNOWN_FIELD", `${where}node "${k}" field "${fk}" is not in the builder's field set — kept as-is (the game ignores unknown fields)`, {
              skill: sName,
              node: idx,
              hint: "game SkillDefault fields per block — see docs/research/14-game-schema-parity.md",
            });
          }
        }
      }

      // Attack types: the game only knows Melee/Bullet/Explosion/Swarm/Domain.
      const validTypes: string[] = [...ATTACK_TYPES];
      const at = node["ATTACK TYPE"];
      if (typeof at === "string" && at && !validTypes.includes(at)) {
        warn("W_BAD_ATTACK_TYPE", `${where}${k} ATTACK TYPE "${at}" is not one of ${validTypes.join("/")} — counters will not match it`, {
          skill: sName,
          node: idx,
          hint: 'Projectiles use "Bullet"',
        });
      }
      const at2 = node["ATTACK TYPE2"];
      if (typeof at2 === "string" && at2) {
        for (const part of at2.split(",").map((s) => s.trim()).filter(Boolean)) {
          if (!validTypes.includes(part)) {
            warn("W_BAD_ATTACK_TYPE", `${where}${k} ATTACK TYPE2 "${part}" is not one of ${validTypes.join("/")}`, {
              skill: sName,
              node: idx,
            });
          }
        }
      }

      switch (k) {
        case "WAIT": {
          const time = num(node.TIME, NaN);
          if (!Number.isFinite(time)) {
            err("E_WAIT_NAN", `${where}WAIT has no numeric TIME`, { skill: sName, node: idx });
          } else if (time < 0) {
            err("E_WAIT_SHORT", `${where}WAIT TIME ${time}s is negative`, {
              skill: sName,
              node: idx,
              hint: "Use 0 or more",
            });
          } else if (time > 0 && time < 0.05) {
            // Real game exports use sub-0.05 waits (e.g. 0.025) freely and
            // the simulator advances through them — advisory only.
            info("I_WAIT_TINY", `${where}WAIT TIME ${time}s is under a frame at 60fps — game handles it, preview may look instant`, {
              skill: sName,
              node: idx,
            });
          }
          t += Number.isFinite(time) ? time : 0.25;
          break;
        }
        case "HITBOX": {
          const dmg = num(node.DAMAGE, 0);
          const stun = num(node.STUN, 0);
          const size = vec(node.SIZE);
          // The real M1 framework ships a second, damageless "block probe"
          // HITBOX (DMG 0 / STUN -1) whose only job is to route the Blocked
          // branch — it is not a utility hitbox, so no damage warning.
          const isRoutingProbe = dmg <= 0 && typeof node.BRANCH === "string" && node.BRANCH.trim() !== "";
          // branch-on-hit must resolve somewhere in this character — HITBOX
          // jumps were the one BRANCH surface never checked (skill probes
          // pointed at labels their own entries never defined)
          const hitBranch = typeof node.BRANCH === "string" ? node.BRANCH.trim() : "";
          if (hitBranch && !targets.has(hitBranch)) {
            err("E_BRANCH_MISSING", `${where}HITBOX branch-on-hit "${hitBranch}" does not match any skill or branch label`, {
              skill: sName, node: idx,
              hint: "Define the label in this skill's branches map — the jump resolves only against labels that exist in this character",
            });
          }
          if (dmg <= 0 && !isRoutingProbe) {
            warn("W_HITBOX_NO_DMG", `${where}HITBOX has no damage (stun-only utility hitbox?)`, { skill: sName, node: idx });
          }
          if (size && size.every((x) => x === 0)) {
            warn("W_HITBOX_ZERO_SIZE", `${where}HITBOX SIZE is 0,0,0 — nothing can be hit`, { skill: sName, node: idx });
          }
          if (stun <= 0 && dmg > 0) {
            warn("W_HITBOX_NO_STUN", `${where}damaging HITBOX with 0 stun — combos will drop`, { skill: sName, node: idx });
          }
          if (lastHitT >= 0 && lastHitStun > 0) {
            const gap = t - lastHitT;
            if (lastHitStun + 1e-6 < gap) {
              warn(
                "W_STUN_GAP",
                `${where}stun ${lastHitStun}s from node ${lastHitIdx} does not cover the ${gap.toFixed(2)}s gap to this hitbox`,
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
            err("E_SFX_NO_ID", `${where}SFX has no valid ID`, { skill: sName, node: idx });
          }
          t += 0.01;
          break;
        }
        case "ANIM": {
          const use = node.ANIM_USE;
          if (typeof use === "string" && use.trim()) {
            // Name form ("Killbind") — the game resolves it from its own
            // AnimList; we can't verify names here (handbook §5, docs 15).
          } else if (!Array.isArray(use) || use.length < 2) {
            err("E_ANIM_NO_USE", `${where}ANIM requires ANIM_USE as [set, index] or an animation name`, { skill: sName, node: idx });
          } else if (use.length >= 2 && (num(use[0], -1) < 1 || num(use[1], -1) < 0)) {
            warn("W_ANIM_BAD_USE", `${where}ANIM_USE [set, index] should be set ≥ 1, index ≥ 0`, { skill: sName, node: idx });
          } else if (use.length >= 2) {
            // Membership is advisory: ANIMS is our curated reference, the game
            // ships 515 ids (docs11/12 saw community pairs we don't list yet).
            const setNo = num(use[0], -1);
            const rowNo = num(use[1], -1);
            if (!ANIMS.some((a) => a.use[0] === setNo && a.use[1] === rowNo)) {
              warn("W_ANIM_USE_UNK", `${where}ANIM_USE [${setNo}, ${rowNo}] is not in the ANIMS reference catalog`, {
                skill: sName,
                node: idx,
                hint: "May still play in-game — verify against the game's full animation list (jjsskillbuilder.com/animation-ids)",
              });
            }
          }
          const pv = node.PREVIEW;
          if (!Array.isArray(pv) || pv.length < 2) {
            warn("W_ANIM_NO_PREVIEW", `${where}ANIM has no PREVIEW [start, end] — time your WAIT/HITBOX to the impact frame`, {
              skill: sName,
              node: idx,
              hint: "PREVIEW is the trim window of the animation you keep",
            });
          } else if (num(pv[1], 0) < num(pv[0], 0) || (num(pv[1], 0) === num(pv[0], 0) && !node.LOOPED)) {
            warn("W_ANIM_BAD_PREVIEW", `${where}ANIM PREVIEW [${pv[0]}, ${pv[1]}] ends before it starts`, {
              skill: sName,
              node: idx,
            });
          }
          // SPEED 0 is what real game exports ship for LOOPED preview anims
          // (the game plays them). Negative SPEED is also valid: the game
          // plays the animation reversed (blocks.ts doc; confirmed against a
          // real game export that ships SPEED -1) — no warning.
          if (Array.isArray(pv) && pv.length >= 2 && num(pv[1], 0) > num(pv[0], 0)) {
            // Only the animation still playing when the move ends can be
            // cut: a later ANIM node re-triggers and supersedes the earlier
            // playback, so its finish replaces (not extends) the deadline.
            animEnd = t + (num(pv[1], 0) - num(pv[0], 0));
          }
          t += 0.01;
          break;
        }
        case "VISUAL": {
          const effect = String(node.EFFECT ?? "").trim();
          // Real game exports ship two VISUAL shapes: an EFFECT (native
          // particle) and/or a body-part tween (BODY PART + transform fields,
          // no EFFECT). A tween-only VISUAL is valid — only a VISUAL with
          // neither an effect nor any tween content is broken.
          const TWEEN_KEYS = [
            "BODY PART", "POSITION", "ROTATION", "SIZE", "OPACITY", "COLOR",
            "TEXTURE", "ALT COLOR", "ALT OPACITY", "ALT SIZE",
            "ALT ROTATION", "ALT POSITION", "VISUAL TAG", "PROJECTILE TAG",
          ];
          const isTween = TWEEN_KEYS.some((key) => node[key] !== undefined && node[key] !== "");
          if (!effect && !isTween) {
            err("E_VISUAL_NO_EFFECT", `${where}VISUAL has no EFFECT and no tween fields — nothing will render`, {
              skill: sName,
              node: idx,
              hint: "Name a native effect (see GET /api/blocks → gamedata.visualEffects) or set BODY PART + transform fields",
            });
          } else if (effect && !VISUAL_EFFECTS.includes(effect)) {
            warn("W_VISUAL_UNKNOWN_EFFECT", `${where}VISUAL EFFECT "${effect}" is not in our verified list (48 effects, case-sensitive) — kept as-is; real game effects we have not cataloged will also flag here`, {
              skill: sName,
              node: idx,
              hint: "Misspelled effects spawn nothing — check exact capitalization",
            });
          }
          for (const key of ["COLOR", "ALT COLOR"] as const) {
            if (node[key] !== undefined && node[key] !== "" && !isRgb(node[key])) {
              err("E_VISUAL_BAD_COLOR", `${where}VISUAL ${key} "${String(node[key])}" must be "r, g, b" with channels 0–255`, {
                skill: sName,
                node: idx,
                hint: "e.g. \"220, 20, 40\"",
              });
            }
          }
          if (node.TIME !== undefined && num(node.TIME, 1) <= 0) {
            warn("W_VISUAL_NO_LIFETIME", `${where}VISUAL TIME ${node.TIME} — effect is invisible or instant`, { skill: sName, node: idx });
          }
          const size = num(node.SIZE, 1);
          if (size <= 0) {
            warn("W_VISUAL_ZERO_SIZE", `${where}VISUAL SIZE ${size} — nothing renders (SIZE is a multiplier, 1 = normal)`, {
              skill: sName,
              node: idx,
            });
          }
          // Billboard/Overlay render a decal texture: with no TEXTURE they
          // spawn nothing in-game (the community tutorial states it outright,
          // and it is why texture-less letterbox bars are invisible while a
          // Screen Color wash on the same frame still shows). Tinting COLOR
          // 0,0,0 makes any opaque texture render solid black.
          if ((effect === "Billboard" || effect === "Overlay") && !(num(node.TEXTURE, 0) > 0)) {
            warn(
              "W_VISUAL_NO_TEXTURE",
              `${where}VISUAL ${effect} has no TEXTURE — nothing renders in-game (pin a decal texture ID, tinted by COLOR; see LETTERBOX_TEXTURE)`,
              { skill: sName, node: idx, hint: "Billboard/Overlay need TEXTURE > 0" }
            );
          }
          t += 0.01;
          break;
        }
        case "BRANCH": {
          const br = String(node.BRANCH ?? "").trim();
          const random = String(node.RANDOM ?? "").trim();
          if (!br && !random) {
            err("E_BRANCH_EMPTY", `${where}BRANCH node has neither BRANCH nor RANDOM target`, { skill: sName, node: idx });
          } else {
            const wanted = br ? [br] : random.split(",").map((x) => x.trim()).filter(Boolean);
            for (const w of wanted) {
              if (!targets.has(w)) {
                err("E_BRANCH_MISSING", `${where}branch target "${w}" does not match any skill or branch label`, {
                  skill: sName,
                  node: idx,
                  hint: "Labels must match character-for-character",
                });
              }
            }
            if (random && random.includes(" ")) {
              warn("W_BRANCH_SPACES", `${where}RANDOM list contains spaces — use "A,B,C" with no spaces`, {
                skill: sName,
                node: idx,
              });
            }
          }
          t += 0.01;
          break;
        }
        case "HITCNCL": {
          checkBranchUsage(node.BRANCH, sName, idx, "HITCNCL");
          t += 0.01;
          break;
        }
        case "COUNTER": {
          checkBranchUsage(node.BRANCH, sName, idx, "COUNTER");
          t += 0.01;
          break;
        }
        case "TAG": {
          const name = String(node.TAG ?? "").trim();
          const check = parseTagCheck(node.CHECK, node.VALUE);
          if (!name) {
            err("E_TAG_NO_NAME", `${where}TAG node has no tag name`, { skill: sName, node: idx });
          }
          if (node.CHECK !== undefined && node.CHECK !== "" && node.CHECK !== false && check === null) {
            err(
              "E_TAG_BAD_CHECK",
              `${where}TAG CHECK "${String(node.CHECK)}" is not a valid expression (use "true" or e.g. ">=5")`,
              { skill: sName, node: idx }
            );
          }
          if (String(node.BRANCH ?? "").trim()) {
            checkBranchUsage(node.BRANCH, sName, idx, check ? "TAG CHECK" : "TAG");
          }
          if (!check) {
            const value = num(node.VALUE, 0);
            const set = Boolean(node.SET);
            if (value === 0 && !set) {
              warn("W_TAG_NOOP", `${where}TAG mutates by 0 — nothing changes (use SET to force a value)`, {
                skill: sName,
                node: idx,
              });
            }
          }
          t += 0.01;
          break;
        }
        case "VELO": {
          const f = vec(node.FORCE);
          if (f && f.every((x) => x === 0)) {
            warn("W_VELO_ZERO", `${where}VELO FORCE is 0,0,0 — nothing moves`, { skill: sName, node: idx });
          }
          t += 0.01;
          break;
        }
        case "LOOP": {
          const back = num(node["LOOP BACK"], 0);
          const amount = num(node["LOOP AMOUNT"], 0);
          if (back <= 0 || amount <= 0) {
            warn("W_LOOP_NOOP", `${where}LOOP with no iterations (LOOP BACK / LOOP AMOUNT ≤ 0)`, { skill: sName, node: idx });
          }
          if (back > idx + 1) {
            warn("W_LOOP_OVERREACH", `${where}LOOP BACK ${back} reaches before the start of the timeline`, {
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

    if (lastHitT >= 0 && lastHitStun > 0) {
      const gap = t - lastHitT;
      if (lastHitStun + 1e-6 < gap) {
        warn("W_STUN_GAP", `${where}final stun ${lastHitStun}s does not cover the ${gap.toFixed(2)}s tail of the move`, {
          skill: sName,
          node: lastHitIdx,
        });
      }
    }
    // The move ending mid-animation cancels the anim with no fadeout —
    // pad the end with a WAIT if you want the animation to finish.
    if (animEnd > t + 1e-6) {
      const suggested = Math.ceil((animEnd - t) * 20) / 20; // round up to 0.05s
      warn(
        "W_ANIM_CUT",
        `${where}move ends ${(animEnd - t).toFixed(2)}s before its animation finishes — the animation will be cancelled without fadeout`,
        {
          skill: sName,
          node: Math.max(0, line.length - 1),
          hint: `Add a trailing WAIT ≥ ${suggested}s — or, if this ANIM is the last node of the line/branch with LOOP off, the game plays it fully anyway (wiki Skill Builder "Current Issues"); the cut only bites when another node follows`,
        }
      );
    }
    return [hasSfx, t];
  };

  for (const skill of skills) {
    const sName = skill.name || `[${skill.slot}]`;
    nodes += skill.line.length;

    if (skill.slot === "SKILL") {
      if (!skill.name.trim()) warn("W_NO_NAME", "Skill has an empty NAME", { skill: sName });
      if (skill.key === undefined || skill.key === null) {
        err("E_MISSING_KEY", "SKILL entry has no KEY slot", { skill: sName });
      } else {
        const prev = seenKeys.get(skill.key);
        const hide = propHide(skill.prop);
        if (!prev) {
          seenKeys.set(skill.key, { names: [sName], hides: [hide] });
        } else {
          // Awakening moveset swaps ship two entries on one key: the base move
          // (AWK = hide in awakening) and its replacement (AWK2 = hide in base).
          // Exactly that complementary pair is legal; anything else stays advisory.
          const complementary =
            prev.names.length === 1 && prev.hides[0] !== null && hide !== null && prev.hides[0] !== hide;
          if (!complementary) {
            warn("E_DUPLICATE_KEY", `Key slot ${skill.key} is used by both "${prev.names[0]}" and "${sName}"`, { skill: sName });
          }
          prev.names.push(sName);
          prev.hides.push(hide);
        }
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

    const [hasSfx, mainDur] = validateLine(skill.line, sName, null);
    duration += mainDur;
    if (!hasSfx) {
      info("I_NO_SFX", "Timeline has no SFX — moves feel flat without audio feedback", { skill: sName });
    }

    for (const [bName, bRaw] of Object.entries(skill.branches ?? {})) {
      const bLine = branchLine(bRaw);
      if (!bLine.length) {
        err("E_EMPTY_BRANCH", `Branch "${bName}" is empty`, { skill: sName });
        continue;
      }
      nodes += bLine.length;
      validateLine(bLine, sName, bName);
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

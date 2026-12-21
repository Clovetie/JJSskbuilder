// Deterministic timeline simulator for one JJS skill.
// Models what the community documents: nodes fire top-down with a 0.01s
// buffer, WAITs stall, HITBOXes deal damage, VELO displaces, LOOP repeats.
// It is a MODEL of JJS, not the game — final truth is an in-game test.

import { branchLine, branchReq, type Block, type ParsedSkill, type SimEvent, type SimOptions, type SimResult } from "./types";
import { applyTagMutation, evalTagCheck, formatCheck, parseTagCheck } from "./tags";

const BUFFER = 0.01;
const MAX_EVENTS = 500;
const MAX_LOOP_ITER = 25;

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

function label(node: Block): string {
  switch (node.K_NAME) {
    case "WAIT":
      return `wait ${num(node.TIME, 0)}s`;
    case "HITBOX":
      return `hitbox ${num(node.DAMAGE, 0)} dmg · ${num(node.STUN, 0)}s stun`;
    case "SFX":
      return `sfx #${num(node.ID, 0)} ×${num(node.SPEED, 1)}`;
    case "ANIM":
      return `anim [${Array.isArray(node.ANIM_USE) ? node.ANIM_USE.join(",") : "?"}]`;
    case "VISUAL":
      return `vfx ${String(node.EFFECT ?? "")}`;
    case "VELO":
      return `velocity ${String(node.FORCE ?? "")} for ${num(node.TIME, 0)}s`;
    case "STATE":
      return `state ${String(node.STATE ?? "")}=${num(node.VALUE, 1)} for ${num(node.TIME, 0)}s`;
    case "BRANCH":
      return `branch → ${String(node.BRANCH || node.RANDOM || "?")}`;
    case "HITCNCL":
      return `hit-cancel ${num(node.TIME, 0)}s (${node.FLIP ? "pass on hit" : "pass on miss"})`;
    case "LOOK":
      return `camera look ${num(node.TIME, 0.3)}s · smooth ${num(node.SMOOTHNESS, 40)}`;
    case "GRAB":
      return `grab ${num(node.TIME, 0.5)}s`;
    case "LOOP":
      return `loop back ${num(node["LOOP BACK"], 0)} × ${num(node["LOOP AMOUNT"], 0)}`;
    default: {
      const rest = Object.entries(node)
        .filter(([k]) => k !== "K_NAME")
        .map(([k, v]) => `${k}=${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
        .join(" ");
      return rest ? `${node.K_NAME} ${rest}` : node.K_NAME;
    }
  }
}

function push(events: SimEvent[], ev: SimEvent, notes: string[]): boolean {
  if (events.length >= MAX_EVENTS) {
    if (notes.length < 8) notes.push(`Event cap ${MAX_EVENTS} reached — simulation truncated`);
    return false;
  }
  events.push(ev);
  return true;
}

/** Simulate one skill. Same input → same output (pure, capped).
 *  `opts.tags` seeds the tag store (e.g. { Flames: 5 } to preview unlocks). */
export function simulateSkill(skill: ParsedSkill, opts: SimOptions = {}): SimResult {
  const events: SimEvent[] = [];
  const notes: string[] = [];
  const tags: Record<string, number> = { ...(opts.tags ?? {}) };
  let t = 0;
  let totalDamage = 0;
  let hits = 0;

  const walk = (line: Block[], depth: number): void => {
    for (let i = 0; i < line.length; i++) {
      if (events.length >= MAX_EVENTS) return;
      const node = line[i];
      const k = node.K_NAME;
      const start = t;

      switch (k) {
        case "WAIT": {
          const time = Math.max(0, num(node.TIME, 0.25));
          t += time;
          push(events, { t: start, end: t, kind: "WAIT", node: i, label: label(node) }, notes);
          break;
        }
        case "HITBOX": {
          const dmg = num(node.DAMAGE, 0);
          const pos = vec(node.POSITION) ?? [0, 0, 3];
          const size = vec(node.SIZE) ?? [5, 5, 5];
          t += BUFFER;
          totalDamage += dmg;
          hits += dmg > 0 ? 1 : 0;
          push(
            events,
            { t: start, kind: "HITBOX", node: i, label: label(node), damage: dmg, pos, size },
            notes
          );
          // branch-on-hit: the routing surface the model used to skip silently.
          // Default = whiff path (line continues past the hitbox); assumeHit
          // takes the jump — a taken branch replaces the rest of the line.
          const hitTarget = typeof node.BRANCH === "string" ? node.BRANCH.trim() : "";
          if (hitTarget && !hitTarget.startsWith(">")) {
            const bdef = skill.branches?.[hitTarget];
            const req = branchReq(bdef);
            if (!bdef) {
              if (opts.assumeHit) notes.push(`Hit branch "${hitTarget}" not present in this skill`);
            } else if (req.length) {
              if (opts.assumeHit) {
                const conds = req.map((r) => String((r as Block)?.K_NAME ?? "?")).join(", ");
                notes.push(
                  `Hit branch "${hitTarget}" gated by ${conds} — preview can't evaluate player state; line continues`
                );
              }
            } else if (opts.assumeHit) {
              if (depth < 4) {
                notes.push(`Hit at ${start.toFixed(2)}s — branch "${hitTarget}" taken (assumed hit, inlined)`);
                walk(branchLine(bdef), depth + 1);
                return;
              }
              notes.push(`Hit branch "${hitTarget}" not expanded (depth cap)`);
            } else if (dmg > 0) {
              notes.push(
                `Hitbox ${dmg} dmg → branch "${hitTarget}" on hit (assumed miss — line continues; enable "assume hits land" to take it)`
              );
            }
          }
          break;
        }
        case "SFX":
          t += BUFFER;
          push(events, { t: start, kind: "SFX", node: i, label: label(node), sfx: num(node.ID, 0) }, notes);
          break;
        case "ANIM": {
          const preview = Array.isArray(node.PREVIEW) ? (node.PREVIEW as number[]) : [0, 0.5];
          const span = Math.max(0, num(preview[1], 0.5) - num(preview[0], 0));
          t += BUFFER;
          push(
            events,
            { t: start, end: start + Math.max(span, BUFFER), kind: "ANIM", node: i, label: label(node) },
            notes
          );
          break;
        }
        case "VISUAL": {
          const time = Math.max(0, num(node.TIME, 1));
          t += BUFFER;
          const color = typeof node.COLOR === "string" ? node.COLOR : undefined;
          push(
            events,
            {
              t: start,
              end: start + time,
              kind: "VISUAL",
              node: i,
              label: label(node),
              effect: String(node.EFFECT ?? ""),
              color,
              pos: vec(node.POSITION) ?? undefined,
              lastHit: node["LAST HIT"] === 1,
              opacity: typeof node.OPACITY === "number" ? node.OPACITY : undefined,
              altOpacity: typeof node["ALT OPACITY"] === "number" ? node["ALT OPACITY"] : undefined,
              sizeMul: typeof node.SIZE === "number" ? node.SIZE : undefined,
            },
            notes
          );
          break;
        }
        case "VELO": {
          const time = Math.max(0, num(node.TIME, 0.2));
          const force = vec(node.FORCE) ?? [0, 0, 0];
          t += BUFFER;
          push(
            events,
            { t: start, end: start + time, kind: "VELO", node: i, label: label(node), force },
            notes
          );
          break;
        }
        case "STATE": {
          const time = Math.max(0, num(node.TIME, 0.5));
          t += BUFFER;
          push(
            events,
            { t: start, end: start + time, kind: "STATE", node: i, label: label(node) },
            notes
          );
          break;
        }
        case "BRANCH": {
          t += BUFFER;
          const target = String(node.BRANCH || node.RANDOM || "?");
          push(
            events,
            { t: start, kind: "BRANCH", node: i, label: label(node), branch: target },
            notes
          );
          const bdef = skill.branches ? skill.branches[target] : undefined;
          const req = branchReq(bdef);
          if (bdef && req.length) {
            // Gated route (game entry Req — AIR/JUMP/HP…): the preview has no
            // player state to evaluate it against, so note it and fall through
            // to the next route — the neutral/ungated one is what a stationary
            // preview should play (the game picks routes by vertical movement).
            const conds = req.map((r) => String((r as Block)?.K_NAME ?? "?")).join(", ");
            notes.push(`Route "${target}" gated by ${conds} — preview can't evaluate player state; taking the next route`);
            break;
          }
          if (bdef && depth < 4) {
            notes.push(`Branch "${target}" taken at ${start.toFixed(2)}s (inlined)`);
            walk(branchLine(bdef), depth + 1);
            // A taken branch replaces the rest of the default line.
            return;
          }
          if (!skill.branches || !node.BRANCH) {
            // RANDOM / cross-skill targets are not expanded by this model
          } else {
            notes.push(`Branch "${target}" not present in this skill — not expanded`);
          }
          break;
        }
        case "HITCNCL": {
          const win = num(node.TIME, 0);
          const endlag = Math.max(0, num(node.ENDLAG, 0));
          const br = String(node.BRANCH ?? "").trim();
          // green FLIP = pass on hit; assumeHit decides which side is "true".
          // Default (miss assumed): FLIP-true windows fail → whiff ENDLAG.
          const pass = Boolean(node.FLIP) === Boolean(opts.assumeHit);
          const failLag = pass ? 0 : endlag;
          t += BUFFER + failLag;
          push(
            events,
            {
              t: start,
              ...(failLag > 0 ? { end: t } : {}),
              kind: "HITCNCL",
              node: i,
              label: label(node),
              branch: br || undefined,
            },
            notes
          );
          if (pass) {
            const bdef = br ? skill.branches?.[br] : undefined;
            if (bdef && !branchReq(bdef).length && depth < 4) {
              notes.push(
                `Hit-cancel window ${win}s passed (assumed ${node.FLIP ? "hit" : "miss"}) — branch "${br}" inlined`
              );
              walk(branchLine(bdef), depth + 1);
              return;
            }
            if (br) {
              notes.push(
                `Hit-cancel passed — branch "${br}" ${bdef ? "gated, not expanded" : "not present in this skill"}`
              );
            }
          } else {
            if (br) {
              notes.push(
                opts.assumeHit
                  ? `Hit-cancel window ${win}s failed (assumed ${node.FLIP ? "hit" : "miss"}) → ENDLAG ${endlag}s; branch "${br}" fires ${node.FLIP ? "on hit" : "on miss"}`
                  : `Hit-cancel window ${win}s → branch "${br}" fires only ${node.FLIP ? "on hit" : "on miss"} (not simulated without hit state)`
              );
            } else if (failLag > 0) {
              notes.push(
                `Hit-cancel failed (assumed ${node.FLIP ? "hit" : "miss"}) — ENDLAG ${endlag}s applied`
              );
            }
          }
          break;
        }
        case "COUNTER": {
          const time = Math.max(0, num(node.TIME, 0.85));
          t += BUFFER;
          push(
            events,
            { t: start, end: start + time, kind: "COUNTER", node: i, label: label(node) },
            notes
          );
          break;
        }
        case "LOOP": {
          const back = Math.max(0, Math.min(num(node["LOOP BACK"], 0), i + 1));
          const amount = Math.max(0, Math.min(num(node["LOOP AMOUNT"], 0), MAX_LOOP_ITER));
          t += BUFFER;
          push(events, { t: start, kind: "LOOP", node: i, label: label(node) }, notes);
          if (amount > 0 && back > 0) {
            if (num(node["LOOP AMOUNT"], 0) > MAX_LOOP_ITER) {
              notes.push(`LOOP AMOUNT capped at ${MAX_ITER_CAP()}`);
            }
            const segment = line.slice(i - back, i);
            for (let iter = 0; iter < amount && events.length < MAX_EVENTS; iter++) {
              notes.length = Math.min(notes.length, 12);
              walk(segment, depth + 1);
            }
          }
          break;
        }
        case "TAG": {
          const name = String(node.TAG ?? "").trim();
          const value = num(node.VALUE, 0);
          const time = Math.max(0, num(node.TIME, 0));
          const mode = String(node["ADD/REMOVE"] ?? "Add") === "Remove" ? "Remove" : "Add";
          const set = Boolean(node.SET);
          const lastHit = node["LAST HIT"];
          const who = lastHit === -1 || lastHit === false ? "self" : "opponent";
          const check = parseTagCheck(node.CHECK, value);
          t += BUFFER;

          if (check) {
            const current = tags[name] ?? 0;
            const pass = evalTagCheck(check, current);
            push(
              events,
              {
                t: start,
                kind: "TAG",
                node: i,
                label: `check ${name} ${formatCheck(check)} → ${current} ${pass ? "PASS" : "FAIL"} (${who})`,
                branch: pass ? String(node.BRANCH ?? "") || undefined : undefined,
              },
              notes
            );
            if (pass) {
              const target = String(node.BRANCH ?? "").trim();
              if (target && skill.branches?.[target] && depth < 4) {
                notes.push(`Tag check passed — branch "${target}" at ${start.toFixed(2)}s (inlined)`);
                walk(branchLine(skill.branches[target]), depth + 1);
              } else if (target) {
                notes.push(`Tag check passed but branch "${target}" was not found — cast ends`);
              }
              // A passing check replaces the rest of the default line
              // (the community "variant" pattern).
              return;
            }
          } else {
            const next = applyTagMutation(tags, name, value, mode, set);
            push(
              events,
              {
                t: start,
                kind: "TAG",
                node: i,
                label: `${name} ${set ? "=" : mode === "Remove" ? "-" : "+"}${value} → ${next} (${who}${
                  time ? `, ${time}s` : ""
                })`,
              },
              notes
            );
          }
          break;
        }
        case "PROJECTILE": {
          const dmg = num(node.DAMAGE, 0);
          const time = Math.max(0, num(node.TIME, 1));
          t += BUFFER;
          totalDamage += dmg;
          hits += dmg > 0 ? 1 : 0;
          push(
            events,
            {
              t: start,
              end: start + time,
              kind: "PROJECTILE",
              node: i,
              label: label(node),
              damage: dmg,
              pos: vec(node.POSITION) ?? undefined,
            },
            notes
          );
          break;
        }
        case "LOOK": {
          // camera tween — spans like ANIM (does not block the timeline);
          // sequence shots with explicit WAITs when cutscene timing matters.
          const time = Math.max(0, num(node.TIME, 0.3));
          t += BUFFER;
          push(events, { t: start, end: start + time, kind: "LOOK", node: i, label: label(node) }, notes);
          break;
        }
        case "GRAB": {
          const time = Math.max(0, num(node.TIME, 0.5));
          t += BUFFER;
          push(events, { t: start, end: start + time, kind: "GRAB", node: i, label: label(node) }, notes);
          break;
        }
        case "SKILL":
        case "SPECIAL": {
          t += BUFFER;
          push(events, { t: start, kind: k, node: i, label: label(node) }, notes);
          break;
        }
        case "SETCD":
        case "SETMELEE": {
          t += BUFFER;
          push(events, { t: start, kind: k, node: i, label: label(node) }, notes);
          break;
        }
        default: {
          t += BUFFER;
          push(events, { t: start, kind: k, node: i, label: label(node) }, notes);
        }
      }
    }
  };

  function MAX_ITER_CAP() {
    return MAX_LOOP_ITER;
  }

  walk(skill.line, 0);

  const durationSec = +t.toFixed(3);
  return {
    events,
    durationSec,
    totalDamage,
    hits,
    dps: t > 0 ? +(totalDamage / t).toFixed(2) : 0,
    tags,
    notes,
  };
}

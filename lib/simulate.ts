// Deterministic timeline simulator for one JJS skill.
// Models what the community documents: nodes fire top-down with a 0.01s
// buffer, WAITs stall, HITBOXes deal damage, VELO displaces, LOOP repeats.
// It is a MODEL of JJS, not the game — final truth is an in-game test.

import type { Block, ParsedSkill, SimEvent, SimResult } from "./types";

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

/** Simulate one skill. Same input → same output (pure, capped). */
export function simulateSkill(skill: ParsedSkill): SimResult {
  const events: SimEvent[] = [];
  const notes: string[] = [];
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
          push(
            events,
            {
              t: start,
              end: start + time,
              kind: "VISUAL",
              node: i,
              label: label(node),
              effect: String(node.EFFECT ?? ""),
              pos: vec(node.POSITION) ?? undefined,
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
          if (skill.branches && node.BRANCH && skill.branches[String(node.BRANCH)] && depth < 4) {
            notes.push(`Branch "${node.BRANCH}" taken at ${start.toFixed(2)}s (inlined)`);
            walk(skill.branches[String(node.BRANCH)], depth + 1);
          } else if (!skill.branches || !node.BRANCH) {
            // RANDOM / cross-skill targets are not expanded by this model
          } else {
            notes.push(`Branch "${target}" not present in this skill — not expanded`);
          }
          break;
        }
        case "HITCNCL": {
          t += BUFFER;
          push(events, { t: start, kind: "HITCNCL", node: i, label: label(node) }, notes);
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
    notes,
  };
}

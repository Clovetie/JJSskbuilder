/**
 * game_export.test.ts — Task 7: a REAL moveset exported from jjs must
 * import losslessly: branches intact, Prop preserved, zero validation
 * errors, and a decode → encode → decode round-trip must be stable.
 *
 * Fixture: tests/fixtures/jjs_game_export.txt — an actual KLUv code
 * exported in-game (4 MELEE + 10 SKILL + SPECIAL + AWAKENING, freeform
 * named branch maps, dispatcher Lines, TAG check-chains).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { decodeCode, decodeToSkills, encodeFromSkills, docToSkills, skillsToDoc } from "../lib/klvu";
import { validateSkills } from "../lib/validate";
import { simulateSkill } from "../lib/simulate";
import type { ParsedSkill } from "../lib/types";

const code = readFileSync(path.join(process.cwd(), "tests/fixtures/jjs_game_export.txt"), "utf-8").trim();

test("real jjs export decodes to the full roster with branch maps intact", () => {
  const skills = decodeToSkills(code);
  assert.equal(skills.length, 18);
  const slots = skills.map((s) => s.slot);
  assert.deepEqual(
    slots.filter((s) => s === "MELEE").length,
    4,
    "4 M1 entries"
  );
  assert.ok(slots.includes("SPECIAL"));
  assert.ok(slots.includes("AWAKENING"));

  // Freeform named branches survive import.
  const melee4 = skills[3];
  assert.deepEqual(Object.keys(melee4.branches ?? {}).sort(), ["finisher", "jump", "normal"]);
  const awakening = skills.find((s) => s.slot === "AWAKENING")!;
  assert.equal(Object.keys(awakening.branches ?? {}).length, 22, "AWAKENING keeps all 22 named branches");
  assert.ok(Object.keys(awakening.branches ?? {}).includes("ranga check"));

  // Dispatcher Line: BRANCH nodes point at branch labels.
  assert.equal(melee4.line.length, 2);
  assert.ok(melee4.line.every((n) => n.K_NAME === "BRANCH"));
});

test("Prop objects (REP/DMG/USE/INV) are preserved, not coerced to []", () => {
  const skills = decodeToSkills(code);
  const first = skills[0].prop as Record<string, unknown>;
  assert.ok(first && typeof first === "object" && !Array.isArray(first), "Prop stays an object");
  assert.equal(first.REP, true);
  assert.equal(first.DMG, "1");
  const awakening = skills.find((s) => s.slot === "AWAKENING")!.prop as Record<string, unknown>;
  assert.equal(awakening.INV, true);
});

test("entry fields survive: KEY, COOLDOWN, ADD, DURATION, DELAY", () => {
  const skills = decodeToSkills(code);
  const zelkova = skills.find((s) => s.name === "Zelkova")!;
  assert.equal(zelkova.key, 11);
  assert.equal(zelkova.cooldown, 20);
  assert.equal(zelkova.add, true);
  const awakening = skills.find((s) => s.slot === "AWAKENING")!;
  assert.equal(awakening.duration, 0);
  assert.equal(awakening.delay, 0);
});

test("decode → encode → decode is stable (no data loss or drift)", () => {
  // Documented normalization on first encode: SKILL entries gain a blank
  // TOOL TIP (jjs tolerates both shapes) and AWAKENING entries gain the
  // default COLOR triplet (game exports always carry COLOR) — account for
  // both once.
  const normalize = (skills: ParsedSkill[]) =>
    skills.map((s) => {
      let out = s;
      if (s.slot === "SKILL" && s.extra && s.extra["TOOL TIP"] === undefined)
        out = { ...s, extra: { ...s.extra, "TOOL TIP": "" } };
      else if (s.slot === "SKILL" && !s.extra)
        out = { ...s, extra: { "TOOL TIP": "" } };
      if (s.slot === "AWAKENING" && (!s.extra || (s.extra as Record<string, unknown>).COLOR === undefined))
        out = { ...out, extra: { ...((s.extra as Record<string, unknown>) ?? {}), COLOR: "255,255,255" } };
      return out;
    });
  const s1 = normalize(decodeToSkills(code));
  const s2 = decodeToSkills(encodeFromSkills(s1));
  assert.equal(JSON.stringify(s1), JSON.stringify(s2), "round-trip must be byte-stable");
  const s3 = decodeToSkills(encodeFromSkills(s2));
  assert.equal(JSON.stringify(s2), JSON.stringify(s3), "second generation stays stable");

  // Doc-level: raw entries survive an encode pass (TOOL TIP aside; JSON
  // key order is not semantic, so compare with sorted keys).
  const norm = (o: unknown): unknown => {
    if (Array.isArray(o)) return o.map(norm);
    if (o && typeof o === "object")
      return Object.fromEntries(
        Object.keys(o as object)
          .sort()
          .map((k) => {
            const v = (o as Record<string, unknown>)[k];
            // DATA is a nested JSON string — key order inside it is not
            // semantic, so parse before normalizing.
            if (k === "DATA" && typeof v === "string") {
              try {
                return [k, norm(JSON.parse(v))];
              } catch {
                return [k, v];
              }
            }
            return [k, norm(v)];
          })
      );
    return o;
  };
  const stripTip = (d: ReturnType<typeof decodeCode>) =>
    norm(
      d.map((e) => {
        const { ["TOOL TIP"]: _tip, ...rest } = e as Record<string, unknown>;
        // First encode injects the default AWAKENING COLOR (game exports
        // always carry it) — inject the same default on the decode side so
        // real COLOR values are still compared, not masked.
        if (rest.K_NAME === "AWAKENING" && rest.COLOR === undefined) rest.COLOR = "255,255,255";
        return rest;
      })
    );
  const d1 = decodeCode(code);
  const d2 = decodeCode(encodeFromSkills(docToSkills(d1)));
  assert.equal(JSON.stringify(stripTip(d1)), JSON.stringify(stripTip(d2)));
});

test("the real moveset validates with ZERO errors", () => {
  const report = validateSkills(decodeToSkills(code));
  const errors = report.issues.filter((i) => i.severity === "error");
  assert.equal(errors.length, 0, "import must be error-free:\n" + errors.map((e) => `${e.code} @ ${e.skill}: ${e.message}`).join("\n"));
});

test("real moveset simulates: main lines and branches produce events", () => {
  const skills = decodeToSkills(code);
  const m1 = skills[0];
  const sim = simulateSkill(m1);
  assert.ok(sim.events.length > 0, "first M1 produces events");
  assert.ok(sim.totalDamage > 0, "M1 deals damage");
  const dash = skills.find((s) => s.name === "Dash")!;
  const dashSim = simulateSkill(dash);
  assert.ok(dashSim.events.length > 0, "SPECIAL with dispatcher Line simulates");
});

test("wiki's Mahoraga Death Passive import decodes with zero errors (docs17 corpus)", () => {
  // The fandom Skill Builder page ships a community import code; it is a
  // real game-built custom move (SKILL with a BRANCH ping-pong loop and a
  // BAR-gated kill branch) — our decoder must handle game custom moves, not
  // just moveset-block exports.
  const wikiCode = readFileSync(
    path.join(process.cwd(), "tests/fixtures/mahoraga_death_passive.txt"),
    "utf-8"
  ).trim();
  const skills = decodeToSkills(wikiCode);
  assert.equal(skills.length, 1);
  const sk = skills[0];
  assert.equal(sk.name, "Death Passive");
  assert.equal(sk.slot, "SKILL");
  assert.equal(sk.key, 1);
  assert.deepEqual(Object.keys(sk.branches ?? {}).sort(), ["Burnout", "Check"]);
  // main line dispatches to Check; Burnout is gated on the awak bar (BAR < 3)
  assert.equal(sk.line[0].K_NAME, "BRANCH");
  const burnout = sk.branches!.Burnout as { Req: Array<{ K_NAME: string }> };
  assert.equal(burnout.Req[0].K_NAME, "BAR");
  const report = validateSkills(skills);
  const errors = report.issues.filter((i) => i.severity === "error");
  assert.equal(errors.length, 0, errors.map((e) => `${e.code}: ${e.message}`).join("\n"));
});

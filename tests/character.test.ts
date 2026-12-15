// Tests for the character pipeline and tag mechanics.
// Run: npm test  (tsx --test tests/*.test.ts)

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildCharacter } from "../lib/character";
import { simulateSkill } from "../lib/simulate";
import { validateSkills } from "../lib/validate";
import { parseTagCheck, evalTagCheck, applyTagMutation } from "../lib/tags";
import { parseTagString } from "../lib/tagstring";
import { decodeToSkills } from "../lib/klvu";
import type { Character, ParsedSkill } from "../lib/types";

const DEMO_PATH = path.join(process.cwd(), "characters", "ashborn-flame-sorcerer.json");

function loadDemo(): Character {
  return JSON.parse(fs.readFileSync(DEMO_PATH, "utf8")) as Character;
}

test("demo flame character loads and validates with zero errors", () => {
  const c = loadDemo();
  const report = validateSkills(c.skills);
  const errors = report.issues.filter((i) => i.severity === "error");
  assert.deepEqual(errors, [], JSON.stringify(errors, null, 2));
  assert.ok(c.skills.length >= 8, "full kit");
  const slots = new Set(c.skills.map((s) => s.slot));
  for (const s of ["SKILL", "SPECIAL", "AWAKENING", "MELEE", "CHASE"]) {
    assert.ok(slots.has(s as never), `has ${s} slot`);
  }
});

test("demo character builds end-to-end and exports a KLUv code", () => {
  const build = buildCharacter(loadDemo());
  assert.equal(build.ok, true, JSON.stringify(build.issues.filter((i) => i.severity === "error"), null, 2));
  assert.ok(build.code?.startsWith("KLUv/"), "exported code");
  assert.equal(build.simulations.length, loadDemo().skills.length);
  assert.ok(build.stats.totalDamage > 0);
  // the exported code decodes back to the same skill count
  assert.equal(decodeToSkills(build.code!).length, loadDemo().skills.length);
});

test("tag check gates the empowered branch (stacks < 5 → normal path)", () => {
  const c = loadDemo();
  const lance = c.skills.find((s) => s.name === "Ember Lance")!;

  const normal = simulateSkill(lance, { tags: { Flames: 2 } });
  assert.equal(normal.tags.Flames, 3, "normal path adds +1 stack");
  assert.ok(normal.events.some((e) => e.kind === "PROJECTILE" && e.damage === 9), "normal projectile fires");
  assert.ok(!normal.events.some((e) => e.kind === "TAG" && e.label.includes("PASS")), "check failed");

  const empowered = simulateSkill(lance, { tags: { Flames: 5 } });
  assert.ok(empowered.events.some((e) => e.kind === "TAG" && e.label.includes("PASS")), "check passed");
  assert.ok(empowered.events.some((e) => e.kind === "PROJECTILE" && e.damage === 16), "empowered projectile fires");
  assert.ok(!empowered.events.some((e) => e.kind === "PROJECTILE" && e.damage === 9), "normal path skipped");
  assert.equal(empowered.tags.Flames, 6, "empowered path still stacks");
  assert.ok(empowered.totalDamage > normal.totalDamage, "empowered hits harder");
});

test("melee stacks the opponent and the awakening force-sets 5", () => {
  const c = loadDemo();
  const jab = c.skills.find((s) => s.name === "Ember Jab")!;
  const afterJab = simulateSkill(jab, { tags: { Flames: 4 } });
  assert.equal(afterJab.tags.Flames, 5);

  const awakening = c.skills.find((s) => s.slot === "AWAKENING")!;
  const setSim = simulateSkill(awakening, { tags: { Flames: 1 } });
  assert.equal(setSim.tags.Flames, 5, "SET forces the value");
});

test("check expressions parse and evaluate", () => {
  assert.deepEqual(parseTagCheck(">=5", 5), { op: ">=", value: 5 });
  assert.deepEqual(parseTagCheck("true", 3), { op: "==", value: 3 });
  assert.deepEqual(parseTagCheck(42, 0), { op: "==", value: 42 });
  assert.equal(parseTagCheck("", 1), null);
  assert.equal(parseTagCheck(">=abc", 1), null);
  assert.ok(evalTagCheck({ op: ">=", value: 5 }, 5));
  assert.ok(!evalTagCheck({ op: ">=", value: 5 }, 4.99));
  const store: Record<string, number> = {};
  applyTagMutation(store, "Flames", 2, "Add", false);
  applyTagMutation(store, "Flames", 2, "Add", false);
  assert.equal(store.Flames, 4);
  applyTagMutation(store, "Flames", 5, "Add", true);
  assert.equal(store.Flames, 5, "SET overrides");
});

test("tag string parser", () => {
  assert.deepEqual(parseTagString("Flames=5, Ammo=2"), { Flames: 5, Ammo: 2 });
  assert.deepEqual(parseTagString(""), {});
});

test("validator catches tag mistakes", () => {
  const bad: ParsedSkill[] = [
    {
      name: "Broken",
      slot: "SKILL",
      key: 1,
      cooldown: 3,
      line: [
        { K_NAME: "TAG", TAG: "", VALUE: 1, "ADD/REMOVE": "Add" },
        { K_NAME: "TAG", TAG: "Flames", VALUE: 5, CHECK: ">>oops", BRANCH: "Nope" },
        { K_NAME: "TAG", TAG: "Flames", VALUE: 0, "ADD/REMOVE": "Add" },
      ],
      req: [],
      prop: [],
    },
  ];
  const codes = new Set(validateSkills(bad).issues.map((i) => i.code));
  assert.ok(codes.has("E_TAG_NO_NAME"));
  assert.ok(codes.has("E_TAG_BAD_CHECK"));
  assert.ok(codes.has("E_BRANCH_MISSING"));
  assert.ok(codes.has("W_TAG_NOOP"));
});

test("validator checks named branch lines too", () => {
  const doc: ParsedSkill[] = [
    {
      name: "WithBranch",
      slot: "SKILL",
      key: 1,
      cooldown: 3,
      line: [{ K_NAME: "WAIT", TIME: 0.2 }],
      req: [],
      prop: [],
      branches: {
        Boom: [
          { K_NAME: "WAIT", TIME: 0.01 }, // below floor → error inside the branch
          { K_NAME: "HITBOX", SIZE: "5, 5, 5", POSITION: "0, 0, 3", DAMAGE: 10, STUN: 0.5 },
        ],
      },
    },
  ];
  const report = validateSkills(doc);
  const short = report.issues.find((i) => i.code === "E_WAIT_SHORT");
  assert.ok(short, "branch line linted");
  assert.match(short!.message, /branch "Boom"/);
});

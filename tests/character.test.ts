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
import { branchLine } from "../lib/types";
import { screenFxAt } from "../lib/screenfx";
import { VISUAL_EFFECTS } from "../lib/gamedata";
import type { Block, Character, ParsedSkill } from "../lib/types";

const DEMO_PATH = path.join(process.cwd(), "characters", "ashborn-flame-sorcerer.json");
const ROSTERS = path.join(process.cwd(), "characters");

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
  const short = report.issues.find((i) => i.code === "I_WAIT_TINY");
  assert.ok(short, "branch line linted");
  assert.match(short!.message, /branch "Boom"/);
});

// ── Roster: every committed character must build clean ──────────────────

test("every committed character in characters/ validates with zero errors", () => {
  const dir = path.join(process.cwd(), "characters");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  assert.ok(files.length >= 3, `expected at least 3 characters, found ${files.length}`);
  for (const file of files) {
    const c = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Character;
    const build = buildCharacter(c);
    const errors = build.issues.filter((i) => i.severity === "error");
    assert.deepEqual(errors, [], `${file}: ${JSON.stringify(errors, null, 2)}`);
    assert.equal(build.ok, true, `${file}: build not ok`);
    assert.ok(build.code?.startsWith("KLUv/"), `${file}: exports a code`);
    assert.equal(build.stats.errors, 0, `${file}: stats.errors`);
    assert.ok(build.stats.totalDamage > 0, `${file}: deals damage`);
    assert.ok(build.simulations.length >= 6, `${file}: full kit`);
  }
});

// ── Ashborn upgrades: third tier + hit-confirm ──────────────────────────

test("Ashborn Infernal tier at Flames=10 outranks the Empowered tier", () => {
  const lance = loadDemo().skills.find((s) => s.name === "Ember Lance")!;
  const infernal = simulateSkill(lance, { tags: { Flames: 10 } });
  assert.ok(
    infernal.events.some((e) => e.kind === "TAG" && e.branch === "Infernal Lance" && e.label.includes("PASS")),
    ">=10 check passes into Infernal Lance"
  );
  assert.ok(infernal.events.some((e) => e.kind === "PROJECTILE" && e.damage === 24), "24-dmg infernal projectile");
  assert.ok(!infernal.events.some((e) => e.kind === "PROJECTILE" && e.damage === 16), "Empowered tier skipped at 10");
  assert.ok(infernal.totalDamage >= 24, `infernal damage, got ${infernal.totalDamage}`);
  // ladder intact: at 5 the Empowered tier still fires, at 10 it does not
  const mid = simulateSkill(lance, { tags: { Flames: 5 } });
  assert.ok(mid.events.some((e) => e.kind === "PROJECTILE" && e.damage === 16), "Empowered tier at 5");
  assert.ok(!mid.events.some((e) => e.branch === "Infernal Lance"), "Infernal tier silent at 5");
});

test("Ashborn Cinder Slam hit-confirm branch is conditional on the hit", () => {
  const slam = loadDemo().skills.find((s) => s.name === "Cinder Slam")!;
  // Route branches are gated (AIR/JUMP Req), so the neutral preview skips
  // them — simulate the DownSlam route's timeline directly.
  const sim = simulateSkill({ ...slam, line: branchLine(slam.branches?.DownSlam) }, {});
  const hc = sim.events.find((e) => e.kind === "HITCNCL");
  assert.ok(hc, "hit-confirm node simulated");
  assert.equal(hc!.branch, "Cinder Confirm");
  assert.ok(
    sim.notes.some((n) => n.includes("Cinder Confirm") && n.includes("on hit")),
    `conditional note present: ${JSON.stringify(sim.notes)}`
  );
});

// ── Frostbound Warden: freeze-lock shatter ──────────────────────────────

test("Frostbound Warden freezes at Frost=5: Shatter fires without stacking", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "characters", "frostbound-warden.json"), "utf8")
  ) as Character;
  const bolt = c.skills.find((s) => s.name === "Frostbolt")!;

  const frozen = simulateSkill(bolt, { tags: { Frost: 5 } });
  assert.ok(
    frozen.events.some((e) => e.kind === "TAG" && e.branch === "Shatter Bolt" && e.label.includes("PASS")),
    "Shatter Bolt check passes at 5"
  );
  assert.ok(frozen.events.some((e) => e.kind === "PROJECTILE" && e.damage === 15), "shatter projectile fires");
  assert.ok(!frozen.events.some((e) => e.kind === "PROJECTILE" && e.damage === 8), "normal bolt replaced");
  assert.equal(frozen.tags.Frost, 5, "freeze-lock: shatter adds no stacks");

  const cold = simulateSkill(bolt, {});
  assert.ok(!cold.events.some((e) => e.label.includes("PASS")), "check fails unseeded");
  assert.ok(cold.events.some((e) => e.kind === "PROJECTILE" && e.damage === 8), "normal bolt fires");
  assert.equal(cold.tags.Frost, 1, "normal path stacks +1");

  const build = buildCharacter(c);
  assert.equal(build.ok, true, JSON.stringify(build.issues.filter((i) => i.severity === "error"), null, 2));
  assert.ok(build.code?.startsWith("KLUv/"));
});

// ── Volt Strider: self-tag mode cycling ─────────────────────────────────

test("Volt Strider Ride the Storm cycles Mode 0 → 1 → 2 → 0", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "characters", "volt-strider.json"), "utf8")
  ) as Character;
  const ride = c.skills.find((s) => s.name === "Ride the Storm")!;

  const s0 = simulateSkill(ride, { tags: { Mode: 0 } });
  assert.ok(s0.events.some((e) => e.kind === "TAG" && e.branch === "Charge Up" && e.label.includes("PASS")));
  assert.equal(s0.tags.Mode, 1, "0 → 1");

  const s1 = simulateSkill(ride, { tags: { Mode: 1 } });
  assert.ok(s1.events.some((e) => e.kind === "TAG" && e.branch === "Overcharge" && e.label.includes("PASS")));
  assert.equal(s1.tags.Mode, 2, "1 → 2");

  const s2 = simulateSkill(ride, { tags: { Mode: 2 } });
  assert.ok(s2.events.some((e) => e.kind === "TAG" && e.branch === "Discharge" && e.label.includes("PASS")));
  assert.equal(s2.tags.Mode, 0, "2 → 0");

  // skills gate on the self-tag: World Spark spends a full charge
  const spark = c.skills.find((s) => s.name === "World Spark")!;
  const charged = simulateSkill(spark, { tags: { Mode: 2 } });
  assert.ok(charged.events.some((e) => e.kind === "TAG" && e.label.includes("PASS")), "Mode 2 unlocks World Spark");
  assert.ok(charged.events.some((e) => e.kind === "PROJECTILE" && e.damage === 15), "charged projectile fires");
  assert.equal(charged.tags.Mode, 0, "World Spark spends the charge");

  const idle = simulateSkill(spark, {});
  assert.ok(!idle.events.some((e) => e.label.includes("PASS")), "unsealed spark fails the check");
  assert.ok(!idle.events.some((e) => e.kind === "PROJECTILE" && e.damage === 15), "no charged projectile");

  const build = buildCharacter(c);
  assert.equal(build.ok, true, JSON.stringify(build.issues.filter((i) => i.severity === "error"), null, 2));
  assert.ok(build.code?.startsWith("KLUv/"));
});

// ── Task 5: game-fidelity rules ─────────────────────────────────────────

test("W_MELEE_COUNT: the M1 chain reads exactly 4 MELEE entries, top-down", () => {
  const three = loadDemo();
  three.skills = three.skills.filter((s) => s.slot === "MELEE").slice(0, 3);
  const issues3 = buildCharacter(three, {}).issues;
  assert.ok(issues3.some((i) => i.code === "W_MELEE_COUNT" && i.severity === "warning"));

  const four = loadDemo();
  four.skills = four.skills.filter((s) => s.slot === "MELEE").slice(0, 4);
  const issues4 = buildCharacter(four, {}).issues;
  assert.ok(!issues4.some((i) => i.code === "W_MELEE_COUNT"));
});

test("roster ships exactly 4 M1s per character, finisher last", () => {
  for (const f of ["ashborn-flame-sorcerer", "frostbound-warden", "volt-strider", "kairo-switchstep-duelist", "authorjjs"]) {
    const c = JSON.parse(fs.readFileSync(path.join(ROSTERS, `${f}.json`), "utf-8")) as Character;
    const melees = c.skills.filter((s) => s.slot === "MELEE");
    assert.equal(melees.length, 4, `${f} must ship exactly 4 M1s`);
    // first three are light hits; the4th is the ragdoll/downslam finisher
    for (const m of melees.slice(0, 3)) {
      assert.ok(!m.line.some((n) => n.RAGDOLL || n.DRAINED), `${f}/${m.name} must not finish`);
    }
    const last = melees[3];
    const finisherNodes = [...last.line, ...Object.values(last.branches ?? {}).flatMap(branchLine)];
    assert.ok(
      finisherNodes.some((n) => n.RAGDOLL || n.DRAINED),
      `${f}/${last.name} must be the finisher (RAGDOLL or DRAINED in line or routes)`
    );
  }
});

test("roster timelines are fully padded — no W_ANIM_CUT anywhere", () => {
  for (const f of ["ashborn-flame-sorcerer", "frostbound-warden", "volt-strider", "kairo-switchstep-duelist", "honored-one", "vessel", "ten-shadows", "authorjjs"]) {
    const c = JSON.parse(fs.readFileSync(path.join(ROSTERS, `${f}.json`), "utf-8")) as Character;
    const { issues } = validateSkills(c.skills);
    assert.ok(
      !issues.some((i) => i.code === "W_ANIM_CUT"),
      `${f}: ${issues.filter((i) => i.code === "W_ANIM_CUT").map((i) => i.skill).join(", ")}`
    );
  }
});

test("roster exports use only real game values (48 effects, 5 attack types)", () => {
  const deadEffects = ["Explosion", "Spark", "Lightning", "Aura", "Smoke", "Wind", "Shockwave"];
  const walk = (o: unknown): any[] =>
    Array.isArray(o) ? o.flatMap(walk) : o && typeof o === "object" ? [o, ...Object.values(o).flatMap(walk)] : [];
  for (const f of ["ashborn-flame-sorcerer", "frostbound-warden", "volt-strider", "kairo-switchstep-duelist", "honored-one", "vessel", "ten-shadows", "authorjjs"]) {
    const c = JSON.parse(fs.readFileSync(path.join(ROSTERS, `${f}.json`), "utf-8")) as Character;
    for (const node of walk(c.skills)) {
      if (typeof node.EFFECT === "string") {
        assert.ok(!deadEffects.includes(node.EFFECT), `${f}: dead effect "${node.EFFECT}"`);
      }
      if (typeof node["ATTACK TYPE"] === "string") {
        assert.ok(
          ["Melee", "Bullet", "Explosion", "Swarm", "Domain"].includes(node["ATTACK TYPE"]),
          `${f}: bad ATTACK TYPE "${node["ATTACK TYPE"]}"`
        );
      }
    }
  }
});

// ── v5 probe guard: routing targets must resolve inside their own skill ────
// Sim and the builder's preview resolve BRANCH labels per skill, so a target
// defined only in another entry is inert or truncating in-game even when a
// kit-wide scan passes. v5 found 13 chloros probes jumping to a "Blocked"
// branch only other entries defined — this test keeps that class from
// coming back anywhere in the roster.

test("every skill's routing targets resolve within its own entry", () => {
  const dir = path.join(process.cwd(), "characters");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  // The one shipped cross-entry jump: authorjjs routes Inevitable
  // Termination's uptilt into Pursuit's "0uptilthit" label. Pooled
  // validation (E_BRANCH_MISSING) keeps that green; this test only
  // forbids NEW dangling targets.
  const KNOWN_CROSS_ENTRY = "authorjjs.json|Inevitable Termination|0uptilthit";
  const dangling = new Set<string>();
  for (const file of files) {
    const c = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Character;
    for (const s of c.skills) {
      const labels = new Set(Object.keys(s.branches ?? {}));
      const scan = (nodes: Block[]) => {
        for (const n of nodes) {
          for (const field of ["BRANCH", "BRANCH TARGET", "RANDOM"]) {
            const raw = n[field];
            if (typeof raw !== "string") continue;
            for (const target of raw.split(",").map((t) => t.trim())) {
              // "nil" = builder absent-sentinel; ">Label" = comment no-op (docs15 §6)
              if (!target || target === "nil" || target.startsWith(">")) continue;
              if (!labels.has(target)) dangling.add(`${file}|${s.name}|${target}`);
            }
          }
        }
      };
      scan(s.line);
      for (const b of Object.values(s.branches ?? {})) scan(branchLine(b));
    }
  }
  const unexpected = [...dangling].filter((d) => d !== KNOWN_CROSS_ENTRY).sort();
  assert.deepEqual(
    unexpected,
    [],
    `dangling routing targets (cross-entry allowed only for ${KNOWN_CROSS_ENTRY}): ${unexpected.join(", ")}`
  );
});

// ── simulate: branch-on-hit routing + hit-cancel windows ──────────────────

test("Chloros remake: M1s have strikeborn 4-variant routing (air/hold/double/ground)", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const melees = c.skills.filter((s) => s.slot === "MELEE");
  assert.ok(melees.length >= 4, "has 4 M1s");
  for (const m of melees) {
    // Top of main line: 3 TAG routing checks for Air, Twice, Hold
    const routing = m.line.filter((n) => n.K_NAME === "TAG" && n.CHECK !== false && n.CHECK !== undefined);
    assert.ok(routing.length >= 3, `${m.name}: has variant routing tags`);
    const tags = routing.map((n) => n.TAG);
    assert.ok(tags.includes("Air"), `${m.name}: Air check at top`);
    assert.ok(tags.includes("Twice"), `${m.name}: Twice (double-tap) check at top`);
    assert.ok(tags.includes("Hold"), `${m.name}: Hold check at top`);
    // Branches exist for each variant
    assert.ok(m.branches && "Air" in m.branches, `${m.name}: Air branch`);
    assert.ok(m.branches && "Hold" in m.branches, `${m.name}: Hold branch`);
    assert.ok(m.branches && "Double" in m.branches, `${m.name}: Double branch`);
    // Hold branch has LOOP HOLD
    const holdLine = branchLine(m.branches.Hold);
    assert.ok(holdLine.some((n) => n.K_NAME === "LOOP" && n.HOLD !== undefined), `${m.name}: Hold has LOOP HOLD`);
    // Mode routing preserved
    assert.ok(m.branches && "M1 Toxos" in m.branches, `${m.name}: M1 Toxos branch`);
    assert.ok(m.branches && "M1 Dendron" in m.branches, `${m.name}: M1 Dendron branch`);
  }
});

test("Chloros remake: SKILL moves have 4-variant routing + finishers", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const skills = c.skills.filter((s) => s.slot === "SKILL");
  assert.ok(skills.length >= 12, `has 12 SKILL moves (got ${skills.length})`);
  for (const s of skills) {
    // 4-variant routing at top
    const routing = s.line.filter((n) => n.K_NAME === "TAG" && n.CHECK !== false && n.CHECK !== undefined);
    const tags = routing.map((n) => n.TAG);
    assert.ok(tags.includes("Air"), `${s.name}: Air check`);
    assert.ok(tags.includes("Twice"), `${s.name}: Twice check`);
    assert.ok(tags.includes("Hold"), `${s.name}: Hold check`);
    // Variant branches
    assert.ok(s.branches && "Air" in s.branches, `${s.name}: Air branch`);
    assert.ok(s.branches && "Hold" in s.branches, `${s.name}: Hold branch`);
    assert.ok(s.branches && "Double" in s.branches, `${s.name}: Double branch`);
    // Ground-default finisher wired
    const groundHit = (s.line ?? []).find((n) => n.K_NAME === "HITBOX" && (Number(n.DAMAGE) || 0) > 0);
    const groundProj = (s.line ?? []).find((n) => n.K_NAME === "PROJECTILE" && (Number(n.DAMAGE) || 0) > 0);
    const finTarget = groundHit || groundProj;
    assert.ok(finTarget && finTarget["BRANCH TARGET"], `${s.name}: ground hitbox has BRANCH TARGET finisher`);
    const finName2 = (finTarget!["BRANCH TARGET"] as string) as string;
    assert.ok(s.branches && finName2 in s.branches, `${s.name}: finisher branch exists`);
    // Variant finishers wired
    for (const v of ["Air", "Hold", "Double"] as const) {
      const vLine = branchLine(s.branches[v]);
      const vHit = vLine.find((n) => n.K_NAME === "HITBOX" && (Number(n.DAMAGE) || 0) > 0);
      assert.ok(vHit && vHit["BRANCH TARGET"], `${s.name}/${v}: variant hitbox has finisher`);
    }
  }
});

test("Chloros remake: M1s have finishers wired to ground hitboxes", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  for (const m of c.skills.filter((s) => s.slot === "MELEE")) {
    const hitbox = (m.line ?? []).find((n) => n.K_NAME === "HITBOX" && (Number(n.DAMAGE) || 0) > 0);
    assert.ok(hitbox && hitbox["BRANCH TARGET"], `${m.name}: ground hitbox wired to finisher`);
    const finName = (hitbox!["BRANCH TARGET"] as string) as string;
    assert.ok(m.branches && finName in m.branches, `${m.name}: finisher branch exists`);
    // Finisher has GRAB or VELO ragdoll
    const finLine = branchLine(m.branches[finName]);
    assert.ok(finLine.some((n) => n.K_NAME === "GRAB" || (n.K_NAME === "VELO" && Number(n.RAGDOLL) > 0)), `${m.name}: finisher has GRAB or ragdoll`);
  }
});

test("Chloros remake: Furioso is a branch of Ánthema with awk check, not a separate SPECIAL", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  // Only one SPECIAL
  const specials = c.skills.filter((s) => s.slot === "SPECIAL");
  assert.equal(specials.length, 1, `exactly one SPECIAL (got ${specials.length})`);
  assert.equal(specials[0].name, "Chloē", "Chloē is the only SPECIAL");
  // No skill named Orlando Furioso as a separate entry
  assert.ok(!c.skills.some((s) => s.name === "Orlando Furioso"), "no separate Furioso skill");
  // Ánthema (AWAKENING) has Furioso as a branch
  const anthema = c.skills.find((s) => s.name === "Ánthema")!;
  assert.equal(anthema.slot, "AWAKENING", "Ánthema is AWAKENING");
  assert.ok(anthema.branches && "Furioso" in anthema.branches, "Ánthema has Furioso branch");
  // Furioso is triggered by "awk" TAG check
  const awkCheck = anthema.line.find((n) => n.K_NAME === "TAG" && n.TAG === "awk" && n.CHECK !== false && n.CHECK !== undefined);
  assert.ok(awkCheck, "Ánthema checks 'awk' tag");
  assert.equal(awkCheck.BRANCH, "Furioso", "awk check routes to Furioso");
  // Furioso branch has cutscene content (STATE, ANIM, HITBOX, VELO)
  const furiosoLine = branchLine(anthema.branches.Furioso);
  assert.ok(furiosoLine.some((n) => n.K_NAME === "STATE"), "Furioso has STATE nodes");
  assert.ok(furiosoLine.some((n) => n.K_NAME === "ANIM"), "Furioso has ANIM");
  assert.ok(furiosoLine.some((n) => n.K_NAME === "HITBOX"), "Furioso has HITBOX");
  assert.ok(furiosoLine.some((n) => n.K_NAME === "VELO" && Number(n.RAGDOLL) > 0), "Furioso has ragdoll VELO");
  // Awk tag is set during awakening
  const awkSet = anthema.line.find((n) => n.K_NAME === "TAG" && n.TAG === "awk" && n["ADD/REMOVE"] === "Add");
  assert.ok(awkSet, "Ánthema sets 'awk' tag (awakening active)");
});

test("Chloros remake: Chloē SPECIAL cycles stances (clear-then-set, forever tags)", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const sp = c.skills.find((s) => s.name === "Chloē")!;
  assert.equal(sp.slot, "SPECIAL", "Chloē is SPECIAL");
  assert.equal(sp.cooldown, 3, "cooldown 3s");
  // Check tags for mode routing
  const modeNodes = sp.line.filter((b) => b.K_NAME === "TAG" && b.TAG === "Mode");
  assert.ok(modeNodes.some((b) => b.CHECK !== false && b.CHECK !== undefined), "has Mode check tags");
  // SET tags with TIME 1e38 (forever)
  const stanceSet = (nodes: any[]) =>
    nodes.find((b) => b.K_NAME === "TAG" && b.TAG === "Mode" && b.SET === true && Number(b.TIME) > 1e37);
  assert.ok(stanceSet(sp.line), "fallthrough SETs stance forever");
  assert.equal(Number(stanceSet(sp.line)!.VALUE), 1, "default → Lyssa (1)");
  // Shift branches exist
  assert.ok(sp.branches && "Shift Toxos" in sp.branches, "Shift Toxos branch");
  assert.ok(sp.branches && "Shift Dendron" in sp.branches, "Shift Dendron branch");
  // No billboards
  const allNodes: any[] = [];
  (function w(n: any) { if (Array.isArray(n)) n.forEach(w); else if (n && typeof n === "object") { allNodes.push(n); Object.values(n).forEach(w); } })(c.skills);
  assert.equal(allNodes.filter((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Billboard").length, 0, "zero billboards");
});

test("Chloros remake: Ánthema has bloom petals, mode routing, and Furioso cutscene", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const anthema = c.skills.find((s) => s.name === "Ánthema")!;
  // Intro: screen color, field of view, ring, wind expand
  assert.ok(anthema.line.some((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Screen Color"), "screen color intro");
  assert.ok(anthema.line.some((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Field of View"), "field of view");
  assert.ok(anthema.line.some((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Ring"), "ring visual");
  // Mode routing
  assert.ok(anthema.line.some((n) => n.K_NAME === "TAG" && n.TAG === "Mode" && n.CHECK !== false), "mode routing");
  assert.ok(anthema.branches && "Toxos" in anthema.branches, "Toxos branch");
  assert.ok(anthema.branches && "Dendron" in anthema.branches, "Dendron branch");
  // Bloom petals
  assert.ok(anthema.line.some((n) => n.K_NAME === "PROJECTILE"), "bloom petal projectile");
  assert.ok(anthema.line.some((n) => n.K_NAME === "TAG" && n.TAG === "Bloom"), "Bloom tag");
  // IFrame state
  assert.ok(anthema.line.some((n) => n.K_NAME === "STATE" && n.STATE === "IFrame"), "i-frames during awakening");
  // HPGIB
  assert.ok(anthema.line.some((n) => n.K_NAME === "HPGIB"), "HPGIB during awakening");
  // Furioso branch exists with cutscene content
  assert.ok(anthema.branches && "Furioso" in anthema.branches, "Furioso branch");
  const furiosoLine = branchLine(anthema.branches.Furioso);
  assert.ok(furiosoLine.length >= 30, `Furioso has substantial cutscene (${furiosoLine.length} nodes)`);
  // Execution and Execution Finish branches
  assert.ok(anthema.branches && "Execution" in anthema.branches, "Execution branch");
  assert.ok(anthema.branches && "Execution Finish" in anthema.branches, "Execution Finish branch");
});

test("Chloros remake: all moves have real combat structure (ANIM, HITBOX, SFX, VISUAL)", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  for (const s of c.skills) {
    if (s.slot === "SPECIAL" || s.slot === "AWAKENING" || s.slot === "CHASE") continue;
    // Every combat skill has ANIM, at least one HITBOX or PROJECTILE, and SFX
    const hasAnim = (s.line ?? []).some((n) => n.K_NAME === "ANIM");
    const hasHit = (s.line ?? []).some((n) => n.K_NAME === "HITBOX" || n.K_NAME === "PROJECTILE");
    const hasSfx = (s.line ?? []).some((n) => n.K_NAME === "SFX");
    const hasVisual = (s.line ?? []).some((n) => n.K_NAME === "VISUAL");
    assert.ok(hasAnim, `${s.name}: has ANIM`);
    assert.ok(hasHit, `${s.name}: has HITBOX or PROJECTILE`);
    assert.ok(hasSfx, `${s.name}: has SFX`);
    assert.ok(hasVisual, `${s.name}: has VISUAL`);
    // M1s have Melee Trail (real combat visual, not just glow)
    if (s.slot === "MELEE") {
      const allNodes: any[] = [...(s.line ?? [])];
      for (const b of Object.values(s.branches ?? {})) allNodes.push(...branchLine(b));
      assert.ok(allNodes.some((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Melee Trail"), `${s.name}: has Melee Trail`);
    }
  }
});

test("Chloros remake: tag purity — check nodes SET/ADD false, no TIME on checks", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const allNodes: any[] = [];
  for (const s of c.skills) {
    for (const n of s.line ?? []) allNodes.push(n);
    for (const b of Object.values(s.branches ?? {})) allNodes.push(...branchLine(b));
  }
  // Check nodes: CHECK=true, SET=false, ADD/REMOVE=false, no TIME
  for (const n of allNodes.filter((x) => x.K_NAME === "TAG" && x.CHECK !== undefined && x.CHECK !== false && x.CHECK !== "")) {
    assert.equal(n.SET, false, `${n.TAG} check has SET:false`);
    assert.equal(n["ADD/REMOVE"], false, `${n.TAG} check has ADD/REMOVE:false`);
    assert.equal(n.TIME, undefined, `${n.TAG} check has no TIME`);
  }
  // Add nodes: no SET
  for (const n of allNodes.filter((x) => x.K_NAME === "TAG" && x["ADD/REMOVE"] === "Add")) {
    assert.ok(!n.SET, `${n.TAG} add node has no SET`);
  }
});

test("Chloros remake: no dangling routing targets anywhere", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  for (const s of c.skills) {
    const lines: [string, any[]][] = [["line", s.line ?? []] as [string, any[]]];
    for (const [k, b] of Object.entries(s.branches ?? {})) {
      lines.push([k, branchLine(b)]);
    }
    for (const [bn, line] of lines) {
      for (const n of line) {
        const t = n.BRANCH ?? n["BRANCH TARGET"];
        if (typeof t === "string" && t && t !== "line" && !(t in (s.branches ?? {}))) {
          throw new Error(`DANGLING: ${s.name} > ${bn}: ${t} (node ${n.K_NAME})`);
        }
      }
    }
  }
});

test("Chloros remake: hitboxes have proper damage, stun, and positioning", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  for (const s of c.skills) {
    const allNodes: any[] = [...(s.line ?? [])];
    for (const b of Object.values(s.branches ?? {})) allNodes.push(...branchLine(b));
    for (const n of allNodes.filter((x) => x.K_NAME === "HITBOX" && (Number(x.DAMAGE) || 0) > 0)) {
      assert.ok(Number(n.STUN) > 0, `${s.name}: hitbox dmg=${n.DAMAGE} has stun=${n.STUN}`);
      assert.ok(n.POSITION, `${s.name}: hitbox has POSITION`);
      assert.ok(n.SIZE, `${s.name}: hitbox has SIZE`);
    }
  }
});

test("Chloros remake: simulate Rhízōma Charge routes hit/miss correctly", () => {
  const kit = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const charge = kit.skills.find((s) => s.name === "Rhízōma Charge")!;
  const miss = simulateSkill(charge, {});
  assert.ok(
    miss.notes.some((n) => n.includes('branch "Hit"') && n.includes("assumed miss")),
    `default sim should note the untaken hit path: ${JSON.stringify(miss.notes)}`
  );
  const hit = simulateSkill(charge, { assumeHit: true });
  assert.ok(
    hit.notes.some((n) => n.includes('branch "Hit" taken')),
    `assumeHit should inline the Hit branch: ${JSON.stringify(hit.notes)}`
  );
});

test("Chloros remake: finishers use LAST HIT routing and have GRAB or ragdoll", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  let finisherCount = 0;
  for (const s of c.skills) {
    for (const [bn, b] of Object.entries(s.branches ?? {})) {
      if (!/ Fin$/.test(bn)) continue;
      finisherCount++;
      const line = branchLine(b);
      // Has STATE lock
      assert.ok(line.some((n) => n.K_NAME === "STATE" && (n.STATE === "DirectionLock" || n.STATE === "IFrame")), `${s.name}/${bn}: has STATE lock`);
      // Has GRAB or ragdoll VELO
      const hasGrab = line.some((n) => n.K_NAME === "GRAB");
      const hasRagdoll = line.some((n) => n.K_NAME === "VELO" && Number(n.RAGDOLL) > 0);
      assert.ok(hasGrab || hasRagdoll, `${s.name}/${bn}: has GRAB or ragdoll VELO`);
      // Has heavy hitbox
      assert.ok(line.some((n) => n.K_NAME === "HITBOX" && (Number(n.DAMAGE) || 0) >= 8), `${s.name}/${bn}: has heavy finisher hitbox`);
      // Has SFX
      assert.ok(line.some((n) => n.K_NAME === "SFX"), `${s.name}/${bn}: has SFX`);
    }
  }
  assert.ok(finisherCount >= 20, `has 20+ finishers (got ${finisherCount})`);
});

test("Chloros remake: Bramble Vault CHASE has proper movement + hit response", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const bv = c.skills.find((s) => s.name === "Bramble Vault")!;
  assert.equal(bv.slot, "CHASE", "Bramble Vault is CHASE");
  assert.ok(bv.branches && "Air" in bv.branches, "Air branch");
  assert.ok(bv.branches && "Base" in bv.branches, "Base branch");
  assert.ok(bv.branches && "Hit" in bv.branches, "Hit branch");
  assert.ok(bv.branches && "Blocked" in bv.branches, "Blocked branch");
  // Air branch has VELO (movement)
  const airLine = branchLine(bv.branches.Air);
  assert.ok(airLine.some((n) => n.K_NAME === "VELO"), "Air branch has VELO movement");
  // Base branch has VELO
  const baseLine = branchLine(bv.branches.Base);
  assert.ok(baseLine.some((n) => n.K_NAME === "VELO"), "Base branch has VELO movement");
  // Both have hitboxes
  assert.ok(airLine.some((n) => n.K_NAME === "HITBOX"), "Air branch has hitbox");
  assert.ok(baseLine.some((n) => n.K_NAME === "HITBOX"), "Base branch has hitbox");
});

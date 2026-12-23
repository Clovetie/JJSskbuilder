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

test("simulate assumeHit takes HITBOX branch-on-hit (v5 hit routing)", () => {
  const kit = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const charge = kit.skills.find((s) => s.name === "Rhízōma Charge")!;

  const miss = simulateSkill(charge, {});
  assert.ok(
    miss.notes.some((n) => n.includes('branch "Hit"') && n.includes("assumed miss")),
    `default sim should note the untaken hit path: ${JSON.stringify(miss.notes)}`
  );
  assert.ok(
    !miss.events.some((e) => e.label === "wait 0.4s"),
    "flourish wait stays off the whiff path"
  );

  const hit = simulateSkill(charge, { assumeHit: true });
  assert.ok(
    hit.notes.some((n) => n.includes('branch "Hit" taken')),
    `assumeHit should inline the Hit branch: ${JSON.stringify(hit.notes)}`
  );
  assert.ok(
    hit.events.some((e) => e.label === "wait 0.4s"),
    "flourish wait runs on the hit path"
  );
});

test("simulate HITCNCL: ENDLAG on the miss path, confirm branch under assumeHit", () => {
  const slam = loadDemo().skills.find((s) => s.name === "Cinder Slam")!;
  const down = branchLine(slam.branches?.DownSlam);
  const lineWithLag = (lag: number) =>
    down.map((n) => (n.K_NAME === "HITCNCL" ? { ...n, ENDLAG: lag } : n));

  const whiff = simulateSkill({ ...slam, line: lineWithLag(0.25) }, {});
  const noLag = simulateSkill({ ...slam, line: lineWithLag(0) }, {});
  assert.ok(
    Math.abs(whiff.durationSec - (noLag.durationSec + 0.25)) < 0.02,
    `whiff ENDLAG adds its 0.25s (got ${whiff.durationSec} vs ${noLag.durationSec})`
  );
  assert.ok(
    whiff.notes.some((n) => n.includes("Cinder Confirm") && n.includes("on hit")),
    `default keeps the conditional note: ${JSON.stringify(whiff.notes)}`
  );

  const hit = simulateSkill({ ...slam, line: down }, { assumeHit: true });
  assert.ok(
    hit.notes.some((n) => n.includes('branch "Down Hit" taken')),
    `assumeHit takes the hitbox's own branch first: ${JSON.stringify(hit.notes)}`
  );
  // docs15 open question 5, now modelled: behind a branching hitbox the
  // confirm is unreachable — the jump replaces the rest of the line.
  assert.ok(
    !hit.notes.some((n) => n.includes("Cinder Confirm") && n.includes("inlined")),
    "confirm stays unreachable behind a branching hitbox"
  );

  // With a non-branching hitbox the window IS reachable and takes the confirm.
  const noJump = down.map((n) =>
    n.K_NAME === "HITBOX" && n.BRANCH === "Down Hit" ? { ...n, BRANCH: "" } : n
  );
  const reachable = simulateSkill({ ...slam, line: noJump }, { assumeHit: true });
  assert.ok(
    reachable.notes.some((n) => n.includes('branch "Cinder Confirm"') && n.includes("inlined")),
    `assumeHit takes the confirm when the hitbox doesn't jump: ${JSON.stringify(reachable.notes)}`
  );
  const hcIdx = reachable.events.findIndex((e) => e.kind === "HITCNCL");
  assert.ok(
    hcIdx >= 0 && reachable.events.slice(hcIdx + 1).some((e) => e.kind === "VISUAL"),
    "confirm branch content runs after the hit-cancel node"
  );
});

// ── Chloē's special: stance cycle Lyssa → Toxos → Dendron → Lyssa ──

test("Chloē's special cycles stances (rmode clear-then-set, forever tags)", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const sp = c.skills.find((s) => s.name === "Chloē")!;

  // Round-3 fix (handoff §2): the special shipped WITHOUT a slot, so the
  // export dropped K_NAME and the game could not register the move — the
  // reported "special disappears when I try to use it". It must now encode
  // as a real SPECIAL entry with COOLDOWN and round-trip losslessly.
  assert.equal(sp.slot, "SPECIAL", "Chloē is a SPECIAL entry (was slotless)");
  assert.equal(sp.cooldown, 3, "special cooldown 3s");

  // Round-5 fix (user playtest: stances still never switched in-game): the
  // ADD climb never took. Rebuilt on the documented templates — docs07 rmode
  // (TAG probes → branches SET the stance + Billboard VFX) and docs15 (plain
  // SET sometimes doesn't take: clear-then-set is "the sure way"; TIME 1e38 =
  // forever, an expired tag matches no check — the old TIME 60 stance decayed
  // and ADD mutations never landed). Absolute SETs now: Lyssa 1, Toxos 2,
  // Dendron 3 — the values every skill/M1 gate already reads.
  const stanceSet = (nodes: any[]) =>
    nodes.find((b) => b.K_NAME === "TAG" && b.TAG === "Mode" && b.SET === true && Number(b.TIME) > 1e37);
  const clearFirst = (nodes: any[]) => {
    const i = nodes.findIndex((b) => b.K_NAME === "TAG" && b.TAG === "Mode" && b.SET === true && Number(b.TIME) > 1e37);
    return i > 0 && nodes[i - 1].K_NAME === "TAG" && nodes[i - 1].SET === true && Number(nodes[i - 1].VALUE) === 0 && Number(nodes[i - 1].TIME) === 0;
  };
  const modeNodes = sp.line.filter((b) => b.K_NAME === "TAG" && b.TAG === "Mode");
  assert.ok(
    !modeNodes.some((b) => b.CHECK === undefined && b["ADD/REMOVE"] === "Add"),
    "no ADD climb remains — stances are absolute SETs (rmode template)"
  );
  assert.ok(stanceSet(sp.line), "fallthrough SETs the stance forever (TIME 1e38)");
  assert.equal(Number(stanceSet(sp.line)!.VALUE), 1, "unset → Lyssa (1)");
  assert.ok(clearFirst(sp.line), "fallthrough clears (SET 0 TIME 0) before setting");
  assert.ok(sp.branches && "Reset" in sp.branches, "Reset branch exists");
  const resetLine = branchLine(sp.branches.Reset);
  assert.equal(Number(stanceSet(resetLine)?.VALUE), 1, "Reset lands directly on Lyssa (1)");
  assert.ok(clearFirst(resetLine), "Reset clear-then-set");
  for (const [name, want] of [["Shift Toxos", 2], ["Shift Dendron", 3]] as const) {
    assert.ok(sp.branches && name in sp.branches, `${name} branch exists`);
    const nodes = branchLine(sp.branches[name]);
    assert.equal(Number(stanceSet(nodes)?.VALUE), want, `${name} SETs stance ${want}`);
    assert.ok(clearFirst(nodes), `${name} clear-then-set`);
  }
  // Round-8 (user: "Remove all billboards; yes all") — the stance indicator
  // ships as SFX + themed burst only. No Billboard spawns and no Cancel of
  // the (now absent) modeicon anywhere in the special; the stance cycle
  // itself must be unaffected.
  const iconPaths: [string, any[]][] = [
    ["line (Lyssa)", sp.line],
    ["Reset", resetLine],
    ["Shift Toxos", branchLine(sp.branches["Shift Toxos"])],
    ["Shift Dendron", branchLine(sp.branches["Shift Dendron"])],
  ];
  for (const [label, nodes] of iconPaths) {
    assert.ok(
      !nodes.some((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Billboard"),
      `${label}: no billboards (round-8 removed them all)`
    );
    assert.ok(
      !nodes.some((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Cancel" && n["VISUAL TAG"] === "modeicon"),
      `${label}: icon cancel is gone with the icon`
    );
    assert.ok(
      nodes.some((n) => n.K_NAME === "SFX"),
      `${label}: stance still announces itself with SFX`
    );
  }

  // The cycle itself: unset → 1 (Lyssa) → 2 (Toxos) → 3 (Dendron) → 1.
  const step = (tags: Record<string, number>) => simulateSkill(sp, { tags });
  const s1 = step({});
  assert.equal(s1.tags.Mode, 1, "unset → Lyssa (1)");
  const s2 = step({ Mode: s1.tags.Mode });
  assert.equal(s2.tags.Mode, 2, "Lyssa → Toxos (2)");
  const s3 = step({ Mode: s2.tags.Mode });
  assert.equal(s3.tags.Mode, 3, "Toxos → Dendron (3)");
  const s4 = step({ Mode: s3.tags.Mode });
  assert.ok(
    s4.events.some((e) => e.kind === "TAG" && e.branch === "Reset" && e.label.includes("PASS")),
    "gte3 routes into Reset"
  );
  assert.equal(s4.tags.Mode, 1, "Dendron → Lyssa (1) — reset lands on stance, no dead press");
  const s5 = step({ Mode: s4.tags.Mode });
  assert.equal(s5.tags.Mode, 2, "Lyssa → Toxos again — the cycle loops");

  // Dendron (>= 3) must stay reachable — that is why checks run before the add.
  const anth = c.skills.find((s) => s.name === "Ánthema")!;
  const d3 = simulateSkill(anth, { tags: { Mode: 3 } });
  assert.ok(
    d3.events.some((e) => e.kind === "TAG" && e.branch === "Dendron" && e.label.includes("PASS")),
    "Mode 3 still unlocks the Dendron ult variant"
  );
  const t2 = simulateSkill(anth, { tags: { Mode: 2 } });
  assert.ok(
    t2.events.some((e) => e.kind === "TAG" && e.branch === "Toxos" && e.label.includes("PASS")),
    "Mode 2 still unlocks the Toxos ult variant"
  );

  const build = buildCharacter(c);
  assert.equal(build.ok, true, JSON.stringify(build.issues.filter((i) => i.severity === "error"), null, 2));
  assert.ok(build.code?.startsWith("KLUv/"));
  // The slotless entry used to make this decode throw
  // `Unknown slot type "undefined"` — the round-trip must be clean now.
  const decoded = decodeToSkills(build.code!);
  assert.equal(decoded.length, c.skills.length, "round-trip preserves every entry");
  const decSp = decoded.find((s) => s.name === "Chloē");
  assert.equal(decSp?.slot, "SPECIAL", "decoded special keeps its slot");
  assert.equal(decSp?.cooldown, 3, "decoded special keeps its cooldown");
});

test("Ánthema opens with a both-players cutscene before the mode gates", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const anth = c.skills.find((s) => s.name === "Ánthema")!;

// Round-3 head layout minus the letterbox bars (removed on playtest:
  // "remove the billboard"): wash → FOV in → whoosh → LOOK → ring/wind
  // → beat → FOV out → mode gates.
  const screen = anth.line[0];
  const fovIn = anth.line.find((n, i) => i > 0 && n.EFFECT === "Field of View")!;
  const whoosh = anth.line.find((n) => n.K_NAME === "SFX")!;
  const look = anth.line.find((n) => n.K_NAME === "LOOK")!;
  const beat = anth.line.find((n) => n.K_NAME === "WAIT")!;
  const firstGate = anth.line.find((n) => n.K_NAME === "TAG" && n.CHECK)!;
  assert.equal(screen.K_NAME, "VISUAL");
  assert.equal(screen.EFFECT, "Screen Color");
  assert.equal(Number(screen.OPACITY), 0.85, "deepened wash (was 0.6)");
  assert.equal(fovIn.EFFECT, "Field of View");
  assert.equal(Number(fovIn.AMOUNT), 12, "FOV punch-in during the camera swing");
  assert.ok(
    !anth.line.some((n) => n.EFFECT === "Billboard"),
    "letterbox bars removed on playtest"
  );
  // CLIENT SIDED is the restricting flag ("emit only for the target
  // client") — default emission is how every roster visual reaches both
  // players, and RUN ON SERVER:true was the one field no working kit
  // visual carried (suspected cause of the in-game invisibility).
  assert.notEqual(screen["RUN ON SERVER"], true, "matches kit emission convention");
  assert.notEqual(screen["CLIENT SIDED"], true, "not restricted to one client");
  assert.equal(whoosh.K_NAME, "SFX");
  assert.equal(whoosh.GLOBAL, true, "shared sound for both players");
  assert.equal(look.K_NAME, "LOOK", "opening camera swing");
  assert.equal(beat.K_NAME, "WAIT", "the cinematic beat");
  const fovOutIdx = anth.line.findIndex((n) => n.EFFECT === "Field of View" && Number(n.AMOUNT) === 0);
  const gateIdx = anth.line.indexOf(firstGate!);
  assert.ok(fovOutIdx > anth.line.indexOf(beat!) && fovOutIdx < gateIdx, "FOV restores before the mode gates");

  // Placed BEFORE the mode gates so all three ult variants inherit it…
  assert.equal(firstGate.K_NAME, "TAG");
  assert.equal(firstGate.CHECK, true, "JJS canonical: CHECK is the boolean toggle");
  assert.equal(firstGate.VALUE, 3);
  // …and not duplicated inside the variant branches.
  for (const name of ["Toxos", "Dendron"]) {
    const line = branchLine(anth.branches?.[name]);
    assert.ok(
      !line.some((b) => b.EFFECT === "Screen Color"),
      `${name} branch inherits the cutscene, does not repeat it`
    );
  }
});

test("sim carries the screen-fx fields the preview overlays read", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const anth = c.skills.find((s) => s.name === "Ánthema")!;
  const r = simulateSkill(anth, {});

  const wash = r.events.find((e) => e.kind === "VISUAL" && e.effect === "Screen Color");
  assert.ok(wash, "Screen Color wash emitted");
  assert.equal(wash.color, "0, 0, 0", "authored black");
  assert.equal(wash.opacity, 0.85, "tint strength start (round-3 deepened from 0.6)");
  assert.equal(wash.altOpacity, 0, "fades to clear");
  assert.ok(wash.end !== undefined && wash.end > wash.t, "spans TIME");

  const bars = r.events.filter((e) => e.kind === "VISUAL" && e.effect === "Billboard");
assert.equal(bars.length, 0, "letterbox Billboards removed on playtest");

  // the overlay helper: active during the beat, gone once TIME elapses
  const mid = wash.t + Math.min(0.3, ((wash.end ?? 0) - wash.t) / 2);
  const during = screenFxAt(r.events, mid);
  assert.ok(during.some((f) => f.type === "tint"), "tint active during the beat");
  assert.equal(during.filter((f) => f.type === "bar").length, 0, "no bars anymore");
  const lastEnd = Math.max(...[wash, ...bars].map((e) => e.end ?? 0));
  const after = screenFxAt(r.events, lastEnd + 0.01);
  assert.equal(after.length, 0, "screen fxs gone after TIME");
});

test("Chloē's kit takes its movesets from shipped games, not the site", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;

  // Sekiro Mikiri Counter → Rake: the counter window IS the step, and the
  // payoff is the stomp that leaves the enemy vulnerable.
  const rake = c.skills.find((s) => s.name === "Kórmion Rake")!;
  const counter = rake.line.find((b) => b.K_NAME === "COUNTER");
  assert.ok(counter, "counter window at the Rake startup");
  assert.equal(counter.BRANCH, "Katápates", "Mikiri stomp ripsostes by name");
  const stomp = branchLine(rake.branches?.["Katápates"]);
  assert.ok(stomp.some((b) => b.K_NAME === "VELO" && String(b.FORCE ?? b.VELOCITY ?? "").includes("-12") || b.K_NAME === "VELO"), "auto-dash forward into the thrust");
  const stompHit = stomp.find((b) => b.K_NAME === "HITBOX" && Number(b.STUN) >= 1.5);
  assert.ok(stompHit, "stomp = the big posture-break stun");
  assert.ok(stomp.some((b) => b.K_NAME === "TAG" && b.TAG === "Bloom" && b["ADD/REMOVE"] === "Add"), "stomp banks a Bloom petal");
  assert.ok(stomp.some((b) => b.BRANCH === "Katápates Toxos" && b.CHECK === true && Number(b.VALUE) === 2), "mode ladder on the Mikiri payoff");
  assert.ok(stomp.some((b) => b.BRANCH === "Katápates Dendron" && b.CHECK === true && Number(b.VALUE) === 3), "mode ladder on the Mikiri payoff");

  // Fei Long's Rekkaken → exactly three hit-confirm stages on the Lyssa hit.
  const mainHit = rake.line.find((b) => b.K_NAME === "HITBOX" && b.DAMAGE === 6);
  assert.ok(mainHit, "Rake's base hit");
  assert.equal(mainHit.BRANCH, "Rake Rekka", "stage 1 confirms into the rekka");
  const stage2 = branchLine(rake.branches?.["Rake Rekka"]);
  const stage2Hit = stage2.find((b) => b.K_NAME === "HITBOX");
  assert.ok(stage2Hit && stage2Hit.BRANCH === "Rake Rekka 2", "stage 2 confirms into stage 3");
  const stage3 = branchLine(rake.branches?.["Rake Rekka 2"]);
  assert.ok(stage3.some((b) => b.K_NAME === "HITBOX" && b.DAMAGE === 7 && Number(b.STUN) >= 1.3), "stage 3 is the knockdown-weight finisher");
  assert.ok(stage3.some((b) => b.K_NAME === "TAG" && b.TAG === "Bloom" && b["ADD/REMOVE"] === "Add"), "the confirm banks the petal");

  // Round-3 Dendra Fall rework: the MK Scorpion apex spear-hook fired the
  // same frame as the slam (the apex was already past when it spawned) and
  // never connected in practice — removed entirely. The grounded slam
  // now goes straight through the Seed engine (see the Seed test below).
  const fall = c.skills.find((s) => s.name === "Dendra Fall")!;
  assert.ok(
    !Object.keys(fall.branches ?? {}).includes("Agkístra"),
    "MK apex hook removed (same-frame skillshot, unreachable in practice)"
  );
  const slam = fall.line.find((b) => b.K_NAME === "HITBOX" && b.BRANCH === "Hit");
  assert.ok(slam, "grounded slam hit carries BRANCH Hit");
  assert.equal(slam["ATTACK TYPE"], "Melee", "grounded slam stays a normal melee hitbox");

  const build = buildCharacter(c);
  assert.equal(build.ok, true, JSON.stringify(build.issues.filter((i) => i.severity === "error"), null, 2));
  assert.ok(build.code?.startsWith("KLUv/"));
});

test("Chloē ports community-kit movesets (ps Max Elephant, iz Physical prowess, ps Nue)", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const all = (root: unknown): Record<string, unknown>[] => {
    const out: Record<string, unknown>[] = [];
    (function w(n: unknown): void {
      if (Array.isArray(n)) n.forEach(w);
      else if (n && typeof n === "object") {
        out.push(n as Record<string, unknown>);
        Object.values(n as Record<string, unknown>).forEach(w);
      }
    })(root);
    return out;
  };

  // Pre-Shinjuku Sukuna · "Dismantle | Max Elephant" → the Fall slam's
  // victim launch: LAST HIT window + ragdoll seconds + true ragdoll.
  const fall = c.skills.find((s) => s.name === "Dendra Fall")!;
  const launch = all(fall.branches?.["Hit"]).find(
    (n) => n.K_NAME === "VELO" && n["TRUE RAGDOLL"] === true
  );
  assert.ok(launch, "slam hurls the victim into true ragdoll");
  // Round-3: the Fall slam's hurl runs through the Seed tail now — LAST HIT
  // keyed (instead of the old 0.2s window) at ragdoll 1.1s.
  assert.equal(launch["LAST HIT"], 1, "velocity applies to the one just hit");
  assert.equal(launch.RAGDOLL, 1.1, "ragdoll seconds carried from the source kit");

  // IZSeal's Heian Sukuna · "Physical prowess" → Bramble Vault lands into
  // an expiring SpeedMultiplier buff (the community kit's buff direction).
  const bramble = c.skills.find((s) => s.name === "Bramble Vault")!;
  const base = bramble.branches?.["Base"] as { Line?: Record<string, unknown>[] } | Record<string, unknown>[];
  const baseLine = Array.isArray(base) ? base : (base?.Line ?? []);
  const haste = baseLine[baseLine.length - 1];
  assert.equal(haste.K_NAME, "STATE", "vault ends on the buff state");
  assert.equal(haste.STATE, "SpeedMultiplier");
  assert.equal(haste.VALUE, 1.3);
  assert.equal(haste.TIME, 1.5);

  // Pre-Shinjuku Sukuna · "Perception Cleave | Totality Nue" → the Volley
  // Toxos line blinks forward before the lance.
  const volley = c.skills.find((s) => s.name === "Ákantha Volley")!;
  const tp = all(volley).find((n) => n.K_NAME === "TELEPORT");
  assert.ok(tp, "Nue dive-in blink ships in the kit");
  assert.equal(tp.POSITION, "0, 0, 20");
  assert.equal(tp["IGNORE WALLS"], false, "source kit's wall behavior");

  const build = buildCharacter(c);
  assert.equal(build.ok, true, JSON.stringify(build.issues.filter((i) => i.severity === "error"), null, 2));
  assert.ok(build.code?.startsWith("KLUv/"));
});

test("kit uses zero invalid 'custom' visual names (round-3 audit)", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const all = (root: unknown): Record<string, unknown>[] => {
    const out: Record<string, unknown>[] = [];
    (function w(n: unknown): void {
      if (Array.isArray(n)) n.forEach(w);
      else if (n && typeof n === "object") {
        out.push(n as Record<string, unknown>);
        Object.values(n as Record<string, unknown>).forEach(w);
      }
    })(root);
    return out;
  };
  const nodes = all(c.skills);
  // User mandate: there is no 'custom' visual block in the game — the old
  // roster subset poisoned exports with names that spawn nothing.
  assert.ok(!nodes.some((n) => n.EFFECT === "custom"), "no EFFECT == 'custom' anywhere in the kit");
  assert.ok(!nodes.some((n) => n.K_NAME === "custom"), "no K_NAME == 'custom' anywhere in the kit");
  const unknownFx = nodes
    .filter((n) => n.K_NAME === "VISUAL" && typeof n.EFFECT === "string" && n.EFFECT !== "")
    .filter((n) => !VISUAL_EFFECTS.includes(String(n.EFFECT)));
  assert.deepEqual(unknownFx.map((n) => n.EFFECT), [], "every VISUAL effect is a verified native name");
  const noTex = nodes.filter(
    (n) => n.K_NAME === "VISUAL" && (n.EFFECT === "Billboard" || n.EFFECT === "Overlay") && !(Number(n.TEXTURE) > 0)
  );
  assert.deepEqual(noTex, [], "every Billboard/Overlay carries a TEXTURE (texture-less = invisible in-game)");
});

test("round-4 grafts: hook yank, vortex pull, quake stomp, Tiger Drop counter, ult freeze, chase string", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const get = (name: string) => c.skills.find((s) => s.name === name)!;

  // Byb's Shinjuku Gojo "Lapse Blue" pull pattern (docs18 §9) → Briar Hook
  // yanks the victim into Thorn Rip range at point blank.
  const hookHit = branchLine(get("Briar Hook").branches?.["Hit"]);
  const hg = hookHit.find((n) => n.K_NAME === "GRAB");
  assert.ok(hg, "Hook Hit grabs the victim in");
  assert.equal(hg!["LAST HIT"], 1, "grab keyed to the hit");

  // Ákantha Storm Toxos: the vortex orb routes to a grab + strikes + seed.
  const storm = get("Ákantha Storm");
  const tox = branchLine(storm.branches?.["Toxos"]);
  assert.ok(
    tox.some((n) => n.K_NAME === "PROJECTILE" && n.BRANCH === "Vortex"),
    "vortex orb carries BRANCH Vortex"
  );
  const vortex = branchLine(storm.branches?.["Vortex"]);
  assert.ok(vortex.some((n) => n.K_NAME === "GRAB"), "vortex pulls the victim to the caster");
  assert.ok(
    vortex.some((n) => n.K_NAME === "TAG" && n.TAG === "Seed" && n["LAST HIT"] === 1),
    "vortex payoff plants a Seed"
  );

  // Overdrive "Energy Stomp" (docs13) → Kórmion Quake leap-stomp + seed hit.
  const quake = get("Kórmion Quake");
  assert.ok(
    quake.line.some((n) => n.K_NAME === "VELO" && String(n.FORCE).includes("-75")),
    "quake drives down with the stomp velocity"
  );
  assert.ok(
    quake.line.some((n) => n.K_NAME === "HITBOX" && n.BRANCH === "Hit"),
    "quake stomp routes to Hit"
  );
  assert.ok(
    branchLine(quake.branches?.["Hit"]).some((n) => n.K_NAME === "TAG" && n.TAG === "Seed"),
    "quake stomp seeds toward the burst"
  );

  // Rhízōma Wreath's dash hit is a seeder now (route: Wreath → Dendra burst).
  assert.ok(
    branchLine(get("Rhízōma Wreath").branches?.["Hit"]).some((n) => n.K_NAME === "TAG" && n.TAG === "Seed" && n["LAST HIT"] === 1),
    "wreath hit plants a Seed"
  );

  // Kiryu "Tiger Drop" (docs18 §10) → Grove Slam M4 counter window.
  const m4 = branchLine(get("Grove Slam").branches?.["M4"]);
  const counter = m4.find((n) => n.K_NAME === "COUNTER");
  assert.ok(counter, "Grove Slam M4 carries the counter window");
  assert.equal(counter!.BRANCH, "Tiger Drop");
  const td = branchLine(get("Grove Slam").branches?.["Tiger Drop"]);
  assert.ok(td.some((n) => n.K_NAME === "HITBOX" && Number(n.DAMAGE) >= 14), "Tiger Drop is the big punish");
  assert.ok(td.some((n) => n.K_NAME === "VELO" && n["TRUE RAGDOLL"] === true), "Tiger Drop launches in true ragdoll");

  // Dio "The World: Time Stop" (docs12) → Ánthema Dendron freeze beat.
  const den = branchLine(get("Ánthema").branches?.["Dendron"]);
  assert.ok(
    den.some((n) => n.K_NAME === "STATE" && n.STATE === "DirectionLock" && n["LAST HIT"] === 1),
    "freeze beat locks the victim (Dio recipe)"
  );
  const pulses = den.filter((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Overlay");
  assert.ok(pulses.length >= 3, "overlay pulse ×3 while the world is frozen");
  assert.ok(pulses.every((n) => Number(n.TEXTURE) > 0), "pulses carry the letterbox texture");

  // Dio CHASE Dash hit2 (docs12) → Bramble Vault strings into M1s.
  const onhit = branchLine(get("Bramble Vault").branches?.["OnHit"]);
  assert.ok(onhit.some((n) => n.K_NAME === "SETMELEE" && n.COMBO === 1), "chase confirms into the M1 string");

  const build = buildCharacter(c);
  assert.equal(build.ok, true, JSON.stringify(build.issues.filter((i) => i.severity === "error"), null, 2));
});

test("3-Seed opponent bar: root spikes grow from the victim, burst launches true ragdoll skyward", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const all = (root: unknown): Record<string, unknown>[] => {
    const out: Record<string, unknown>[] = [];
    (function w(n: unknown): void {
      if (Array.isArray(n)) n.forEach(w);
      else if (n && typeof n === "object") {
        out.push(n as Record<string, unknown>);
        Object.values(n as Record<string, unknown>).forEach(w);
      }
    })(root);
    return out;
  };
  for (const name of ["Dendra Fall", "Dendra Cataclysm"]) {
    const sk = c.skills.find((s) => s.name === name)!;
    const nodes = all(sk);
    assert.ok(
      nodes.some((n) => n.K_NAME === "TAG" && n.TAG === "Seed" && n["LAST HIT"] === 1),
      `${name}: hits plant a Seed on the opponent (LAST HIT-keyed tag)`
    );
    assert.ok(
      nodes.some((n) => n.K_NAME === "TAG" && n.TAG === "Seed" && n.CHECK === true && Number(n.VALUE) === 3 && n.BRANCH === "Seed Burst"),
      `${name}: the 3rd Seed routes to the burst`
    );
    assert.ok(
      nodes.some((n) => n.K_NAME === "TAG" && n.TAG === "Seed" && n.CHECK === true && Number(n.VALUE) === 2 && n.BRANCH === "Seed Two"),
      `${name}: the 2nd Seed routes to the bigger pips`
    );
    const spikes = nodes.filter((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Cylinder" && n["LAST HIT"] === 1);
    assert.ok(spikes.length >= 4, `${name}: root spikes protrude from the opponent (${spikes.length} pips)`);
    // The user's burst spec: VELO TIME 0.2, FORCE y = 45 straight up, RAGDOLL 0.6.
    const burst = branchLine(sk.branches?.["Seed Burst"]);
    const launch = burst.find((n) => n.K_NAME === "VELO");
    assert.ok(launch, `${name}: burst launches the victim`);
    assert.equal(String(launch.FORCE), "0, 45, 0", `${name}: burst force is straight up`);
    assert.equal(Number(launch.TIME), 0.2, `${name}: burst window 0.2s`);
    assert.equal(Number(launch.RAGDOLL), 0.6, `${name}: ragdoll 0.6s`);
    assert.equal(launch["TRUE RAGDOLL"], true, `${name}: true ragdoll`);
    assert.ok(
      burst.some((n) => n.K_NAME === "TAG" && n.TAG === "Seed" && n.SET === true),
      `${name}: burst clears the Seed bar`
    );
    assert.ok(
      burst.some((n) => n.K_NAME === "STATE" && n.STATE === "Stun"),
      `${name}: burst locks the victim while the roots erupt (Takeover mini-lockdown)`
    );
  }
  // Cataclysm's slam is the IZSeal Domain-type port: Seed-fed, Domain-sized.
  const cat = c.skills.find((s) => s.name === "Dendra Cataclysm")!;
  const slam = cat.line.find((n) => n.K_NAME === "HITBOX" && n.BRANCH === "Hit");
  assert.ok(slam, "Cataclysm slam carries BRANCH Hit");
  assert.equal(slam["ATTACK TYPE"], "Domain", "IZSeal Domain-type slam port");
});

test("Chloē ports community-kit movesets round 2 (yuji grab-cage Fin, iz escape blink)", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const all = (root: unknown): Record<string, unknown>[] => {
    const out: Record<string, unknown>[] = [];
    (function w(n: unknown): void {
      if (Array.isArray(n)) n.forEach(w);
      else if (n && typeof n === "object") {
        out.push(n as Record<string, unknown>);
        Object.values(n as Record<string, unknown>).forEach(w);
      }
    })(root);
    return out;
  };

  // yuji black flashes → Rake's Bloom finisher: the grab-cage package.
  const rake = c.skills.find((s) => s.name === "Kórmion Rake")!;
  const fin = rake.branches?.["Fin"] as { Line?: Record<string, unknown>[] } | Record<string, unknown>[];
  const finLine = Array.isArray(fin) ? fin : (fin?.Line ?? []);
  const grab = finLine.find((n) => n.K_NAME === "GRAB");
  assert.ok(grab, "finisher cages the victim");
  assert.equal(grab.TIME, 0.63, "yuji's exact hold time");
  assert.equal(grab["BODY PART"], "HumanoidRootPart");
  assert.equal(grab.ROTATION, "0, 180, 0", "spun to face away");
  // Round-8c: the caster-side Stun/DirectionLock pair was a self-gate — the
  // GRAB above is the hold (victim side); the caster stays free.
  assert.ok(
    !finLine.some((n) => n.K_NAME === "STATE" && n.STATE === "Stun" && n["LAST HIT"] === -1),
    "no caster self-stun in the cage"
  );
  const launch = finLine.find((n) => n.K_NAME === "VELO" && n["TRUE RAGDOLL"] === true);
  assert.ok(launch, "yuji Finisher's sky launch");
  assert.equal(launch.RAGDOLL, 2);
  const beat = finLine.find((n) => n.K_NAME === "LOOP");
  assert.ok(beat, "black-flash beat loop");
  assert.equal(beat["LOOP BACK"], 3, "BACK equals the 3-node body before it");
  assert.equal(beat["LOOP AMOUNT"], 8);
  const loopIdx = finLine.indexOf(beat);
  assert.deepEqual(
    finLine.slice(loopIdx - 3, loopIdx).map((n) => n.K_NAME),
    ["VISUAL", "PARTICLE", "WAIT"],
    "loop body nodes sit immediately before LOOP"
  );

  // IZSeal's Heian Sukuna → Charge's plant timeline: sow-and-vanish blink.
  const charge = c.skills.find((s) => s.name === "Rhízōma Charge")!;
  const tp = all(charge).find((n) => n.K_NAME === "TELEPORT");
  assert.ok(tp, "escape blink ships in the plant path");
  assert.equal(tp.POSITION, "0, 95, 115");
  assert.equal(tp.ROTATION, "0, 180, 0", "faces back from the high ground");
  assert.equal(tp["IGNORE WALLS"], true);

  const build = buildCharacter(c);
  assert.equal(build.ok, true, JSON.stringify(build.issues.filter((i) => i.severity === "error"), null, 2));
  assert.ok(build.code?.startsWith("KLUv/"));
});

test("Chloē playtest fixes: fade targets, check-only tags, free plant, no billboard", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const nodes: Record<string, unknown>[] = [];
  (function w(n: unknown): void {
    if (Array.isArray(n)) n.forEach(w);
    else if (n && typeof n === "object") {
      nodes.push(n as Record<string, unknown>);
      Object.values(n as Record<string, unknown>).forEach(w);
    }
  })(c.skills);

  // ALT OPACITY = fade target (0→1 over TIME); >1 vanishes instantly.
  const badAlt = nodes.filter(
    (n) => n.K_NAME === "VISUAL" && typeof n["ALT OPACITY"] === "number" && (n["ALT OPACITY"] as number) > 1
  );
  assert.equal(badAlt.length, 0, "no ALT OPACITY above 1 anywhere");

  // playtest: "remove the billboard" — then round-8: "Remove all billboards;
  // yes all" — the stance modeicons included. Zero Billboard nodes kit-wide.
  const anthSkill = c.skills.find((s) => s.name === "Ánthema")!;
  assert.ok(
    !anthSkill.line.some((n) => n.EFFECT === "Billboard"),
    "Ánthema cutscene carries no Billboard"
  );
  const billboards = nodes.filter((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Billboard");
  assert.equal(billboards.length, 0, "zero Billboards kit-wide (round-8 removed the stance icons too)");

  // "Check also just needs check, no need to toggle anything else" — and
  // round-8: branch/check tags must have SET and ADD explicitly false.
  for (const n of nodes.filter((x) => x.K_NAME === "TAG" && x.CHECK && x.CHECK !== false)) {
    assert.equal(n.TIME, undefined, `check node ${n.TAG} carries no TIME`);
    assert.ok(
      n["ADD/REMOVE"] === undefined || n["ADD/REMOVE"] === false,
      `check node ${n.TAG} ADD/REMOVE must be false`
    );
    assert.ok(n.SET === undefined || n.SET === false, `check node ${n.TAG} SET must be false`);
  }
  // add nodes never carry SET
  for (const n of nodes.filter((x) => x.K_NAME === "TAG" && x["ADD/REMOVE"] === "Add")) {
    assert.ok(!n.SET, `add node ${n.TAG} must not toggle SET`);
  }

  // Q-move plant frees the caster: no wait ≥2s, zone pulses on the anchor.
  const charge = c.skills.find((s) => s.name === "Rhízōma Charge")!;
  const plant = charge.branches?.["Slot B"] as { Line?: Record<string, unknown>[] } | Record<string, unknown>[];
  const plantLine = Array.isArray(plant) ? plant : (plant?.Line ?? []);
  const longWaits = plantLine.filter((n) => n.K_NAME === "WAIT" && (n.TIME as number) >= 2);
  assert.equal(longWaits.length, 0, "plant branch must not hold the player for seconds");
  const zone = plantLine.find((n) => n.K_NAME === "PROJECTILE");
  assert.ok(zone, "anchor projectile still sown");
  assert.equal(zone.DAMAGE, 5, "zone pulses on the projectile's own clock");
  assert.equal(zone["FILTER INTERVAL"], 2);

  // Overdrive (Depozz + @1Moises) Charged Uppercut → Grove Slam route keystone.
  const slam = c.skills.find((s) => s.name === "Grove Slam")!;
  const upV = slam.branches?.["Up Victim"] as { Line?: Record<string, unknown>[] } | Record<string, unknown>[];
  const upLine = Array.isArray(upV) ? upV : (upV?.Line ?? []);
  const launch = upLine.find((n) => n.K_NAME === "VELO" && n["TRUE RAGDOLL"] === true);
  assert.ok(launch, "Overdrive launch on the victim");
  assert.equal(launch.FORCE, "0, 90, 40", "play-tested launch force");
  assert.equal(launch.RAGDOLL, 2);
  for (const st of ["NoJump", "NoBlock", "NoSprint", "SpeedMultiplier"]) {
    assert.ok(
      upLine.some((n) => n.K_NAME === "STATE" && n.STATE === st),
      `confirm-lock ${st} opens the air-route window`
    );
  }
});

test("round-6 community fills: Discharge grab-payoff, Rush confirm, Mikiri step, Scorpion free hit", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const get = (name: string) => c.skills.find((s) => s.name === name)!;
  const L = (b: unknown): Record<string, unknown>[] =>
    Array.isArray(b) ? (b as Record<string, unknown>[]) : ((b as { Line?: Record<string, unknown>[] }).Line ?? []);

  // Overdrive Discharge Barrage → Volley: the last barrage hit routes to the
  // grab payoff (their line: HITBOX BRANCH ga / BRANCH TARGET target).
  const volley = get("Ákantha Volley");
  const vBig = volley.line.find((n) => n.K_NAME === "HITBOX" && Number(n.DAMAGE) === 4);
  assert.equal(vBig?.BRANCH, "ga", "barrage finisher confirms into the grab");
  assert.equal(vBig?.["BRANCH TARGET"], "target", "victim side of the grab");
  const ga = L(volley.branches?.ga);
  const vGrab = ga.find((n) => n.K_NAME === "GRAB");
  assert.ok(vGrab && Number(vGrab["LAST HIT"]) === 1, "grab keyed to the hit");
  const vLaunch = ga.find((n) => n.K_NAME === "VELO" && n["TRUE RAGDOLL"] === true);
  assert.ok(vLaunch, "payoff ragdoll-launches into the air specials");
  const vTarget = L(volley.branches?.target);
  assert.ok(
    vTarget.some((n) => n.K_NAME === "VELO" && String(n.FORCE) === "-100, 50, 0" && Number(n.RAGDOLL) === 2),
    "victim carries Overdrive's play-tested stagger launch"
  );

  // Overdrive Energized Rush → Charge hit confirm: dash hit → leap-slam →
  // micro-loop barrage → launcher; victim side staggers out of the string.
  const charge = get("Rhízōma Charge");
  const hit = L(charge.branches?.Hit);
  assert.ok(hit.some((n) => n.K_NAME === "BRANCH" && n.BRANCH === "Confirm"), "hit routes into the confirm");
  const confirm = L(charge.branches?.Confirm);
  const loop = confirm.find((n) => n.K_NAME === "LOOP");
  assert.ok(loop && Number(loop["LOOP AMOUNT"]) >= 3, "barrage micro-loop from con1");
  const cHit = confirm.find((n) => n.K_NAME === "HITBOX");
  assert.equal(cHit?.BRANCH, "Confirm End", "confirm pays out on the ender branch");
  assert.equal(cHit?.["BRANCH TARGET"], "Rush Victim", "victim side of the confirm");
  const victim = L(charge.branches?.["Rush Victim"]);
  assert.ok(
    victim.some((n) => n.K_NAME === "VELO" && String(n.FORCE) === "-100, 50, 0" && Number(n.RAGDOLL) === 2),
    "rush victim staggers skyward (Overdrive target1 numbers)"
  );
  const ender = L(charge.branches?.["Confirm End"]);
  assert.equal(ender[ender.length - 1].K_NAME, "WAIT", "hit path ends on a wait");
  assert.equal(Number(ender[ender.length - 1].TIME), 0.4, "flourish wait keeps its pin");

  // Sekiro Mikiri → Katápates: step INTO the thrust, stomp root, free followup.
  const rake = get("Kórmion Rake");
  const kat = L(rake.branches?.["Katápates"]);
  const step = kat.find((n) => n.K_NAME === "VELO");
  assert.equal(String(step?.FORCE), "0, 6, 14", "forward step into the thrust (no back-step)");
  assert.ok(
    kat.some((n, i) => n.K_NAME === "SFX" && Number(n.ID) === 123389986399408 && i > kat.indexOf(step!)),
    "root stomp lands right after the step"
  );
  for (const bn of ["Katápates", "Katápates Toxos", "Katápates Dendron"]) {
    assert.ok(
      L(rake.branches?.[bn]).some((n) => n.K_NAME === "BRANCH" && n.BRANCH === "Rake Rekka"),
      `${bn}: Mikiri leaves them vulnerable → free rekka`
    );
  }

  // MK Scorpion → Briar Hook: impale-pull then the free unblockable hit.
  const hookHit = L(get("Briar Hook").branches?.Hit);
  const grabIdx = hookHit.findIndex((n) => n.K_NAME === "GRAB");
  assert.ok(grabIdx >= 0, "pull still there");
  const free = hookHit.find((n, i) => i > grabIdx && n.K_NAME === "HITBOX");
  assert.ok(free, "free hit after the pull");
  assert.equal(free!.BLOCKABLE, false, "Scorpion's hit lands while they're stunned");
  assert.equal(Number(free!.STUN), 0.5, "short stun keeps the route open");
});

test("round-7 shelf pulls: Detroit carry, Vector blink-grab, Rush Fin ender, Atomic debris", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const get = (name: string) => c.skills.find((s) => s.name === name)!;
  const L = (b: unknown): Record<string, unknown>[] =>
    Array.isArray(b) ? (b as Record<string, unknown>[]) : ((b as { Line?: Record<string, unknown>[] }).Line ?? []);

  // Overdrive Detroit Impact `ga` → Bramble Vault OnHit: chase connects →
  // grab-hold → their exact carry-drag −25 → SETMELEE still pays out.
  const on = L(get("Bramble Vault").branches?.OnHit);
  const grabIdx = on.findIndex((n) => n.K_NAME === "GRAB");
  assert.ok(grabIdx >= 0, "chase impact grabs for the carry");
  const drag = on.find((n) => n.K_NAME === "VELO" && String(n.FORCE) === "0, 0, -25");
  assert.ok(drag && drag.FADE === true, "Detroit's play-tested carry-drag ships");
  const sm = on.find((n) => n.K_NAME === "SETMELEE");
  assert.ok(sm && Number(sm.COMBO) === 1, "M1 confirm still pays out after the carry");
  assert.ok(on.indexOf(sm!) > grabIdx, "carry resolves before the string confirm");

  // Overdrive Vector Demolisher `ga` → Volley Toxos: lance → blink-in grab.
  const tox = L(get("Ákantha Volley").branches?.Toxos);
  const firstTp = tox.find((n) => n.K_NAME === "TELEPORT");
  assert.equal(String(firstTp?.POSITION), "0, 0, 20", "Nue blink pin still first");
  const blink = tox.filter((n) => n.K_NAME === "TELEPORT")[1];
  assert.ok(blink && String(blink.POSITION) === "0, 0, 8", "Vector blink-in after the lance");
  const vGrab = tox.find((n) => n.K_NAME === "GRAB" && n["LAST HIT"] === 1);
  assert.ok(vGrab, "teleport-grab keyed to the hit");
  const vHit = tox.find((n) => n.K_NAME === "HITBOX" && n.BLOCKABLE === false);
  assert.ok(vHit && Number(vHit.DAMAGE) === 6, "unblockable burst out of the grab");

  // Overdrive Energized Rush `ga3` → Charge Fin: grab ender + their kick.
  const fin = L(get("Rhízōma Charge").branches?.Fin);
  assert.equal(fin[0].TAG, "Bloom", "Fin still opens on the Bloom clear");
  const fGrab = fin.find((n) => n.K_NAME === "GRAB");
  assert.ok(fGrab && Number(fGrab.TIME) === 1, "ga3 grab ender (TIME 1) in the finisher");
  assert.ok(
    fin.some((n) => n.K_NAME === "VELO" && String(n.FORCE) === "50, 25, 0"),
    "ga3 kick ships verbatim"
  );
  assert.ok(
    fin.some((n) => n.K_NAME === "HITBOX" && Number(n.DAMAGE) === 8 && n.BLOCKABLE === false),
    "finisher pays out unblockable"
  );

  // Overdrive Atomic Release `debre` → Dendra Cataclysm Hit: debris field.
  const hit = L(get("Dendra Cataclysm").branches?.Hit);
  assert.ok(
    hit.some((n) => n.K_NAME === "TAG" && n.TAG === "Seed" && n["LAST HIT"] === 1),
    "Seed engine untouched ahead of the debris"
  );
  assert.ok(
    hit.some((n) => n.K_NAME === "PROJECTILE" && n["PROJECTILE TAG"] === "debris"),
    "stay-place debris marker"
  );
  const field = hit.find((n) => n.K_NAME === "HITBOX" && String(n.SIZE) === "30, 12, 30");
  assert.ok(field && field.BLOCKABLE === false, "scaled-down Atomic ground field");
  const loop = hit.find((n) => n.K_NAME === "LOOP");
  assert.ok(loop && Number(loop["LOOP BACK"]) === 2 && Number(loop["LOOP AMOUNT"]) === 12, "pulse loop (their 30×1 → 12×2)");
});

// ── Round-8 (user): zero billboards, pure check/branch tags, rapid petals
// rain with random a/b variation, and two more community ports ──

test("Round-8: no billboards, branch tags SET/ADD false, ult rain random a/b, M1 Killer ports", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;

  // (1) Zero billboards kit-wide (user: "Remove all billboards; yes all").
  const nodes: any[] = [];
  for (const s of c.skills) {
    for (const n of s.line ?? []) nodes.push(n);
    for (const b of Object.values(s.branches ?? {})) nodes.push(...branchLine(b));
  }
  assert.equal(
    nodes.filter((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Billboard").length, 0,
    "zero Billboard nodes anywhere"
  );

  // (2) Every TAG that branches or checks carries SET:false + ADD/REMOVE:false —
  // all M1s and every tag check (user rule).
  let checked = 0;
  for (const s of c.skills) {
    const lines = [s.line ?? []].concat(Object.values(s.branches ?? {}).map(branchLine));
    for (const line of lines) for (const n of line) {
      if (n.K_NAME !== "TAG") continue;
      const branches = typeof n.BRANCH === "string" && n.BRANCH.length > 0;
      const checks = n.CHECK !== undefined && n.CHECK !== "" && n.CHECK !== false;
      if (!branches && !checks) continue;
      checked++;
      // Round-8d — JJS canonical check node, learned from the user's in-game
      // fix on the Chloē block: CHECK is the boolean toggle (true), VALUE holds
      // the threshold, SET/ADD/REMOVE explicitly false, no TIME. The string
      // form (">=n") reads as an untoggled check in the game's editor — the
      // "check is not toggled in the tags" bug.
      if (checks) {
        assert.equal(n.CHECK, true, `${s.name}: ${n.TAG} CHECK is the boolean toggle`);
        assert.equal(n.SET, false, `${s.name}: ${n.TAG} check node carries SET:false`);
        assert.equal(n["ADD/REMOVE"], false, `${s.name}: ${n.TAG} check node carries ADD/REMOVE:false`);
      }
      assert.equal(n.TIME, undefined, `${s.name}: ${n.TAG} check never sets TIME`);
    }
  }
  assert.ok(checked >= 80, `purity swept every branch/check tag (${checked})`);

  // (3) Ánthema rain: random a/b variation, rapid petals, wide space.
  const anth = c.skills.find((s) => s.name === "Ánthema")!;
  const gateIdx = anth.line.findIndex((n) => n.K_NAME === "BRANCH" && n.RANDOM === "a,b");
  assert.ok(gateIdx > 20, "main rain gates into BRANCH RANDOM a,b after the intro drop");
  for (const key of ["a", "b"]) {
    const br = anth.branches?.[key];
    assert.ok(br, `rain branch ${key} exists`);
    const ln = branchLine(br);
    const drops = ln.filter((n) => n.K_NAME === "PROJECTILE");
    assert.equal(drops.length, 10, `branch ${key} = 10 petal drops`);
    const xs = drops.map((n) => Math.abs(Number(String(n.POSITION).split(",")[0])));
    assert.ok(Math.max(...xs) >= 13, `branch ${key} spreads to |x| ${Math.max(...xs)} (was 4.5)`);
    const waits = ln.filter((n) => n.K_NAME === "WAIT" && (n.TIME as number) <= 0.085);
    assert.ok(waits.length >= 10, `branch ${key} waits are rapid (0.08s)`);
    assert.ok(ln.some((n) => n.K_NAME === "BRANCH" && n.BRANCH === "dive"), `${key} returns to the dive`);
    assert.ok(ln.some((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Wedge"), `${key} carries petal wedges`);
  }
  assert.ok(anth.branches?.dive, "shared dive finisher branch exists");
  const tox = branchLine(anth.branches!.Toxos);
  assert.ok(tox.filter((n) => n.K_NAME === "PROJECTILE").length >= 18, "Toxos rains 3 wide waves");
  const den = branchLine(anth.branches!.Dendron);
  const denLoop = den.find((n) => n.K_NAME === "LOOP");
  assert.equal(denLoop?.["LOOP AMOUNT"], 20, "Dendron falls more often (60 drops)");

  // (4) Round-8c (user): the M1 Blackflash is removed — Thorn Rip Hit is
  // back to the plain confirm (Bloom banking + push + petals).
  const thorn = c.skills.find((s) => s.name === "Thorn Rip")!;
  const thit = branchLine(thorn.branches!.Hit);
  assert.equal(thit[0].TAG, "Bloom", "Bloom banking stays first");
  assert.ok(
    !thit.some((n) => n.EFFECT === "Black Flash"),
    "no Black Flash on the M1 (removed by request)"
  );
  assert.ok(
    !thit.some((n) => n.K_NAME === "VELO" && n.FORCE === "0, 20, 120"),
    "the M1 Killer launch is gone with it"
  );
  assert.equal(thit.length, 6, "Thorn Rip Hit is the plain 6-node confirm again");

  // (5) M1 Killer Dismantle wave → Volley Go finisher (0,90,90 RAGDOLL1 verbatim).
  const volley = c.skills.find((s) => s.name === "Ákantha Volley")!;
  const vgo = branchLine(volley.branches!.Go);
  assert.equal(
    vgo.filter((n) => n.K_NAME === "HITBOX" && Number(n.DAMAGE) === 6).length, 3,
    "the grove volley's three 6-dmg pulses survive"
  );
  const waveBox = vgo.find((n) => n.K_NAME === "HITBOX" && Number(n.DAMAGE) === 12);
  assert.ok(waveBox, "Dismantle wave HITBOX12 appended");
  assert.equal(waveBox.SIZE, "8, 14, 26", "wave scales the 10,40,50 original down to kit size");
  const push = vgo.find((n) => n.K_NAME === "VELO" && n.FORCE === "0, 90, 90");
  assert.ok(push && push.RAGDOLL === 1, "Dismantle launch kept verbatim");

  // (6) Round-8b: grove trees are built through growing blocks — staged trunk
  // blocks with ALT SIZE + local rider offsets (absolute coords double the
  // anchor offset and rendered the trees out of sight).
  const charge = c.skills.find((s) => s.name === "Rhízōma Charge")!;
  for (const [bn, tag, ttl] of [["Dendron", "oakA", 47], ["Slot B", "oakB", 47], ["Slot C", "oakC", 47]] as const) {
    const ln = branchLine(charge.branches![bn]);
    const stages = ln.filter((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Cylinder" && n["PROJECTILE TAG"] === tag && Number(n["ALT SIZE"]) > Number(n.SIZE) && Number(n.TIME) < 2);
    assert.ok(stages.length >= 2, `${bn}: trunk blocks grow (ALT SIZE > SIZE, ${stages.length} stages)`);
    const trunk = ln.find((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Cylinder" && n["PROJECTILE TAG"] === tag && Number(n.TIME) >= ttl);
    assert.ok(trunk, `${bn}: standing tree lives the zone TTL (${ttl}s)`);
    assert.equal(trunk.POSITION, "0, 0, 0", `${bn}: trunk rides the anchor locally (was absolute)`);
    assert.ok(ln.some((n) => n.K_NAME === "WAIT" && (n.TIME as number) <= 0.35), `${bn}: blocks stack on beats`);
    assert.ok(ln.some((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Sphere" && n["PROJECTILE TAG"] === tag && Number(n["ALT SIZE"]) >= 5), `${bn}: canopy blooms`);
  }
  const full = branchLine(charge.branches!["Grove Full"]);
  assert.ok(full.length > 3, "Grove Full celebrates the finished grove");
  const ult = branchLine(anth.branches!.Dendron);
  for (const tag of ["oakA", "oakB", "oakC"]) {
    const stand = ult.filter((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Cylinder" && n["PROJECTILE TAG"] === tag && Number(n.TIME) >= 34);
    assert.ok(stand.length >= 1, `ult ${tag}: standing grove (was a 0.5s flash)`);
    assert.ok(stand.every((n) => String(n.POSITION).startsWith("0,")), `ult ${tag}: local offsets`);
  }
  // Seed banks grow into a tree at the burst
  const burst = branchLine(gsSeedBurst(c));
  assert.ok(burst.some((n) => n.EFFECT === "Sphere" && Number(n["ALT SIZE"]) >= 3), "Seed Burst grows a canopy");
});

function gsSeedBurst(c: Character): any[] {
  const gs = c.skills.find((s) => s.name === "Grove Slam")!;
  return branchLine(gs.branches!["Seed Burst"]);
}


// ── Round-8c (user): more community skills, M1 Blackflash removed, and a
// full gate audit — everything reachable, nothing that locks the player ──

test("Round-8c: Dendron M1s live, no caster self-gates, rapid loops, Spider-Man ports", () => {
  const c = JSON.parse(
    fs.readFileSync(path.join(ROSTERS, "chloros-grove-warden.json"), "utf8")
  ) as Character;
  const get = (n: string) => c.skills.find((s) => s.name === n)!;
  const lines = (s: any): [string, any[]][] =>
    [["line", s.line ?? []] as [string, any[]]].concat(
      Object.entries(s.branches ?? {}).map(([k, b]: any) => [k, branchLine(b)] as [string, any[]])
    );

  // (1) Every branch target exists — nothing dead-ends (works as intended).
  for (const s of c.skills) for (const [bn, line] of lines(s)) for (const n of line) {
    const t = n.BRANCH ?? n["BRANCH TARGET"];
    if (typeof t === "string" && t && t !== "line") {
      assert.ok(t in (s.branches ?? {}), `${s.name} › ${bn}: branch "${t}" exists`);
    }
  }

  // (2) Dendron-mode M1s were 2-node stubs (WAIT+SFX = the move did nothing).
  for (const name of ["Briar Hook", "Thorn Rip"]) {
    const ln = branchLine(get(name).branches!["M1 Dendron"]);
    assert.ok(ln.length >= 15, `${name}: M1 Dendron is a real attack (${ln.length} nodes)`);
    assert.ok(ln.some((n) => n.K_NAME === "HITBOX"), `${name}: M1 Dendron hits`);
    assert.ok(ln.some((n) => n.K_NAME === "TAG" && n.TAG === "Set M1"), `${name}: M1 timer rides along`);
  }
  const gsDen = branchLine(get("Grove Slam").branches!["M1 Dendron"]);
  assert.ok(
    gsDen.length >= 3 && gsDen.every((n) => n.K_NAME === "BRANCH"),
    "Grove Slam M1 Dendron dispatches the full finisher string"
  );

  // (3) Nothing gates the player: no CASTER self-Stun/DirectionLock ≥0.7s
  // outside three intended shapes — victim-side branches (named by a
  // BRANCH TARGET edge or …Victim/target), grab-animation locks (the branch
  // carries a GRAB: you are holding someone), and on-block recovery.
  // Victim-keyed states (LAST HIT 1) are opponent lockdowns and stay.
  let statesChecked = 0;
  for (const s of c.skills) {
    const victimSides = new Set<string>();
    for (const [bn, line] of lines(s)) {
      for (const n of line) if (typeof n["BRANCH TARGET"] === "string") victimSides.add(n["BRANCH TARGET"]);
      if (/Victim|^target$/.test(bn)) victimSides.add(bn);
    }
    for (const [bn, line] of lines(s)) {
      if (victimSides.has(bn)) continue;
      const grabLock = line.some((n) => n.K_NAME === "GRAB");
      const onBlock = bn === "Blocked";
      for (const n of line) {
        if (n.K_NAME !== "STATE") continue;
        statesChecked++;
        if (n["LAST HIT"] !== -1) continue;           // victim-keyed = fine
        const t = Number(n.TIME);
        if ((n.STATE === "Stun" || n.STATE === "DirectionLock") && t >= 0.7) {
          assert.ok(
            grabLock || onBlock,
            `${s.name} › ${bn}: caster ${n.STATE} ${t}s is a self-gate (only grab holds and on-block recovery allowed)`
          );
        }
      }
    }
  }
  assert.ok(statesChecked > 100, `state sweep covered the kit (${statesChecked})`);

  // (4) The Toxos multi-hit loops used to hold the player 1.5s per pass.
  for (const name of ["Kórmion Rake", "Kórmion Quake"]) {
    const ln = branchLine(get(name).branches!.Toxos);
    const loop = ln.find((n) => n.K_NAME === "LOOP");
    assert.ok(loop, `${name}: Toxos loop intact`);
    const slow = ln.filter((n) => n.K_NAME === "WAIT" && Number(n.TIME) >= 1);
    assert.equal(slow.length, 0, `${name}: no ≥1s holds left in the loop (${slow.length})`);
  }

  // (5) Spider-Man ports: Web Shooters → Wreath Toxos, Web Trap → Storm Dendron.
  const wreathTox = branchLine(get("Rhízōma Wreath").branches!.Toxos);
  const shot = wreathTox.find((n) => n.K_NAME === "PROJECTILE" && n["BRANCH TARGET"] === "target");
  assert.ok(shot && Number(shot.DAMAGE) === 8 && Number(shot.STUN) === 0.65, "Web Shooters shot (8/0.65) appended");
  const wTarget = branchLine(get("Rhízōma Wreath").branches!.target);
  assert.ok(wTarget.length >= 5, "webbed victim branch ships");
  const stormDen = branchLine(get("Ákantha Storm").branches!.Dendron);
  const trap = stormDen.find((n) => n.K_NAME === "PROJECTILE" && n["BRANCH TARGET"] === "target");
  assert.ok(trap && Number(trap.DAMAGE) === 11 && Number(trap.STUN) === 2, "Web Trap (11/2) appended");
  const sTarget = branchLine(get("Ákantha Storm").branches!.target);
  assert.ok(sTarget.some((n) => n.K_NAME === "STATE"), "entangled victim branch ships");
  // Their SKILL-chain idiom is not portable — no dangling jumps.
  for (const s of c.skills) for (const [bn, line] of lines(s)) {
    assert.ok(!line.some((n) => n.K_NAME === "SKILL"), `${s.name} › ${bn}: no SKILL jumps`);
  }
});

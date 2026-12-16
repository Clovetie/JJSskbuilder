/**
 * codec.test.ts — Task 5: exports must be GAME-SHAPED.
 *
 * Ground truth (tuke10 field-guide template + pythonshenanigans/libjjs readers):
 *   - skill branches live in the body under "Branch" as {Line, Req} objects
 *   - SPECIAL and CHASE carry COOLDOWN; SKILL carries COOLDOWN + TOOL TIP
 *   - MELEE carries only NAME + K_NAME — no KEY (chain reads top-down, exactly 4)
 *
 * Entries are flat: {NAME, K_NAME, KEY?, COOLDOWN?, DATA: "<json string>"}.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildEntry, parseEntry } from "../lib/klvu";
import { branchLine, type ParsedSkill } from "../lib/types";

const skill = (over: Partial<ParsedSkill> = {}): ParsedSkill => ({
  name: "Test Move",
  slot: "SKILL",
  key: 3,
  cooldown: 4.5,
  line: [{ K_NAME: "WAIT", TIME: 0.1 }],
  req: [],
  prop: [],
  ...over,
});

const bodyOf = (entry: { DATA: string }): Record<string, any> => JSON.parse(entry.DATA);

test("buildEntry writes branches as game objects under body.Branch", () => {
  const entry = buildEntry(
    skill({ branches: { empowered: { Line: [{ K_NAME: "WAIT", TIME: 0.2 }], Req: [] } } })
  );
  const body = bodyOf(entry);
  assert.ok(body.Branch, 'body must carry "Branch" (singular)');
  assert.ok(Array.isArray(body.Branch.empowered.Line), "Branch.<name>.Line must be an array");
  assert.deepEqual(body.Branch.empowered.Req, []);
  assert.equal(body.Branches, undefined, "no legacy Branches key");
});

test("SPECIAL/CHASE ship COOLDOWN, SKILL ships TOOL TIP, MELEE ships neither KEY nor COOLDOWN", () => {
  const special = buildEntry({ name: "R", slot: "SPECIAL", line: [], req: [], prop: [] });
  assert.equal(special.COOLDOWN, 0);
  assert.equal(special.KEY, undefined);

  const chase = buildEntry({ name: "Q", slot: "CHASE", line: [], req: [], prop: [] });
  assert.equal(chase.COOLDOWN, 0);

  const melee = buildEntry({ name: "M1", slot: "MELEE", line: [], req: [], prop: [] });
  assert.equal(melee.KEY, undefined, "MELEE must not carry a KEY");
  assert.equal(melee.COOLDOWN, undefined);

  const withTip = buildEntry(skill({ extra: { "TOOL TIP": "Does a thing" } }));
  assert.equal((withTip as any)["TOOL TIP"], "Does a thing", "TOOL TIP is an entry-level field");
  // and a blank default is still emitted for plain skills
  assert.equal((buildEntry(skill()) as any)["TOOL TIP"], "");
});

test("parseEntry reads the game shape back (Branch → SkillBranch union)", () => {
  const entry = buildEntry(
    skill({ branches: { empowered: { Line: [{ K_NAME: "WAIT", TIME: 0.2 }], Req: [] } } })
  );
  const parsed = parseEntry(entry);
  const b = parsed.branches!.empowered;
  assert.ok(b && !Array.isArray(b), "game-shaped branch parses as {Line,Req}");
  assert.equal(branchLine(b)[0].K_NAME, "WAIT");
  assert.deepEqual(b, { Line: [{ K_NAME: "WAIT", TIME: 0.2 }], Req: [] });
});

test("legacy bare-array Branches input still parses (branchLine helper)", () => {
  const legacy = parseEntry({
    NAME: "Old",
    K_NAME: "SKILL",
    DATA: JSON.stringify({ Line: [], Req: [], Prop: [], Branches: { foo: [{ K_NAME: "WAIT", TIME: 1 }] } }),
  });
  assert.equal(branchLine(legacy.branches!.foo)[0].K_NAME, "WAIT");
  // and a game-shaped branch also flows through the same helper
  assert.equal(branchLine({ Line: [{ K_NAME: "HITBOX" }], Req: [] })[0].K_NAME, "HITBOX");
  assert.deepEqual(branchLine(undefined), []);
});

test("parseEntry clamps absurd AWAKENING durations (docs12 rec 4)", () => {
  const body = JSON.stringify({ Line: [{ K_NAME: "WAIT", TIME: 0.1 }], Req: [], Prop: [] });
  const awk = (duration?: unknown): Parameters<typeof parseEntry>[0] => ({
    NAME: "Greatest High",
    K_NAME: "AWAKENING",
    DELAY: 1,
    DATA: body,
    ...(duration !== undefined ? { DURATION: duration as number } : {}),
  });
  // Meguna ships 1e44 — breaks timers/previews; clamp to an hour.
  assert.equal(parseEntry(awk(1e44)).duration, 3600, "1e44 placeholder clamps to 3600");
  assert.equal(parseEntry(awk(60)).duration, 60, "sane community value (Dio) untouched");
  assert.equal(parseEntry(awk(-5)).duration, 0, "negative clamps to 0");
  assert.equal(parseEntry(awk("abc")).duration, 0, "non-finite garbage → 0");
  assert.equal(parseEntry(awk()).duration, undefined, "absent DURATION stays absent");
  // Only AWAKENING entries are touched — DURATION is meaningless elsewhere.
  const skillEntry: Parameters<typeof parseEntry>[0] = {
    NAME: "X",
    K_NAME: "SKILL",
    KEY: 1,
    COOLDOWN: 1,
    DURATION: 1e44,
    DATA: body,
  };
  assert.equal(parseEntry(skillEntry).duration, 1e44, "non-awakening slots keep raw DURATION");
});

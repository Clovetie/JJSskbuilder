// Tests for the KLUv codec, validator and simulator.
// Run: npm test  (tsx --test tests/*.test.ts)

import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeCode, encodeCode, decodeToSkills, encodeFromSkills, parseEntry, buildEntry } from "../lib/klvu";
import { validateSkills } from "../lib/validate";
import { simulateSkill } from "../lib/simulate";
import { PRESETS, clonePreset } from "../lib/presets";
import { KluvError, type ParsedSkill } from "../lib/types";

const sample = (): ParsedSkill[] => [
  {
    name: "Test Jab",
    slot: "SKILL",
    key: 1,
    cooldown: 4,
    line: [
      { K_NAME: "SFX", ID: 4571259077 },
      { K_NAME: "WAIT", TIME: 0.12 },
      { K_NAME: "HITBOX", SIZE: "5, 5, 5", POSITION: "0, 0, 3", DAMAGE: 6, STUN: 0.4, "ATTACK TYPE": "Melee" },
    ],
    req: [],
    prop: [],
  },
];

test("encode produces a KLUv-prefixed zstd base64 string", () => {
  const code = encodeFromSkills(sample());
  assert.ok(code.startsWith("KLUv/"), `got prefix ${code.slice(0, 6)}`);
  const buf = Buffer.from(code, "base64");
  assert.deepEqual([...buf.subarray(0, 4)], [0x28, 0xb5, 0x2f, 0xfd]);
});

test("decode round-trips a document faithfully", () => {
  const original = sample();
  const code = encodeFromSkills(original);
  const back = decodeToSkills(code);
  assert.equal(back.length, 1);
  assert.equal(back[0].name, "Test Jab");
  assert.equal(back[0].slot, "SKILL");
  assert.equal(back[0].key, 1);
  assert.equal(back[0].cooldown, 4);
  assert.equal(back[0].line.length, 3);
  assert.equal(back[0].line[1].K_NAME, "WAIT");
  assert.equal(back[0].line[1].TIME, 0.12);
  assert.equal(back[0].line[2].DAMAGE, 6);
});

test("encode → decode → encode is stable", () => {
  const code1 = encodeFromSkills(sample());
  const code2 = encodeFromSkills(decodeToSkills(code1));
  assert.deepEqual(decodeCode(code2), decodeCode(code1));
});

test("DATA stays a stringified body (two-level JSON)", () => {
  const entry = buildEntry(sample()[0]);
  assert.equal(typeof entry.DATA, "string");
  const body = JSON.parse(entry.DATA);
  assert.ok(Array.isArray(body.Line));
  assert.deepEqual(body.Req, []);
  assert.deepEqual(body.Prop, []);
});

test("rejects garbage codes with typed errors", () => {
  assert.throws(() => decodeCode("hello"), (e: unknown) => e instanceof KluvError && e.code === "E_BAD_PREFIX");
  assert.throws(
    () => decodeCode("KLUv/AAAA"),
    (e: unknown) => e instanceof KluvError && (e.code === "E_BAD_MAGIC" || e.code === "E_TRUNCATED")
  );
  assert.throws(() => decodeCode(""), (e: unknown) => e instanceof KluvError && e.code === "E_EMPTY_CODE");
});

test("validator passes a clean document", () => {
  const report = validateSkills(sample());
  assert.equal(report.ok, true, JSON.stringify(report.issues, null, 2));
  assert.equal(report.stats.errors, 0);
  assert.equal(report.stats.totalDamage, 6);
});

test("validator catches duplicate keys, short waits, missing branch targets", () => {
  const bad: ParsedSkill[] = [
    {
      name: "A",
      slot: "SKILL",
      key: 1,
      cooldown: 3,
      line: [
        { K_NAME: "WAIT", TIME: 0.01 },
        { K_NAME: "BRANCH", BRANCH: "Nope" },
        { K_NAME: "SFX", ID: 0 },
      ],
      req: [],
      prop: [],
    },
    { name: "B", slot: "SKILL", key: 1, cooldown: 3, line: [{ K_NAME: "WAIT", TIME: 0.5 }], req: [], prop: [] },
  ];
  const report = validateSkills(bad);
  assert.equal(report.ok, false);
  const codes = new Set(report.issues.map((i) => i.code));
  assert.ok(codes.has("E_DUPLICATE_KEY"), "duplicate key detected");
  assert.ok(codes.has("I_WAIT_TINY"), "sub-frame wait flagged (info, not error — the game runs them)");
  assert.ok(codes.has("E_BRANCH_MISSING"), "missing branch detected");
  assert.ok(codes.has("E_SFX_NO_ID"), "missing sfx id detected");
});

test("validator flags stun gaps between consecutive hitboxes", () => {
  const doc: ParsedSkill[] = [
    {
      name: "Dropper",
      slot: "SKILL",
      key: 1,
      cooldown: 5,
      line: [
        { K_NAME: "HITBOX", SIZE: "5, 5, 5", POSITION: "0, 0, 3", DAMAGE: 5, STUN: 0.1 },
        { K_NAME: "WAIT", TIME: 1.5 },
        { K_NAME: "HITBOX", SIZE: "5, 5, 5", POSITION: "0, 0, 3", DAMAGE: 5, STUN: 0.5 },
      ],
      req: [],
      prop: [],
    },
  ];
  const report = validateSkills(doc);
  assert.ok(report.issues.some((i) => i.code === "W_STUN_GAP"), JSON.stringify(report.issues));
});

test("simulator produces a deterministic event log", () => {
  const skill = sample()[0];
  const a = simulateSkill(skill);
  const b = simulateSkill(skill);
  assert.deepEqual(a, b);
  assert.equal(a.totalDamage, 6);
  assert.ok(a.durationSec > 0.1);
  assert.ok(a.events.some((e) => e.kind === "HITBOX" && e.damage === 6));
  assert.ok(a.events.some((e) => e.kind === "WAIT" && e.end !== undefined));
  // timeline: SFX at ~0, WAIT spans to ~0.13, hitbox after
  const hit = a.events.find((e) => e.kind === "HITBOX")!;
  assert.ok(hit.t >= 0.12, `hit at ${hit.t}`);
});

test("every preset validates with zero errors and simulates", () => {
  for (const p of PRESETS) {
    const report = validateSkills(p.skills);
    const errors = report.issues.filter((i) => i.severity === "error");
    assert.deepEqual(errors, [], `${p.name}: ${JSON.stringify(errors, null, 2)}`);
    for (const s of p.skills) {
      const sim = simulateSkill(s);
      assert.ok(sim.durationSec >= 0, p.name);
    }
  }
});

test("preset clone is deep", () => {
  const p = clonePreset("counter-riposte")!;
  p.skills[0].line[0].TIME = 999;
  const again = clonePreset("counter-riposte")!;
  assert.notEqual(again.skills[0].line[0].TIME, 999);
});

test("parseEntry/buildEntry preserve unknown extra fields", () => {
  const entry = {
    NAME: "X",
    K_NAME: "SKILL" as const,
    KEY: 2,
    COOLDOWN: 7,
    ADD: true,
    DATA: JSON.stringify({ Line: [{ K_NAME: "WAIT", TIME: 0.2 }], Req: [], Prop: [] }),
    ICON: "rbxassetid://123",
    TOOLTIP: "hi",
  };
  const parsed = parseEntry(entry);
  assert.equal(parsed.extra?.ICON, "rbxassetid://123");
  assert.equal(parsed.extra?.TOOLTIP, "hi");
  const back = buildEntry(parsed);
  assert.equal(back.ICON, "rbxassetid://123");
  assert.equal(back.COOLDOWN, 7);
  assert.equal(back.ADD, true);
});

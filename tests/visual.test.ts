// Tests for animation/visual tooling: lint rules, gamedata catalogs,
// block definitions, sim color events, and the roster's polish pass.
// Run: npm test  (tsx --test tests/*.test.ts)

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { validateSkills } from "../lib/validate";
import { simulateSkill } from "../lib/simulate";
import { BLOCK_MAP, blockSummary, colorCss } from "../lib/blocks";
import { ANIMS, ANIM_CATALOG, ATTACK_TYPES, VISUAL_EFFECTS, VISUAL_RGB } from "../lib/gamedata";
import { branchLine } from "../lib/types";
import type { Character, ParsedSkill } from "../lib/types";

const CHAR_DIR = path.join(process.cwd(), "characters");

function skillWith(nodes: ParsedSkill["line"]): ParsedSkill {
  return { name: "Test Skill", slot: "SKILL", key: 1, line: nodes, req: [], prop: [] };
}

function issuesOf(line: ParsedSkill["line"]) {
  return validateSkills([skillWith(line)]).issues;
}

// ── VISUAL lint ─────────────────────────────────────────────────────────

test("E_VISUAL_NO_EFFECT: a VISUAL must name its effect", () => {
  const issues = issuesOf([{ K_NAME: "VISUAL", TIME: 1 }]);
  assert.ok(issues.some((i) => i.code === "E_VISUAL_NO_EFFECT" && i.severity === "error"));
});

test("W_VISUAL_UNKNOWN_EFFECT: misspelled effects warn (case-sensitive list)", () => {
  const issues = issuesOf([{ K_NAME: "VISUAL", EFFECT: "Gloww", TIME: 1 }]);
  const w = issues.find((i) => i.code === "W_VISUAL_UNKNOWN_EFFECT");
  assert.ok(w, "unknown effect should warn");
  assert.equal(w!.severity, "warning");
  // known names do not warn
  const ok = issuesOf([{ K_NAME: "VISUAL", EFFECT: "Black Flash", TIME: 1 }]);
  assert.ok(!ok.some((i) => i.code === "W_VISUAL_UNKNOWN_EFFECT"));
});

test("E_VISUAL_BAD_COLOR: colors must be r, g, b with channels 0–255", () => {
  const bad = issuesOf([
    { K_NAME: "VISUAL", EFFECT: "Glow", COLOR: "255, 999, 0", TIME: 1 },
  ]);
  assert.ok(bad.some((i) => i.code === "E_VISUAL_BAD_COLOR" && i.severity === "error"));
  const bad2 = issuesOf([{ K_NAME: "VISUAL", EFFECT: "Glow", COLOR: "orange", TIME: 1 }]);
  assert.ok(bad2.some((i) => i.code === "E_VISUAL_BAD_COLOR"));
  const good = issuesOf([
    { K_NAME: "VISUAL", EFFECT: "Glow", COLOR: "220, 20, 40", "ALT COLOR": "0, 0, 0", TIME: 1 },
  ]);
  assert.ok(!good.some((i) => i.code === "E_VISUAL_BAD_COLOR"));
});

test("W_VISUAL_NO_LIFETIME / W_VISUAL_ZERO_SIZE catch invisible effects", () => {
  const issues = issuesOf([{ K_NAME: "VISUAL", EFFECT: "Glow", TIME: 0, SIZE: 0 }]);
  assert.ok(issues.some((i) => i.code === "W_VISUAL_NO_LIFETIME"));
  assert.ok(issues.some((i) => i.code === "W_VISUAL_ZERO_SIZE"));
});

test("W_VISUAL_NO_TEXTURE: Billboard/Overlay without TEXTURE spawn nothing in-game", () => {
  // The ult-cutscene bug: texture-less letterbox bars rendered NOTHING in the
  // game while the texture-free Screen Color wash on the same frame showed.
  const noTex = issuesOf([{ K_NAME: "VISUAL", EFFECT: "Billboard", TIME: 1 }]);
  assert.ok(noTex.some((i) => i.code === "W_VISUAL_NO_TEXTURE" && i.severity === "warning"));
  const zero = issuesOf([{ K_NAME: "VISUAL", EFFECT: "Overlay", TIME: 1, TEXTURE: 0 }]);
  assert.ok(zero.some((i) => i.code === "W_VISUAL_NO_TEXTURE"), "TEXTURE 0 = no texture");
  const pinned = issuesOf([{ K_NAME: "VISUAL", EFFECT: "Billboard", TIME: 1, TEXTURE: 82115534448774 }]);
  assert.ok(!pinned.some((i) => i.code === "W_VISUAL_NO_TEXTURE"), "a pinned texture ID is fine");
});

// ── ANIM lint ───────────────────────────────────────────────────────────

test("W_ANIM_NO_PREVIEW / W_ANIM_BAD_PREVIEW: trim window required and sane", () => {
  const missing = issuesOf([{ K_NAME: "ANIM", ANIM_USE: [1, 5] }]);
  assert.ok(missing.some((i) => i.code === "W_ANIM_NO_PREVIEW"));
  const inverted = issuesOf([{ K_NAME: "ANIM", ANIM_USE: [1, 5], PREVIEW: [1.3, 0.5] }]);
  assert.ok(inverted.some((i) => i.code === "W_ANIM_BAD_PREVIEW"));
  const good = issuesOf([{ K_NAME: "ANIM", ANIM_USE: [1, 5], PREVIEW: [0, 1.33] }]);
  assert.ok(!good.some((i) => ["W_ANIM_NO_PREVIEW", "W_ANIM_BAD_PREVIEW", "W_ANIM_BAD_SPEED"].includes(i.code)));
  // …but a lone ANIM at the end of a move DOES trip the cut rule
  assert.ok(good.some((i) => i.code === "W_ANIM_CUT"));
});

test("W_ANIM_BAD_SPEED: negative SPEED does not warn (game plays it reversed); SPEED 0 (looped game default) does not; E_ANIM_NO_USE still errors", () => {
  // Confirmed against a real game export: SPEED -1 plays the animation
  // backwards in-game — never flag it (blocks.ts doc says the same).
  const reversed = issuesOf([{ K_NAME: "ANIM", ANIM_USE: [1, 5], PREVIEW: [0, 1], SPEED: -1 }]);
  assert.ok(!reversed.some((i) => i.code === "W_ANIM_BAD_SPEED"), "negative SPEED = reversed playback, valid");
  const zero = issuesOf([{ K_NAME: "ANIM", ANIM_USE: [1, 5], PREVIEW: [0, 1], SPEED: 0, LOOPED: true }]);
  assert.ok(!zero.some((i) => i.code === "W_ANIM_BAD_SPEED"), "SPEED 0 is the game's looped default");
  const noUse = issuesOf([{ K_NAME: "ANIM" }]);
  assert.ok(noUse.some((i) => i.code === "E_ANIM_NO_USE" && i.severity === "error"));
});

// ── gamedata catalogs ───────────────────────────────────────────────────

test("VISUAL_EFFECTS: unique, non-empty, includes community staples", () => {
  assert.ok(VISUAL_EFFECTS.length >= 20, `expected ≥20 verified effects, got ${VISUAL_EFFECTS.length}`);
  assert.equal(new Set(VISUAL_EFFECTS).size, VISUAL_EFFECTS.length, "no duplicates");
  for (const staple of ["Black Flash", "Glow", "Slash", "Field of View", "Screen Color"]) {
    assert.ok(VISUAL_EFFECTS.includes(staple), staple);
  }
});

test("ANIMS: every entry has [set, index] and a forward preview window", () => {
  assert.ok(ANIMS.length >= 10, "catalog grew beyond samples");
  for (const a of ANIMS) {
    assert.equal(a.use.length, 2);
    assert.ok(a.use[0] >= 1, `set ≥ 1 (${a.note})`);
    assert.ok(a.use[1] >= 0, `index ≥ 0 (${a.note})`);
    assert.ok(a.preview[1] > a.preview[0], `preview forward (${a.note})`);
    assert.ok(a.note.length > 3, "has a note");
  }
  assert.ok(ANIM_CATALOG.url.includes("animation-ids"));
  assert.ok(ANIM_CATALOG.count >= 500);
});

test("VISUAL_RGB: every palette parses as a valid color triple", () => {
  assert.ok(VISUAL_RGB.length >= 5);
  for (const p of VISUAL_RGB) {
    assert.ok(colorCss(p.rgb), `${p.name}: ${p.rgb}`);
    assert.ok(p.use.length > 3);
  }
});

// ── block catalog ───────────────────────────────────────────────────────

test("VISUAL block exposes the researched field set", () => {
  const def = BLOCK_MAP.VISUAL;
  assert.ok(def, "VISUAL block exists");
  const keys = def.fields.map((f) => f.key);
  for (const k of ["SIZE", "ALT SIZE", "OPACITY", "ALT OPACITY", "POSITION", "BODY PART", "LAST HIT", "VISUAL TAG", "PROJECTILE TAG"]) {
    assert.ok(keys.includes(k), `VISUAL field ${k}`);
  }
  // enum options come from the verified effect list
  const effect = def.fields.find((f) => f.key === "EFFECT");
  assert.deepEqual(effect?.options, VISUAL_EFFECTS);
});

test("ANIM block has FADE OUT and calibration-hinting docs", () => {
  const def = BLOCK_MAP.ANIM;
  const keys = def.fields.map((f) => f.key);
  assert.ok(keys.includes("FADE OUT"));
  assert.match(def.doc, /impact frame/);
});

test("colorCss + blockSummary render VISUAL swatches", () => {
  assert.equal(colorCss("255, 120, 40"), "rgb(255, 120, 40)");
  assert.equal(colorCss("255, 999, 0"), "");
  assert.equal(colorCss(42), "");
  const s = blockSummary("VISUAL", { EFFECT: "Glow", TIME: 0.25, COLOR: "180, 230, 255" });
  assert.match(s, /Glow/);
  assert.match(s, /0\.25s/);
  assert.match(s, /rgb\(180, 230, 255\)/);
  const a = blockSummary("ANIM", { ANIM_USE: [1, 10], PREVIEW: [0, 1.33], SPEED: 1.25 });
  assert.match(a, /\[1, 10\]/);
  assert.match(a, /0–1\.33s/);
  assert.match(a, /×1\.25/);
});

// ── simulator ───────────────────────────────────────────────────────────

test("VISUAL sim events carry the authored color", () => {
  const sim = simulateSkill(
    skillWith([
      { K_NAME: "WAIT", TIME: 0.1 },
      { K_NAME: "VISUAL", EFFECT: "Glow", COLOR: "220, 20, 40", TIME: 0.5 },
    ]),
    {}
  );
  const ev = sim.events.find((e) => e.kind === "VISUAL");
  assert.ok(ev, "visual event emitted");
  assert.equal(ev!.effect, "Glow");
  assert.equal(ev!.color, "220, 20, 40");
});

// ── roster polish pass ──────────────────────────────────────────────────

test("every roster melee has a hit-confirm glow on the damage frame", () => {
  const files = fs.readdirSync(CHAR_DIR).filter((f) => f.endsWith(".json"));
  assert.ok(files.length >= 3);
  for (const file of files) {
    const c = JSON.parse(fs.readFileSync(path.join(CHAR_DIR, file), "utf8")) as Character;
    const melees = c.skills.filter((s) => s.slot === "MELEE");
    assert.ok(melees.length >= 2, `${file}: has melees`);
    for (const m of melees) {
      // The real JJS M4 routes through BRANCH nodes (DownSlam/Uppercut/M4),
      // so the damage timeline may live in a branch — check the line first,
      // then each branch, and hold the same glow invariant on whichever
      // timeline actually carries the HITBOX.
      const brs = m.branches ?? {};
      const timelines: any[][] = [
        m.line,
        ...(brs.DownSlam ? [branchLine(brs.DownSlam)] : []),
        ...Object.entries(brs).filter(([k]) => k !== "DownSlam").map(([, b]) => branchLine(b)),
      ];
      const timeline = timelines.find((tl) => tl.some((n) => n.K_NAME === "HITBOX"));
      assert.ok(timeline, `${file}/${m.name}: has a HITBOX (line or branch)`);
      const hi = timeline!.findIndex((n) => n.K_NAME === "HITBOX");
      const after = timeline!.slice(hi + 1, hi + 3);
      const glow = after.find((n) => n.K_NAME === "VISUAL" && n.EFFECT === "Glow");
      assert.ok(glow, `${file}/${m.name}: glow within 2 nodes of the hitbox`);
      assert.equal(glow!["LAST HIT"], 1, `${file}/${m.name}: glow keyed to last hit`);
      assert.equal(glow!["BODY PART"], "HumanoidRootPart", `${file}/${m.name}: whole-body glow`);
      assert.ok(colorCss(String(glow!.COLOR)), `${file}/${m.name}: valid glow color`);
    }
    // and the whole kit still validates clean
    const issues = validateSkills(c.skills).issues.filter((i) => i.severity === "error");
    assert.deepEqual(issues, [], `${file}: ${issues.map((i) => i.code).join(", ")}`);
  }
});

test("W_ANIM_CUT: a trailing WAIT suppresses the cut warning", () => {
  const padded = issuesOf([
    { K_NAME: "ANIM", ANIM_USE: [1, 5], PREVIEW: [0, 1.33] },
    { K_NAME: "WAIT", TIME: 1.4 },
  ]);
  assert.ok(!padded.some((i) => i.code === "W_ANIM_CUT"));
});

test("W_BAD_ATTACK_TYPE: only Melee/Bullet/Explosion/Swarm/Domain exist", () => {
  const bad = issuesOf([
    { K_NAME: "HITBOX", SIZE: "1, 1, 1", DAMAGE: 1, STUN: 0.3, "ATTACK TYPE": "Projectile" },
  ]);
  assert.ok(bad.some((i) => i.code === "W_BAD_ATTACK_TYPE" && i.severity === "warning"));
  const ok = issuesOf([
    { K_NAME: "HITBOX", SIZE: "1, 1, 1", DAMAGE: 1, STUN: 0.3, "ATTACK TYPE": "Bullet" },
  ]);
  assert.ok(!ok.some((i) => i.code === "W_BAD_ATTACK_TYPE"));
});

test("VISUAL_EFFECTS is the game's full 48-effect list (47 wiki + Strong Lightning from a game export)", () => {
  assert.equal(VISUAL_EFFECTS.length, 48);
  assert.ok(VISUAL_EFFECTS.includes("Strong Lightning"), "game-export evidence");
  // names that do NOT exist in the game (the old subset poisoned exports)
  for (const dead of ["Explosion", "Spark", "Lightning", "Aura", "Smoke", "Wind", "Shockwave"]) {
    assert.ok(!VISUAL_EFFECTS.includes(dead), `${dead} must not be a known effect`);
  }
  for (const real of ["Burst", "Sparks", "Weak Lightning", "Circle Glow", "Glow", "Black Flash", "Melee Trail", "Flames"]) {
    assert.ok(VISUAL_EFFECTS.includes(real), `${real} must be a known effect`);
  }
});

test("ATTACK_TYPES is the real 5-value enum", () => {
  assert.deepEqual([...ATTACK_TYPES], ["Melee", "Bullet", "Explosion", "Swarm", "Domain"]);
});

test("W_ANIM_USE_UNK: format-valid but uncataloged ANIM_USE pairs warn (docs12 rec 3)", () => {
  // Not in the curated ANIMS reference (community codes ship pairs we don't list).
  const unk = issuesOf([{ K_NAME: "ANIM", ANIM_USE: [2, 99], PREVIEW: [0, 1] }]);
  assert.ok(unk.some((i) => i.code === "W_ANIM_USE_UNK" && i.severity === "warning"), JSON.stringify(unk));
  // Cataloged pair stays silent.
  const known = issuesOf([{ K_NAME: "ANIM", ANIM_USE: [1, 5], PREVIEW: [0, 1] }]);
  assert.ok(!known.some((i) => i.code === "W_ANIM_USE_UNK"), JSON.stringify(known));
  // Malformed pairs keep the existing W_ANIM_BAD_USE — no double warn.
  const bad = issuesOf([{ K_NAME: "ANIM", ANIM_USE: [0, 1], PREVIEW: [0, 1] }]);
  assert.ok(bad.some((i) => i.code === "W_ANIM_BAD_USE"));
  assert.ok(!bad.some((i) => i.code === "W_ANIM_USE_UNK"));
});

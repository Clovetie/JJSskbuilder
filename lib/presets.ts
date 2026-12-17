// Starter presets — the recipes from docs/research/05-starter-recipes.md,
// encoded as editable skills so humans and agents can load them instantly.

import type { Block, ParsedSkill, Preset } from "./types";

const block = (K_NAME: string, fields: Record<string, unknown> = {}): Block => ({ K_NAME, ...fields });

function skill(
  name: string,
  slot: ParsedSkill["slot"],
  line: Block[],
  opts: Partial<ParsedSkill> = {}
): ParsedSkill {
  return {
    name,
    slot,
    key: slot === "SKILL" ? 1 : undefined,
    cooldown: slot === "SKILL" ? 5 : undefined,
    line,
    req: [],
    prop: [],
    ...opts,
  };
}

/** 1 — Custom M1 4-Hit & Downslam (one representative hit of the chain). */
const m1: ParsedSkill[] = [
  skill("M1-1 Straight", "MELEE", [
    block("SFX", { ID: 4571259077, SPEED: 1, VOLUME: 1 }),
    block("ANIM", { ANIM_USE: [1, 5], PREVIEW: [0, 0.45], SPEED: 1 }),
    block("WAIT", { TIME: 0.12 }),
    block("HITBOX", { SIZE: "5, 5, 5", POSITION: "0, 0, 3", DAMAGE: 3.5, STUN: 0.45, "ATTACK TYPE": "Melee" }),
    block("SFX", { ID: 8595975878, SPEED: 1, VOLUME: 1 }),
    block("STATE", { STATE: "NoM1", VALUE: 1, TIME: 0.15, "CANCEL ON END": true }),
  ], { key: 1, cooldown: 0 }),
  skill("M1-2 Straight", "MELEE", [
    block("SFX", { ID: 4571259077, SPEED: 0.9, VOLUME: 1 }),
    block("WAIT", { TIME: 0.12 }),
    block("HITBOX", { SIZE: "5, 5, 5", POSITION: "0, 0, 3", DAMAGE: 3.5, STUN: 0.5, "ATTACK TYPE": "Melee" }),
    block("SFX", { ID: 8595975458, SPEED: 1.2, VOLUME: 1 }),
    block("VELO", { FORCE: "0, 0, 20", TIME: 0.12, "LAST HIT": false }),
  ], { key: 1, cooldown: 0 }),
  skill("M1-3 Straight", "MELEE", [
    block("SFX", { ID: 4571259077, SPEED: 1.1, VOLUME: 1 }),
    block("WAIT", { TIME: 0.12 }),
    block("HITBOX", { SIZE: "5, 5, 5", POSITION: "0, 0, 3", DAMAGE: 3.5, STUN: 0.5, "ATTACK TYPE": "Melee" }),
    block("SFX", { ID: 8595975878, SPEED: 1, VOLUME: 1 }),
  ], { key: 1, cooldown: 0 }),
  skill("M1-4 Downslam", "MELEE", [
    block("AIR", { FLIP: false }),
    block("SFX", { ID: 4571259077, SPEED: 1.15, VOLUME: 1 }),
    block("WAIT", { TIME: 0.14 }),
    block("HITBOX", { SIZE: "6, 6, 6", POSITION: "0, -2, 4", DAMAGE: 5, STUN: 0.8, "ATTACK TYPE": "Melee" }),
    block("VELO", { FORCE: "0, -30, 12", TIME: 0.25, RAGDOLL: true, "LAST HIT": true }),
    block("SFX", { ID: 3778609188, VOLUME: 1 }),
  ], { key: 1, cooldown: 0 }),
];

/** 2 — Black Flash (16s CD). */
const blackFlash: ParsedSkill[] = [
  skill("Gap Closer", "SKILL", [
    block("STATE", { STATE: "SpeedMultiplier", VALUE: 1.75, TIME: 0.7, "CANCEL ON END": true }),
    block("SFX", { ID: 4909206080, VOLUME: 0.8 }),
    block("WAIT", { TIME: 0.35 }),
  ], { key: 2, cooldown: 8 }),
  skill("Black Flash", "SKILL", [
    block("ANIM", { ANIM_USE: [1, 5], PREVIEW: [0, 1.13], SPEED: 1 }),
    block("SFX", { ID: 4571259077, SPEED: 0.85, VOLUME: 1 }),
    block("WAIT", { TIME: 0.28 }),
    block("HITBOX", { SIZE: "7, 7, 8", POSITION: "0, 0, 4", DAMAGE: 16, STUN: 1.4, "ATTACK TYPE": "Melee" }),
    block("SFX", { ID: 91186117342, VOLUME: 1 }),
    block("VISUAL", { EFFECT: "Black Flash", COLOR: "220, 20, 40", "ALT COLOR": "255, 90, 90", TIME: 1.2, "LAST HIT": 0.5, AMOUNT: 1.4 }),
    block("VISUAL", { EFFECT: "Slash", COLOR: "220, 20, 40", TIME: 0.5, "LAST HIT": 0.5 }),
    block("STATE", { STATE: "Stun", VALUE: 1, TIME: 1.4, "CANCEL ON END": true }),
  ], { key: 1, cooldown: 16 }),
];

/** 3 — Counter Riposte (14s CD) with a real BRANCH target. */
const counter: ParsedSkill[] = [
  skill("Cursed Counter", "SKILL", [
    block("SFX", { ID: 4306994267, VOLUME: 1 }),
    block("STATE", { STATE: "IFrame", VALUE: 1, TIME: 0.85, "CANCEL ON END": true }),
    block("COUNTER", { "ATTACK TYPE2": "Melee", TIME: 0.85, STUN: 1.3, "CANCEL ENEMY": true, BRANCH: "Riposte" }),
    block("WAIT", { TIME: 0.1 }),
  ], {
    key: 3,
    cooldown: 14,
    branches: {
      Riposte: [
        block("WAIT", { TIME: 0.2 }),
        block("HITBOX", { SIZE: "8, 6, 8", POSITION: "0, 0, 4", DAMAGE: 12, STUN: 1.2, "ATTACK TYPE": "Melee" }),
        block("SFX", { ID: 9125669515, VOLUME: 1 }),
        block("VISUAL", { EFFECT: "Spark", COLOR: "255, 220, 120", TIME: 0.6, "LAST HIT": 0.5 }),
      ],
    },
  }),
];

/** 4 — Air Variant: launcher + air-only Sky Spike. */
const airVariant: ParsedSkill[] = [
  skill("Uppercut Launcher", "SKILL", [
    block("SFX", { ID: 4571259077, SPEED: 1.05, VOLUME: 1 }),
    block("VELO", { FORCE: "0, 32, 8", TIME: 0.3 }),
    block("WAIT", { TIME: 0.14 }),
    block("HITBOX", { SIZE: "6, 8, 6", POSITION: "0, 2, 3", DAMAGE: 7, STUN: 1.1, "ATTACK TYPE": "Melee" }),
    block("SFX", { ID: 8595975878, VOLUME: 1 }),
  ], { key: 1, cooldown: 9 }),
  skill("Sky Spike", "SKILL", [
    block("AIR", { FLIP: false }),
    block("ANIM", { ANIM_USE: [1, 1], PREVIEW: [0, 0.6] }),
    block("VELO", { FORCE: "0, -40, 14", TIME: 0.35, "LAST HIT": false }),
    block("WAIT", { TIME: 0.18 }),
    block("HITBOX", { SIZE: "9, 9, 9", POSITION: "0, -3, 4", DAMAGE: 11, STUN: 1.2, "ATTACK TYPE": "Explosion" }),
    block("SFX", { ID: 3778609188, VOLUME: 1 }),
    block("VISUAL", { EFFECT: "Explosion", COLOR: "255, 160, 60", TIME: 0.8, AMOUNT: 1.2 }),
  ], { key: 2, cooldown: 11 }),
];

/*
 * ── Use-twice · Double window (docs 15, §6) ─────────────────────────────
 * prop { VAR: "<tag>" } lets the skill fire again during its cooldown while
 * the tag lasts; the head CHECK ==1 routes that second press into the Double
 * branch. Every path ends with CLEAR-THEN-SET of the window tag, so a stale
 * value can never keep the window open. Lineage: real framework export
 * fw/usetwice.txt (TOOL TIP "use twice") + the handbook's VAR pattern.
 */
const echoWindow = (value: number, time: number) =>
  block("TAG", {
    TAG: "EchoReady",
    VALUE: value,
    TIME: time,
    SET: true,
    "ADD/REMOVE": "Add",
    "LAST HIT": -1,
  });

const useTwice: ParsedSkill[] = [
  skill(
    "Echo Strike",
    "SKILL",
    [
      // Second press inside 1.5s routes to Echo Double (fires on cooldown).
      block("TAG", {
        TAG: "EchoReady",
        VALUE: 1,
        TIME: 0,
        CHECK: "true",
        "ADD/REMOVE": "Add",
        BRANCH: "Echo Double",
        "LAST HIT": -1,
      }),
      block("ANIM", { ANIM_USE: [1, 5], PREVIEW: [0, 0.45], SPEED: 1 }),
      block("SFX", { ID: 4571259077, VOLUME: 1 }),
      block("WAIT", { TIME: 0.15 }),
      block("HITBOX", { SIZE: "5, 6, 6", POSITION: "0, 0, 3.5", DAMAGE: 4.5, STUN: 0.9, "ATTACK TYPE": "Melee" }),
      block("VISUAL", { EFFECT: "Glow", COLOR: "255, 170, 40", "ALT COLOR": "255, 90, 120", OPACITY: 0, "ALT OPACITY": 1, TIME: 0.25, "LAST HIT": -1 }),
      block("SFX", { ID: 8595975878, VOLUME: 1 }),
      block("WAIT", { TIME: 0.75 }),
      echoWindow(0, 0),
      echoWindow(1, 1.5),
    ],
    {
      key: 1,
      cooldown: 6,
      prop: { VAR: "EchoReady" },
      extra: { "TOOL TIP": "First cast opens a 1.5s window; press again for Echo Double — it fires on cooldown while EchoReady lasts." },
      branches: {
        "Echo Double": {
          Req: [],
          Line: [
            block("ANIM", { ANIM_USE: [1, 10], PREVIEW: [0, 1.33], SPEED: 1 }),
            block("SFX", { ID: 3778609188, VOLUME: 1.3 }),
            block("WAIT", { TIME: 0.4 }),
            block("HITBOX", { SIZE: "7, 9, 7", POSITION: "0, 1, 4", DAMAGE: 9, STUN: 1.2, "ATTACK TYPE": "Melee", BLOCKABLE: false }),
            block("VISUAL", { EFFECT: "Glow", COLOR: "255, 170, 40", "ALT COLOR": "255, 90, 120", OPACITY: 0, "ALT OPACITY": 1, TIME: 0.3, "LAST HIT": -1 }),
            block("SFX", { ID: 8595975878, VOLUME: 1 }),
            block("WAIT", { TIME: 1 }),
            echoWindow(0, 0),
          ],
        },
      },
    },
  ),
];

/*
 * ── Percentage damage (docs 15, §6) ─────────────────────────────────────
 * The HITBOX's BRANCH TARGET runs the branch AS THE VICTIM, so its HP gates
 * read their own health and each rung deals a flat cut that scales against
 * their max HP — the binary-ladder step toward 20% of current health. The
 * HP gate lives on the BRANCH DEFINITION (Req): the game jumps to "Rend High"
 * only while the victim is above 100 HP, else continues to "Rend Low". The
 * preview cannot evaluate gates and shows the ungated rung.
 */
const percentDamage: ParsedSkill[] = [
  skill(
    "Sanguine Rend",
    "SKILL",
    [
      block("ANIM", { ANIM_USE: [1, 13], PREVIEW: [0, 1], SPEED: 1 }),
      block("SFX", { ID: 8595975458, VOLUME: 1 }),
      block("WAIT", { TIME: 0.3 }),
      block("HITBOX", { SIZE: "5, 6, 8", POSITION: "0, 0, 4", DAMAGE: 2, STUN: 1.2, "ATTACK TYPE": "Melee", "BRANCH TARGET": "Rend" }),
      block("VISUAL", { EFFECT: "Glow", COLOR: "255, 170, 40", "ALT COLOR": "255, 90, 120", OPACITY: 0, "ALT OPACITY": 1, TIME: 0.25, "LAST HIT": -1 }),
      block("WAIT", { TIME: 0.8 }),
    ],
    {
      key: 1,
      cooldown: 10,
      extra: { "TOOL TIP": "On hit the victim runs Rend: high-health targets lose 20 HP, low-health targets 10 — flat cuts tuned as % of a health step." },
      branches: {
        Rend: {
          Req: [],
          Line: [
            block("BRANCH", { BRANCH: "Rend High" }),
            block("BRANCH", { BRANCH: "Rend Low" }),
          ],
        },
        "Rend High": { Req: [{ K_NAME: "HP", AMOUNT: 100 }], Line: [block("HPGIB", { AMOUNT: -20 })] },
        "Rend Low": { Req: [], Line: [block("HPGIB", { AMOUNT: -10 })] },
      },
    },
  ),
];

export const PRESETS: Preset[] = [
  {
    id: "use-twice",
    name: "Use-twice (Double window)",
    description:
      "Press the skill once to open a 1.5s window, press it again during the window for the empowered Echo Double — it fires on cooldown because the skill carries prop VAR EchoReady. Every path clear-then-sets the window tag so it can never go stale. From docs 15 and the real framework export.",
    difficulty: "Intermediate",
    skills: useTwice,
  },
  {
    id: "percent-damage",
    name: "Percentage damage (20% ladder)",
    description:
      "A hitbox BRANCH TARGET runs the branch as the victim: HP gates read THEIR health, so the binary ladder deals 20 HP to healthy targets and 10 HP to wounded ones — flat cuts as a step toward 20% of current health. Try it against the dummy's HP bar.",
    difficulty: "Advanced",
    skills: percentDamage,
  },
  {
    id: "m1-starter",
    name: "Custom M1 4-Hit & Downslam",
    description: "Snappy melee chain: pitch-varied swings, forward lunge, air-only downslam ender.",
    difficulty: "Beginner",
    skills: m1,
  },
  {
    id: "black-flash",
    name: "Black Flash",
    description: "0.28s deliberate windup into a 16-damage crimson impact with hit-confirmation VFX.",
    difficulty: "Beginner",
    skills: blackFlash,
  },
  {
    id: "counter-riposte",
    name: "Cursed Counter & Riposte",
    description: "Native COUNTER parry window that branches into a punishing riposte hitbox.",
    difficulty: "Beginner",
    skills: counter,
  },
  {
    id: "air-variant",
    name: "Launcher → Air-Only Sky Spike",
    description: "Grounded uppercut into an AIR-gated downward slam — the classic variant pattern.",
    difficulty: "Intermediate",
    skills: airVariant,
  },
];

export function clonePreset(id: string): Preset | undefined {
  const p = PRESETS.find((x) => x.id === id);
  if (!p) return undefined;
  return JSON.parse(JSON.stringify(p)) as Preset;
}

// KLUv/... codec: base64(zstd(JSON)) ⇄ parsed skills.
// Compression runs server-side via Node's native zlib (Node ≥ 22.15 ships zstd).
// See docs/research/02-klvu-code-format.md for the format spec.

import { zstdCompressSync, zstdDecompressSync } from "node:zlib";
import { KluvError, type KluvDoc, type ParsedSkill, type SkillBody, type SkillBranch, type SkillEntry, type SlotType } from "./types";

const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const SLOT_TYPES: SlotType[] = ["SKILL", "SPECIAL", "AWAKENING", "MELEE", "CHASE"];

function isSlot(v: unknown): v is SlotType {
  return typeof v === "string" && (SLOT_TYPES as string[]).includes(v);
}

function parseBody(entry: SkillEntry): SkillBody {
  if (typeof entry.DATA !== "string") {
    // Library/marker entries (CorvusYT's "[MESHS]" section header) ship with
    // no DATA at all — keep them visible as empty-timeline skills instead of
    // failing the whole import. DATA present but unparseable still throws.
    return { Line: [], Req: [], Prop: [] };
  }
  let body: SkillBody;
  try {
    body = JSON.parse(entry.DATA) as SkillBody;
  } catch {
    throw new KluvError("E_BAD_DATA", `Skill "${entry.NAME || entry.K_NAME}" DATA is not valid JSON`);
  }
  if (!Array.isArray(body.Line)) {
    throw new KluvError("E_BAD_DATA", `Skill "${entry.NAME || entry.K_NAME}" has no Line array`);
  }
  return body;
}

/** Decode a full KLUv/... string into the game's outer JSON array. */
export function decodeCode(code: string): KluvDoc {
  const trimmed = code.trim();
  if (!trimmed) throw new KluvError("E_EMPTY_CODE", "Code is empty");
  if (!trimmed.startsWith("KLUv/")) {
    throw new KluvError("E_BAD_PREFIX", 'Code must start with "KLUv/" (case-sensitive)');
  }
  let buf: Buffer;
  try {
    buf = Buffer.from(trimmed, "base64");
  } catch {
    throw new KluvError("E_BAD_BASE64", "Code is not valid base64");
  }
  if (buf.length < 8 || !buf.subarray(0, 4).equals(MAGIC)) {
    throw new KluvError(
      "E_BAD_MAGIC",
      "Decoded bytes are not a Zstandard frame — the code is corrupted or was truncated when copied"
    );
  }
  let json: string;
  try {
    json = zstdDecompressSync(buf).toString("utf8");
  } catch {
    throw new KluvError(
      "E_TRUNCATED",
      "Zstandard decompression failed — most often a truncated paste (copy the entire code)"
    );
  }
  let doc: unknown;
  try {
    doc = JSON.parse(json);
  } catch {
    throw new KluvError("E_BAD_JSON", "Decompressed payload is not valid JSON");
  }
  if (!Array.isArray(doc)) throw new KluvError("E_BAD_DOC", "Top level must be an array of skill entries");
  return doc as KluvDoc;
}

/** Encode the game's outer JSON array back into a KLUv/... string. */
export function encodeCode(doc: KluvDoc): string {
  const json = JSON.stringify(doc);
  const compressed = zstdCompressSync(Buffer.from(json, "utf8"));
  if (!compressed.subarray(0, 4).equals(MAGIC)) {
    throw new KluvError("E_ENCODE", "zstd output missing magic header");
  }
  return compressed.toString("base64");
}

/** Entry → editable ParsedSkill (body parsed, unknown fields preserved). */
/** Community exports ship placeholder awakening durations (Meguna: 1e44) that
 *  break timers and previews. Clamp AWAKENING DURATION to [0, 3600] s on
 *  import; sane values pass through untouched (Dio's Greatest High = 60).
 *  Non-finite garbage → 0. Docs12 recommendation 4. */
function clampAwkDuration(v: unknown): number | undefined {
  if (v === undefined) return undefined;
  const n = typeof v === "number" ? v : Number.parseFloat(String(v));
  if (!Number.isFinite(n)) return 0;
  return Math.min(3600, Math.max(0, n));
}

export function parseEntry(entry: SkillEntry): ParsedSkill {
  if (!isSlot(entry.K_NAME)) {
    throw new KluvError("E_BAD_SLOT", `Unknown slot type "${String(entry.K_NAME)}"`);
  }
  const body = parseBody(entry);
  const { NAME, K_NAME, KEY, COOLDOWN, ADD, DURATION, DELAY, DATA, ...rawExtra } = entry;
  void DATA;
  // A pre-fix export spread a tooltip string into the entry, leaking its
  // characters as indexed keys ("0"…"90"). Rejoin a pure char-spread back
  // into a real tool tip; drop the junk if it is mixed with real fields —
  // never carry numeric keys into the studio or a re-export.
  const numeric = Object.keys(rawExtra).filter((k) => /^\d+$/.test(k));
  let extra: Record<string, unknown> = rawExtra;
  if (numeric.length === Object.keys(rawExtra).length && numeric.length > 0) {
    const rejoined = numeric
      .sort((a, b) => Number(a) - Number(b))
      .map((k) => String((rawExtra as Record<string, unknown>)[k]))
      .join("");
    extra = { "TOOL TIP": rejoined };
  } else if (numeric.length > 0) {
    extra = Object.fromEntries(Object.entries(rawExtra).filter(([k]) => !/^\d+$/.test(k)));
  }
  return {
    name: NAME ?? "",
    slot: K_NAME,
    key: KEY,
    cooldown: COOLDOWN,
    add: ADD,
    duration: K_NAME === "AWAKENING" ? clampAwkDuration(DURATION) : DURATION,
    delay: DELAY,
    line: body.Line,
    req: Array.isArray(body.Req) ? body.Req : [],
    // Real game exports carry Prop as an object ({REP, DMG, …}); studio
    // bodies used arrays. Preserve whichever shape arrived — never coerce
    // an object to [] (that silently dropped melee DMG/REP on import).
    prop: (body.Prop ?? []) as ParsedSkill["prop"],
    // The game's key is `Branch`; older studio exports used `Branches`.
    branches: ((body.Branch ?? body.Branches) as Record<string, SkillBranch> | undefined) ?? undefined,
    extra: Object.keys(extra).length ? extra : undefined,
  };
}

/** ParsedSkill → game entry (DATA re-stringified; quirk: empty Req/Prop → []). */
export function buildEntry(skill: ParsedSkill): SkillEntry {
  const body: SkillBody = { Line: skill.line, Req: skill.req, Prop: skill.prop ?? [] };
  if (skill.branches && Object.keys(skill.branches).length) {
    // Always write the GAME shape: key "Branch", values { Line, Req }.
    // (Verified against game/template exports — see docs/research/02.)
    body.Branch = Object.fromEntries(
      Object.entries(skill.branches).map(([label, b]) => [
        label,
        Array.isArray(b) ? { Line: b, Req: [] } : b,
      ])
    );
  }
  // `extra` must be a plain object: vessel.json shipped tooltip prose in a
  // string `extra`, and spreading a string leaks its characters as indexed
  // keys ("0"…"101") into the exported entry — real game entries never have
  // those, and the game misbehaves on import. A string extra IS the tool tip.
  const rawExtra = skill.extra as Record<string, unknown> | string | undefined;
  const extraObj: Record<string, unknown> =
    typeof rawExtra === "string"
      ? { "TOOL TIP": rawExtra }
      : rawExtra && typeof rawExtra === "object" && !Array.isArray(rawExtra)
        ? Object.fromEntries(Object.entries(rawExtra).filter(([k]) => !/^\d+$/.test(k)))
        : {};
  const entry: SkillEntry = {
    NAME: skill.name,
    K_NAME: skill.slot,
    ...extraObj,
    DATA: JSON.stringify(body),
  };
  if (skill.slot === "SKILL") {
    entry.KEY = skill.key ?? 1;
    entry.COOLDOWN = skill.cooldown ?? 5;
    if (skill.add !== undefined) entry.ADD = skill.add;
    // Real game exports always carry a TOOL TIP on skills (blank is fine).
    if (entry["TOOL TIP"] === undefined) entry["TOOL TIP"] = "";
  }
  if (skill.slot === "SPECIAL" || skill.slot === "CHASE") {
    // Real exports always carry COOLDOWN on special/chase entries.
    if (entry.COOLDOWN === undefined) entry.COOLDOWN = skill.cooldown ?? 0;
  }
  if (skill.slot === "AWAKENING") {
    entry.DURATION = skill.duration ?? 0;
    entry.DELAY = skill.delay ?? 0;
    // Real game awakenings always carry COLOR (two RGB triplets, e.g.
    // "0,255,0 0,128,0"); without it the game's aura falls back oddly.
    if (entry.COLOR === undefined) entry.COLOR = "255,255,255";
  }
  // Roblox quirk: an absent table serializes as []; keep it consistent.
  if (entry.K_NAME === "SKILL" && entry.ADD === undefined) entry.ADD = false;
  return entry;
}

export function skillsToDoc(skills: ParsedSkill[]): KluvDoc {
  return skills.map(buildEntry);
}

export function docToSkills(doc: KluvDoc): ParsedSkill[] {
  return doc.map(parseEntry);
}

/** High-level convenience used by the API routes. */
export function decodeToSkills(code: string): ParsedSkill[] {
  return docToSkills(decodeCode(code));
}

export function encodeFromSkills(skills: ParsedSkill[]): string {
  return encodeCode(skillsToDoc(skills));
}

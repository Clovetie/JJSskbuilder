import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { buildCharacter } from "@/lib/character";
import { parseTagString } from "@/lib/tagstring";
import type { Character } from "@/lib/types";

export const runtime = "nodejs";

export const CHARACTERS_DIR = path.join(process.cwd(), "characters");

async function readCharacterFile(file: string): Promise<Character | null> {
  if (!/^[a-z0-9][a-z0-9-]*\.json$/.test(file)) return null;
  try {
    const raw = await fs.readFile(path.join(CHARACTERS_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as Character;
    parsed.slug = file.replace(/\.json$/, "");
    return parsed;
  } catch {
    return null;
  }
}

/** GET /api/characters — list the characters committed to characters/*.json */
export async function GET() {
  try {
    const files = (await fs.readdir(CHARACTERS_DIR)).filter((f) => f.endsWith(".json")).sort();
    const list = [];
    for (const file of files) {
      const c = await readCharacterFile(file);
      if (!c) continue;
      list.push({
        slug: c.slug,
        name: c.name,
        base: c.base,
        author: c.author,
        description: c.description,
        mechanic: c.mechanic,
        skills: Array.isArray(c.skills) ? c.skills.length : 0,
      });
    }
    return NextResponse.json({ ok: true, characters: list });
  } catch {
    return NextResponse.json({ ok: true, characters: [] });
  }
}

/** POST /api/characters — validate + simulate + encode a drafted character.
 *  Body: { character: Character, tags?: "Flames=5" | {Flames: 5} } */
export async function POST(req: Request) {
  let body: { character?: Character; tags?: unknown };
  try {
    body = (await req.json()) as { character?: Character; tags?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: { code: "E_BAD_BODY", message: "Body must be JSON" } }, { status: 400 });
  }
  if (!body.character) {
    return NextResponse.json(
      { ok: false, error: { code: "E_BAD_BODY", message: 'Body must be { "character": { name, base, skills: [...] } }' } },
      { status: 400 }
    );
  }
  let tags: Record<string, number> | undefined;
  if (typeof body.tags === "string") tags = parseTagString(body.tags);
  else if (body.tags && typeof body.tags === "object" && !Array.isArray(body.tags)) {
    tags = body.tags as Record<string, number>;
  }
  const build = buildCharacter(body.character, { tags });
  return NextResponse.json({ ...build });
}

import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { buildCharacter } from "@/lib/character";
import { parseTagString } from "@/lib/tagstring";
import type { Character } from "@/lib/types";

export const runtime = "nodejs";

const CHARACTERS_DIR = path.join(process.cwd(), "characters");

/** GET /api/characters/[id] — full character + live validation & simulation.
 *  Query: ?tags=Flames=5 seeds the simulator's tag store. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    return NextResponse.json({ ok: false, error: { code: "E_BAD_ID", message: "Invalid character id" } }, { status: 400 });
  }
  let character: Character;
  try {
    const raw = await fs.readFile(path.join(CHARACTERS_DIR, `${id}.json`), "utf8");
    character = JSON.parse(raw) as Character;
    character.slug = id;
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "E_NOT_FOUND", message: `Character "${id}" not found` } },
      { status: 404 }
    );
  }
  const url = new URL(req.url);
  const tagStr = url.searchParams.get("tags") ?? undefined;
  const tags = tagStr ? parseTagString(tagStr) : undefined;
  const build = buildCharacter(character, { tags });
  return NextResponse.json({ ...build, character });
}

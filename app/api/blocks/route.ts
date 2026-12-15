import { NextResponse } from "next/server";
import { BLOCKS, BLOCK_NAMES } from "@/lib/blocks";
import { ANIMS, BASES, SOUND_IDS, STATES, VISUAL_EFFECTS } from "@/lib/gamedata";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    blocks: BLOCKS,
    blockNames: BLOCK_NAMES,
    gamedata: {
      soundIds: SOUND_IDS,
      visualEffects: VISUAL_EFFECTS,
      states: STATES,
      anims: ANIMS,
      bases: BASES,
    },
    docs: {
      format: "docs/research/02-klvu-code-format.md",
      blocks: "docs/research/03-block-reference.md",
      agents: "AGENTS.md",
    },
  });
}

import { NextResponse } from "next/server";
import { simulateSkill } from "@/lib/simulate";
import { validateSkills } from "@/lib/validate";
import type { ParsedSkill } from "@/lib/types";

export const runtime = "nodejs";

/** POST /api/skills/simulate — deterministic event log for one skill. */
export async function POST(req: Request) {
  let body: { skill?: ParsedSkill; assumeHit?: boolean; tags?: Record<string, number> };
  try {
    body = (await req.json()) as { skill?: ParsedSkill; assumeHit?: boolean };
  } catch {
    return NextResponse.json({ ok: false, error: { code: "E_BAD_BODY", message: "Body must be JSON" } }, { status: 400 });
  }
  if (!body.skill || !Array.isArray(body.skill.line)) {
    return NextResponse.json(
      { ok: false, error: { code: "E_BAD_BODY", message: 'Body must be { "skill": { name, slot, line: [...] } }' } },
      { status: 400 }
    );
  }
  const report = validateSkills([body.skill]);
  const sim = simulateSkill(body.skill, {
    assumeHit: body.assumeHit === true,
    tags: body.tags && typeof body.tags === "object" ? body.tags : undefined,
  });
  return NextResponse.json({ ok: true, report, sim });
}

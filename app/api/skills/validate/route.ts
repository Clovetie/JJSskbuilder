import { NextResponse } from "next/server";
import { validateSkills } from "@/lib/validate";
import type { ParsedSkill } from "@/lib/types";

export const runtime = "nodejs";

/** POST /api/skills/validate — lint a document (no encoding involved). */
export async function POST(req: Request) {
  let body: { skills?: ParsedSkill[] };
  try {
    body = (await req.json()) as { skills?: ParsedSkill[] };
  } catch {
    return NextResponse.json({ ok: false, error: { code: "E_BAD_BODY", message: "Body must be JSON" } }, { status: 400 });
  }
  if (!Array.isArray(body.skills)) {
    return NextResponse.json(
      { ok: false, error: { code: "E_BAD_BODY", message: 'Body must be { "skills": [...] }' } },
      { status: 400 }
    );
  }
  const report = validateSkills(body.skills);
  return NextResponse.json({ ok: true, report });
}

/** Also expose simulation under /api/skills/validate?mode=simulate for agents
 *  that only want one endpoint — see POST /api/skills/simulate for the
 *  canonical route. */
export async function GET() {
  return NextResponse.json({
    ok: true,
    usage: "POST { skills: [...] } → { report } — or POST /api/skills/simulate { skill }",
  });
}

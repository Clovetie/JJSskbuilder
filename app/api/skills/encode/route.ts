import { NextResponse } from "next/server";
import { encodeFromSkills } from "@/lib/klvu";
import { validateSkills } from "@/lib/validate";
import type { ParsedSkill } from "@/lib/types";

export const runtime = "nodejs";

/** POST /api/skills/encode — editable skills → KLUv import code. */
export async function POST(req: Request) {
  let body: { skills?: ParsedSkill[] };
  try {
    body = (await req.json()) as { skills?: ParsedSkill[] };
  } catch {
    return NextResponse.json({ ok: false, error: { code: "E_BAD_BODY", message: "Body must be JSON" } }, { status: 400 });
  }
  const skills = Array.isArray(body.skills) ? body.skills : null;
  if (!skills) {
    return NextResponse.json(
      { ok: false, error: { code: "E_BAD_BODY", message: 'Body must be { "skills": [...] }' } },
      { status: 400 }
    );
  }
  const report = validateSkills(skills);
  try {
    const code = encodeFromSkills(skills);
    return NextResponse.json({ ok: true, code, report });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: { code: "E_ENCODE", message: e instanceof Error ? e.message : "Encode failed" } },
      { status: 422 }
    );
  }
}

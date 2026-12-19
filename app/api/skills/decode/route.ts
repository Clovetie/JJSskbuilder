import { NextResponse } from "next/server";
import { decodeToSkills } from "@/lib/klvu";
import { validateSkills } from "@/lib/validate";
import { KluvError } from "@/lib/types";

export const runtime = "nodejs";

/** POST /api/skills/decode — KLUv code → editable skills + a validation report. */
export async function POST(req: Request) {
  let body: { code?: string };
  try {
    body = (await req.json()) as { code?: string };
  } catch {
    return NextResponse.json({ ok: false, error: { code: "E_BAD_BODY", message: "Body must be JSON" } }, { status: 400 });
  }
  try {
    const skills = decodeToSkills(body.code ?? "");
    const report = validateSkills(skills);
    return NextResponse.json({ ok: true, skills, report });
  } catch (e) {
    const err = e instanceof KluvError ? e : null;
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: err?.code ?? "E_DECODE",
          message: e instanceof Error ? e.message : "Failed to decode code",
        },
      },
      { status: 422 }
    );
  }
}

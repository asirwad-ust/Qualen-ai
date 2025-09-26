import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const requirementIds: string[] = Array.isArray(body?.requirementIds) ? body.requirementIds : [];
    if (!requirementIds.length) {
      return NextResponse.json({ error: "requirementIds[] required" }, { status: 400 });
    }

    // Use real Gemini-backed generator (falls back to mock if GEMINI_API_KEY missing)
    const { generateTestsFromRequirements } = await import("@/lib/gemini");
    const tests = await generateTestsFromRequirements(requirementIds, { context: body?.context });

    // Persist to our store (BigQuery mock or real BigQuery impl behind lib)
    const { saveTestCases } = await import("@/lib/bigquery");
    await saveTestCases(
      tests.map((t) => ({
        id: t.id,
        requirement: t.requirement,
        type: t.type,
        status: t.status,
        steps: t.steps,
      }))
    );

    return NextResponse.json({ ok: true, tests });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Generation failed" }, { status: 500 });
  }
}
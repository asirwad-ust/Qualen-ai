import { NextResponse } from "next/server";

export async function GET() {
  try {
    const { listTestCases } = await import("@/lib/bigquery");
    const tests = await listTestCases();

    // Build matrix: requirement -> [test ids]
    const byReq = new Map<string, string[]>();
    for (const t of tests) {
      if (!byReq.has(t.requirement)) byReq.set(t.requirement, []);
      byReq.get(t.requirement)!.push(t.id);
    }

    const matrix = Array.from(byReq.entries()).map(([requirement, ids]) => ({ requirement, tests: ids }));
    return NextResponse.json({ ok: true, matrix });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Trace fetch failed" }, { status: 500 });
  }
}
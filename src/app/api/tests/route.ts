import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const unpushed = searchParams.get('unpushed') === 'true';
    const requirement = searchParams.get('requirement') || undefined;
    
    const { listTestCases } = await import("@/lib/bigquery");
    const tests = await listTestCases(
      unpushed || requirement
        ? { ...(unpushed ? { unpushed: true } : {}), ...(requirement ? { requirement } : {}) }
        : {}
    );
    return NextResponse.json({ ok: true, tests });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to list tests" }, { status: 500 });
  }
}
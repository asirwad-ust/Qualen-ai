import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const { getRequirementById } = await import("@/lib/bigquery");
    const requirement = await getRequirementById(id);
    if (!requirement) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, requirement });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message || "Failed to fetch requirement" }, { status: 500 });
  }
}
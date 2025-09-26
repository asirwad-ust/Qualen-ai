import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { listRequirements } = await import("@/lib/bigquery");
    const url = new URL(request.url);
    const status = url.searchParams.get("status");

    // Only pass status if it matches the allowed union
    const allowedStatuses = ["Processed", "Pending", "Error"] as const;
    type AllowedStatus = (typeof allowedStatuses)[number];
    const statusFilter = allowedStatuses.includes(status as AllowedStatus)
      ? { status: status as AllowedStatus }
      : undefined;

    const requirements = await listRequirements(statusFilter);
    return NextResponse.json({ ok: true, requirements });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e.message || "Failed to list requirements" },
      { status: 500 }
    );
  }
}
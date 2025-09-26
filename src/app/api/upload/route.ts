import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
    }
    const form = await req.formData();
    const files = form.getAll("files");
    const title = form.get("title")?.toString() || "Untitled";
    const description = form.get("description")?.toString() || "";

    if (!files.length && !title.trim() && !description.trim()) {
      return NextResponse.json({ error: "Provide at least a title/description or a file" }, { status: 400 });
    }

    // Generate one or more IDs (one per file, or a single ID when there are no files)
    const base = Date.now();
    const makeId = (n: number) => `REQ-${(base + n).toString().slice(-6)}`;
    const requirementIds: string[] = files.length
      ? Array.from({ length: files.length }, (_v, i) => makeId(i))
      : [makeId(0)];

    // Persist requirements (one per ID). For multiple files, reuse the same title/description for now (MVP)
    try {
      const { saveRequirements } = await import("@/lib/bigquery");
      const now = new Date().toISOString();
      await saveRequirements(
        requirementIds.map((id) => ({
          id,
          title,
          description,
          status: "Pending",
          createdAt: now,
          createdBy: "System",
        })) as any
      );
    } catch (e) {
      // Allow in-memory fallback without failing the request
      console.warn("Failed to persist requirements, using in-memory fallback if available:", (e as any)?.message);
    }

    return NextResponse.json({ ok: true, title, description, count: files.length, requirementIds });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Upload failed" }, { status: 500 });
  }
}
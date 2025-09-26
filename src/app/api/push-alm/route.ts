import { NextResponse } from "next/server";

type Body = { provider: string; testIds: string[]; projectKey?: string; issueType?: string };

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as Partial<Body>;
    if (!body.provider || !Array.isArray(body.testIds) || body.testIds.length === 0) {
      return NextResponse.json({ error: "provider and testIds[] required" }, { status: 400 });
    }

    // JIRA integration
    if (body.provider.toLowerCase() === "jira") {
      const baseUrl = process.env.JIRA_BASE_URL || process.env.JIRA_HOST; // prefer JIRA_BASE_URL, fallback to legacy JIRA_HOST
      const email = process.env.JIRA_EMAIL;
      const apiToken = process.env.JIRA_API_TOKEN;
      // Require explicit projectKey in the request body for clarity and safety
      const projectKey = (body.projectKey || "").trim();
      const issueType = body.issueType || process.env.JIRA_ISSUE_TYPE || "Task";

      if (!projectKey) {
        return NextResponse.json(
          { error: "Jira projectKey is required in request body" },
          { status: 400 }
        );
      }

      if (!baseUrl || !email || !apiToken) {
        return NextResponse.json(
          { error: "JIRA_BASE_URL (or JIRA_HOST), JIRA_EMAIL, and JIRA_API_TOKEN required" },
          { status: 400 }
        );
      }

      // lazy import to keep route light if not used
      const { Version3Client } = await import("jira.js");
      const client = new Version3Client({
        host: baseUrl.startsWith("http") ? baseUrl : `https://${baseUrl}`,
        authentication: {
          basic: { email, apiToken },
        },
      });

      // Fetch tests and group by requirement so we can create one Epic per requirement
      const { listTestCasesByIds, getRequirementById } = await import("@/lib/bigquery");
      const tests = await listTestCasesByIds(body.testIds);
      const testsByReq = new Map<string, typeof tests>();
      for (const t of tests) {
        const arr = (testsByReq.get(t.requirement) as any[]) || [];
        arr.push(t);
        testsByReq.set(t.requirement, arr as any);
      }

      const tickets: Record<string, string> = {};
      const epics: Record<string, string> = {}; // requirementId -> epicKey

      for (const [requirementId, reqTests] of testsByReq.entries()) {
        // Create Epic named after the requirement
        const req = await getRequirementById(requirementId).catch(() => null as any);
        const epicSummary = req?.title || `EPIC: ${requirementId}`;
        const epicDescription = [
          `Auto-created from Qualen for requirement ${requirementId}.`,
          req?.description ? `\n\nDetails:\n${req.description}` : "",
        ].join("").trim();

        const epic = await client.issues.createIssue({
          fields: {
            project: { key: projectKey },
            summary: epicSummary,
            issuetype: { name: "Epic" },
            description: epicDescription,
          },
        });
        const epicKey = (epic.key as string) || (epic?.id as any);
        epics[requirementId] = epicKey as string;

        // Create child issues (tests) under the Epic
        for (const test of reqTests) {
          const summary = `Test Case ${test.id}${test.type ? ` — ${test.type}` : ""}`;
          const stepsText = Array.isArray(test.steps) && test.steps.length
            ? `\n\nSteps:\n- ${test.steps.join("\n- ")}`
            : "";
          const description = `Auto-created from Qualen for test case ${test.id}.${stepsText}`;

          // Try to set parent to Epic (works in most Jira Cloud setups). If it fails, fallback to creating without parent.
          let created;
          try {
            created = await client.issues.createIssue({
              fields: {
                project: { key: projectKey },
                summary,
                issuetype: { name: issueType },
                description,
                parent: { key: epicKey },
              },
            });
          } catch {
            created = await client.issues.createIssue({
              fields: {
                project: { key: projectKey },
                summary,
                issuetype: { name: issueType },
                description,
              },
            });
          }

          tickets[test.id] = created.key as string;
        }
      }

      // Persist ALM links
      try {
        const { linkAlmTickets } = await import("@/lib/bigquery");
        await linkAlmTickets(tickets);
      } catch {}

      // After persisting tickets, mark related requirements as Processed when no unpushed tests remain
      try {
        const { listTestCasesByIds, listTestCases, setRequirementStatus } = await import("@/lib/bigquery");
        const pushedTests = await listTestCasesByIds(body.testIds);
        const requirementIds = Array.from(new Set(pushedTests.map((t: any) => t.requirement)));
        for (const reqId of requirementIds) {
          let remaining: any[] = [];
          for (let attempt = 1; attempt <= 3; attempt++) {
            remaining = await listTestCases({ requirement: reqId, unpushed: true });
            if (!remaining.length) break;
            await new Promise((r) => setTimeout(r, 500 * attempt));
          }
          if (!remaining.length) {
            await setRequirementStatus(reqId, "Processed");
          }
        }
      } catch {}

      return NextResponse.json({ ok: true, tickets, epics });
    }

    const prefix = body.provider.toUpperCase().replace(/[^A-Z0-9]+/g, "-");
    const tickets = Object.fromEntries(
      body.testIds.map((id, idx) => [id, `${prefix}-${100 + idx}`])
    );

    // Persist ALM links for non-Jira providers as well
    try {
      const { linkAlmTickets } = await import("@/lib/bigquery");
      await linkAlmTickets(tickets);
    } catch {}

    // Also attempt to update requirement status for non-Jira providers
    try {
      const { listTestCasesByIds, listTestCases, setRequirementStatus } = await import("@/lib/bigquery");
      const pushedTests = await listTestCasesByIds(body.testIds);
      const requirementIds = Array.from(new Set(pushedTests.map((t: any) => t.requirement)));
      for (const reqId of requirementIds) {
        let remaining: any[] = [];
        for (let attempt = 1; attempt <= 3; attempt++) {
          remaining = await listTestCases({ requirement: reqId, unpushed: true });
          if (!remaining.length) break;
          await new Promise((r) => setTimeout(r, 500 * attempt));
        }
        if (!remaining.length) {
          await setRequirementStatus(reqId, "Processed");
        }
      }
    } catch {}

    return NextResponse.json({ ok: true, tickets });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Push failed" }, { status: 500 });
  }
}
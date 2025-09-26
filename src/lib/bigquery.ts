// Minimal BigQuery-backed store with in-memory fallback for MVP
// 
// STREAMING BUFFER FIX:
// - Uses MERGE statements instead of DELETE+INSERT to avoid streaming buffer conflicts
// - Implements retry logic with exponential backoff for streaming buffer errors
// - Falls back to insert-only with unique IDs when MERGE fails for non-streaming reasons
//
export type TestCaseRecord = {
  id: string;
  requirement: string;
  type: "Positive" | "Negative" | "Boundary";
  status: "Draft" | "Ready" | "Pushed";
  alm?: string;
  steps?: string[];
};

export type RequirementRecord = {
  id: string;
  title: string;
  description?: string;
  status: "Processed" | "Pending" | "Error";
  createdAt: string;
  createdBy?: string;
};

let inMemoryTests: TestCaseRecord[] = [];
let inMemoryRequirements: RequirementRecord[] = [];

// BigQuery environment detection
function hasBQEnv() {
  const hasEnv = (
    !!process.env.BIGQUERY_PROJECT_ID &&
    !!process.env.BIGQUERY_DATASET &&
    !!process.env.BIGQUERY_TABLE_TESTS &&
    !!process.env.BIGQUERY_TABLE_REQUIREMENTS &&
    !!process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON
  );
  console.log('BigQuery environment check:', hasEnv ? 'Using BigQuery' : 'Using in-memory fallback');
  return hasEnv;
}

// Helper function to handle BigQuery streaming buffer errors
function isStreamingBufferError(error: any): boolean {
  return error?.message?.includes('streaming buffer') || 
         error?.message?.includes('UPDATE or DELETE');
}

// Helper function for retry logic
async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error: any) {
      if (attempt === maxRetries || !isStreamingBufferError(error)) {
        throw error;
      }
      
      const delay = baseDelay * Math.pow(2, attempt - 1);
      console.warn(`Streaming buffer conflict, retrying in ${delay}ms (attempt ${attempt}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
}

async function getBQ() {
  const { BigQuery } = await import("@google-cloud/bigquery");
  const credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON as string);
  const bq = new BigQuery({ projectId: process.env.BIGQUERY_PROJECT_ID, credentials });
  const datasetId = process.env.BIGQUERY_DATASET as string;
  const tableId = process.env.BIGQUERY_TABLE_TESTS as string;

  // Define schema fields once to reuse for create/update
  const tableSchemaFields = [
    { name: "id", type: "STRING", mode: "REQUIRED" },
    { name: "requirement", type: "STRING", mode: "REQUIRED" },
    { name: "type", type: "STRING", mode: "REQUIRED" },
    { name: "status", type: "STRING", mode: "REQUIRED" },
    { name: "alm", type: "STRING" },
    { name: "steps", type: "STRING" }, // JSON-stringified
    { name: "updated_at", type: "TIMESTAMP" },
  ];

  // Ensure dataset exists (best-effort)
  try {
    await bq.dataset(datasetId).get({ autoCreate: true });
  } catch {}

  // Ensure table exists with schema (best-effort)
  try {
    const dataset = bq.dataset(datasetId);
    const table = dataset.table(tableId);
    const [exists] = await table.exists();
    if (!exists) {
      await dataset.createTable(tableId, {
        schema: { fields: tableSchemaFields },
      });
      // Create simple index via clustering on id for better deletes (optional, ignore errors)
      try {
        await bq.query({
          query: `ALTER TABLE \`${datasetId}.${tableId}\` SET OPTIONS (cluster_by = ['id'])`,
        } as any);
      } catch {}
    } else {
      // If table exists but has no schema (or empty), set it now
      try {
        const [metadata] = await table.getMetadata();
        const hasSchema = Array.isArray(metadata?.schema?.fields) && metadata.schema!.fields!.length > 0;
        if (!hasSchema) {
          await table.setMetadata({ schema: { fields: tableSchemaFields } } as any);
        }
      } catch {}
    }
  } catch {}

  return { bq, datasetId, tableId };
}

async function getBQRequirements() {
  const { BigQuery } = await import("@google-cloud/bigquery");
  const credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON as string);
  const bq = new BigQuery({ projectId: process.env.BIGQUERY_PROJECT_ID, credentials });
  const datasetId = process.env.BIGQUERY_DATASET as string;
  const requirementsTableId = process.env.BIGQUERY_TABLE_REQUIREMENTS as string;

  // Define schema for requirements table
  const requirementsSchemaFields = [
    { name: "id", type: "STRING", mode: "REQUIRED" },
    { name: "title", type: "STRING", mode: "REQUIRED" },
    { name: "description", type: "STRING" },
    { name: "status", type: "STRING", mode: "REQUIRED" },
    { name: "created_at", type: "TIMESTAMP", mode: "REQUIRED" },
    { name: "created_by", type: "STRING" },
    { name: "updated_at", type: "TIMESTAMP" },
  ];

  // Ensure dataset exists (best-effort)
  try {
    await bq.dataset(datasetId).get({ autoCreate: true });
  } catch {}

  // Ensure requirements table exists with schema (best-effort)
  try {
    const dataset = bq.dataset(datasetId);
    const table = dataset.table(requirementsTableId);
    const [exists] = await table.exists();
    if (!exists) {
      await dataset.createTable(requirementsTableId, {
        schema: { fields: requirementsSchemaFields },
      });
    } else {
      // If table exists but has no schema (or empty), set it now
      try {
        const [metadata] = await table.getMetadata();
        const hasSchema = Array.isArray(metadata?.schema?.fields) && metadata.schema!.fields!.length > 0;
        if (!hasSchema) {
          await table.setMetadata({ schema: { fields: requirementsSchemaFields } } as any);
        }
      } catch {}
    }
  } catch {}

  return { bq, datasetId, requirementsTableId };
}

// Normalize for BQ row
function toBQRow(t: TestCaseRecord) {
  return {
    id: t.id,
    requirement: t.requirement,
    type: t.type,
    status: t.status,
    alm: t.alm ?? null,
    steps: JSON.stringify(t.steps ?? []),
    updated_at: new Date().toISOString(),
  } as const;
}

function fromBQRow(row: any): TestCaseRecord {
  let steps: string[] | undefined;
  if (typeof row.steps === "string") {
    try { steps = JSON.parse(row.steps); } catch { steps = undefined; }
  }
  return {
    id: String(row.id),
    requirement: String(row.requirement),
    type: row.type as TestCaseRecord["type"],
    status: row.status as TestCaseRecord["status"],
    alm: row.alm ?? undefined,
    steps,
  };
}

export async function saveTestCases(tests: TestCaseRecord[]) {
  if (!tests?.length) return { count: 0 };

  if (!hasBQEnv()) {
    // append/replace by id for deterministic behavior
    const map = new Map(inMemoryTests.map((t) => [t.id, t] as const));
    for (const t of tests) map.set(t.id, t);
    inMemoryTests = Array.from(map.values());
    return { count: tests.length };
  }

  const { bq, datasetId, tableId } = await getBQ();

  return await retryWithBackoff(async () => {
    try {
      // Try MERGE approach first (avoids streaming buffer issues)
      const rows = tests.map(toBQRow);
      const mergeQuery = {
        query: `
          MERGE \`${datasetId}.${tableId}\` AS target
          USING (
            ${rows.map((row, i) => 
              `SELECT @id${i} AS id, @requirement${i} AS requirement, @type${i} AS type, @status${i} AS status, @alm${i} AS alm, @steps${i} AS steps, TIMESTAMP(@updated_at${i}) AS updated_at`
            ).join(' UNION ALL ')}
          ) AS source
          ON target.id = source.id
          WHEN MATCHED THEN
            UPDATE SET 
              requirement = source.requirement,
              type = source.type,
              status = source.status,
              alm = source.alm,
              steps = source.steps,
              updated_at = source.updated_at
          WHEN NOT MATCHED THEN
            INSERT (id, requirement, type, status, alm, steps, updated_at)
            VALUES (source.id, source.requirement, source.type, source.status, source.alm, source.steps, source.updated_at)
        `,
        params: Object.fromEntries(
          rows.flatMap((row, i) => [
            [`id${i}`, row.id],
            [`requirement${i}`, row.requirement],
            [`type${i}`, row.type],
            [`status${i}`, row.status],
            [`alm${i}`, row.alm],
            [`steps${i}`, row.steps],
            [`updated_at${i}`, row.updated_at],
          ])
        ),
      };
      await bq.query(mergeQuery as any);
      return { count: tests.length };
    } catch (mergeError: any) {
      if (isStreamingBufferError(mergeError)) {
        // Re-throw streaming buffer errors to trigger retry
        throw mergeError;
      }
      
      // For other errors, fallback to insert-only approach with unique IDs
      console.warn('MERGE failed with non-streaming error, falling back to insert-only approach:', mergeError.message);
      
      // Generate unique IDs to avoid conflicts
      const timestamp = Date.now();
      const uniqueTests = tests.map((test, index) => ({
        ...test,
        id: `${test.id}_${timestamp}_${index}`,
      }));
      
      const rows = uniqueTests.map(toBQRow);
      await bq.dataset(datasetId).table(tableId).insert(rows, { ignoreUnknownValues: true });
      return { count: tests.length };
    }
  });
}

export async function listTestCases(filter?: Partial<Pick<TestCaseRecord, "requirement" | "type" | "status">> & { unpushed?: boolean }) {
  if (!hasBQEnv()) {
    return inMemoryTests.filter((t) => {
      if (filter?.requirement && t.requirement !== filter.requirement) return false;
      if (filter?.type && t.type !== filter.type) return false;
      if (filter?.status && t.status !== filter.status) return false;
      if (filter?.unpushed && t.alm) return false;
      return true;
    });
  }

  const { bq, datasetId, tableId } = await getBQ();
  const conditions: string[] = [];
  const params: Record<string, any> = {};
  if (filter?.requirement) { conditions.push("requirement = @requirement"); params.requirement = filter.requirement; }
  if (filter?.type) { conditions.push("type = @type"); params.type = filter.type; }
  if (filter?.status) { conditions.push("status = @status"); params.status = filter.status; }
  if (filter?.unpushed) { conditions.push("(alm IS NULL OR alm = '')"); }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const [rows] = await bq.query({
    query: `SELECT id, requirement, type, status, alm, steps FROM \`${datasetId}.${tableId}\` ${where} ORDER BY id`,
    params,
  } as any);

  return (rows as any[]).map(fromBQRow);
}

// New helper: list tests by explicit IDs (efficient in BQ, filtered in-memory)
export async function listTestCasesByIds(testCaseIds: string[]) {
  if (!testCaseIds?.length) return [] as TestCaseRecord[];

  if (!hasBQEnv()) {
    return inMemoryTests.filter((t) => testCaseIds.includes(t.id));
  }

  const { bq, datasetId, tableId } = await getBQ();
  const [rows] = await bq.query({
    query: `SELECT id, requirement, type, status, alm, steps FROM \`${datasetId}.${tableId}\` WHERE id IN UNNEST(@ids)` ,
    params: { ids: testCaseIds },
  } as any);
  return (rows as any[]).map(fromBQRow);
}

// New helper: update only the requirement status without touching other fields
export async function setRequirementStatus(requirementId: string, status: RequirementRecord["status"]) {
  if (!requirementId) return { updated: 0 };

  if (!hasBQEnv()) {
    inMemoryRequirements = inMemoryRequirements.map((r) => r.id === requirementId ? { ...r, status } : r);
    return { updated: 1 };
    }

  const { bq, datasetId, requirementsTableId } = await getBQRequirements();

  return await retryWithBackoff(async () => {
    const [result] = await bq.query({
      query: `UPDATE \`${datasetId}.${requirementsTableId}\` SET status = @status, updated_at = CURRENT_TIMESTAMP() WHERE id = @id`,
      params: { id: requirementId, status },
    } as any);
    // BigQuery doesn't easily return affected row count here; assume success
    return { updated: 1 };
  });
}

export async function deleteTestCasesByRequirement(requirementId: string) {
  if (!requirementId) return { deleted: 0 };

  if (!hasBQEnv()) {
    const initialCount = inMemoryTests.length;
    inMemoryTests = inMemoryTests.filter(t => t.requirement !== requirementId);
    const deletedCount = initialCount - inMemoryTests.length;
    return { deleted: deletedCount };
  }

  const { bq, datasetId, tableId } = await getBQ();

  return await retryWithBackoff(async () => {
    // Use DELETE statement to remove test cases for the specific requirement
    const deleteQuery = {
      query: `
        DELETE FROM \`${datasetId}.${tableId}\`
        WHERE requirement = @requirementId
        RETURNING id
      `,
      params: { requirementId },
    };
    
    const [rows] = await bq.query(deleteQuery as any);
    return { deleted: rows.length };
  });
}

export async function deleteTestCasesById(testCaseIds: string[]) {
  if (!testCaseIds.length) return { deleted: 0 };

  if (!hasBQEnv()) {
    const initialCount = inMemoryTests.length;
    inMemoryTests = inMemoryTests.filter(t => !testCaseIds.includes(t.id));
    const deletedCount = initialCount - inMemoryTests.length;
    return { deleted: deletedCount };
  }

  const { bq, datasetId, tableId } = await getBQ();

  return await retryWithBackoff(async () => {
    // Use DELETE statement to remove specific test cases
    const deleteQuery = {
      query: `
        DELETE FROM \`${datasetId}.${tableId}\`
        WHERE id IN UNNEST(@testCaseIds)
        RETURNING id
      `,
      params: { testCaseIds },
    };
    
    const [rows] = await bq.query(deleteQuery as any);
    return { deleted: rows.length };
  });
}

export async function linkAlmTickets(tickets: Record<string, string>) {
  const ids = Object.keys(tickets);
  if (!ids.length) return { updated: 0 };

  if (!hasBQEnv()) {
    inMemoryTests = inMemoryTests.map((t) => (tickets[t.id] ? { ...t, alm: tickets[t.id], status: "Pushed" } : t));
    return { updated: ids.length };
  }

  const { bq, datasetId, tableId } = await getBQ();

  return await retryWithBackoff(async () => {
    // Use MERGE to avoid streaming buffer UPDATE issues
    const mergeQuery = {
      query: `
        MERGE \`${datasetId}.${tableId}\` AS target
        USING (
          ${ids.map((id, i) => 
            `SELECT @id${i} AS id, @alm${i} AS alm`
          ).join(' UNION ALL ')}
        ) AS source
        ON target.id = source.id
        WHEN MATCHED THEN
          UPDATE SET 
            alm = source.alm,
            status = 'Pushed',
            updated_at = CURRENT_TIMESTAMP()
      `,
      params: Object.fromEntries(ids.flatMap((id, i) => [[`id${i}`, id], [`alm${i}`, tickets[id]]])),
    };
    await bq.query(mergeQuery as any);
    return { updated: ids.length };
  });
}

// Requirement-related functions
function toRequirementBQRow(r: RequirementRecord) {
  return {
    id: r.id,
    title: r.title,
    description: r.description ?? null,
    status: r.status,
    created_at: r.createdAt,
    created_by: r.createdBy ?? 'System',
    updated_at: new Date().toISOString(),
  } as const;
}

function fromRequirementBQRow(row: any): RequirementRecord {
  return {
    id: String(row.id),
    title: String(row.title),
    description: row.description ?? undefined,
    status: row.status as RequirementRecord["status"],
    createdAt: String(row.created_at || row.createdAt),
    createdBy: row.created_by ?? undefined,
  };
}

export async function saveRequirements(requirements: RequirementRecord[]) {
  if (!requirements?.length) return { count: 0 };

  console.log(`saveRequirements called with ${requirements.length} requirements`);
  
  if (!hasBQEnv()) {
    // append/replace by id for deterministic behavior
    const map = new Map(inMemoryRequirements.map((r) => [r.id, r] as const));
    for (const r of requirements) map.set(r.id, r);
    inMemoryRequirements = Array.from(map.values());
    console.log(`Saved to in-memory storage. Total requirements now: ${inMemoryRequirements.length}`);
    return { count: requirements.length };
  }

  const { bq, datasetId, requirementsTableId } = await getBQRequirements();

  return await retryWithBackoff(async () => {
    try {
      // Try MERGE approach first (avoids streaming buffer issues)
      const rows = requirements.map(toRequirementBQRow);
      const mergeQuery = {
        query: `
          MERGE \`${datasetId}.${requirementsTableId}\` AS target
          USING (
            ${rows.map((row, i) => 
              `SELECT @id${i} AS id, @title${i} AS title, @description${i} AS description, @status${i} AS status, TIMESTAMP(@created_at${i}) AS created_at, @created_by${i} AS created_by, TIMESTAMP(@updated_at${i}) AS updated_at`
            ).join(' UNION ALL ')}
          ) AS source
          ON target.id = source.id
          WHEN MATCHED THEN
            UPDATE SET 
              title = source.title,
              description = source.description,
              status = source.status,
              created_by = source.created_by,
              updated_at = source.updated_at
          WHEN NOT MATCHED THEN
            INSERT (id, title, description, status, created_at, created_by, updated_at)
            VALUES (source.id, source.title, source.description, source.status, source.created_at, source.created_by, source.updated_at)
        `,
        params: Object.fromEntries(
          rows.flatMap((row, i) => [
            [`id${i}`, row.id],
            [`title${i}`, row.title],
            [`description${i}`, row.description],
            [`status${i}`, row.status],
            [`created_at${i}`, row.created_at],
            [`created_by${i}`, row.created_by],
            [`updated_at${i}`, row.updated_at],
          ])
        ),
      };
      await bq.query(mergeQuery as any);
      return { count: requirements.length };
    } catch (mergeError: any) {
      if (isStreamingBufferError(mergeError)) {
        // Re-throw streaming buffer errors to trigger retry
        throw mergeError;
      }
      
      // For other errors, fallback to insert-only approach with unique IDs
      console.warn('Requirements MERGE failed with non-streaming error, falling back to insert-only approach:', mergeError.message);
      
      // Generate unique IDs to avoid conflicts
      const timestamp = Date.now();
      const uniqueRequirements = requirements.map((req, index) => ({
        ...req,
        id: `${req.id}_${timestamp}_${index}`,
      }));
      
      const rows = uniqueRequirements.map(toRequirementBQRow);
      await bq.dataset(datasetId).table(requirementsTableId).insert(rows, { ignoreUnknownValues: true });
      return { count: requirements.length };
    }
  });
}

export async function listRequirements(filter?: Partial<Pick<RequirementRecord, "status">>) {
  console.log('listRequirements called');
  
  if (!hasBQEnv()) {
    const filtered = inMemoryRequirements.filter((r) => {
      if (filter?.status && r.status !== filter.status) return false;
      return true;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    console.log(`Returning ${filtered.length} requirements from in-memory storage`);
    return filtered;
  }

  // Ensure requirements table exists and has schema
  const { bq, datasetId, requirementsTableId } = await getBQRequirements();
  const conditions: string[] = [];
  const params: Record<string, any> = {};
  if (filter?.status) { conditions.push("status = @status"); params.status = filter.status; }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const [rows] = await bq.query({
    query: `SELECT id, title, description, status, created_at, created_by FROM \`${datasetId}.${requirementsTableId}\` ${where} ORDER BY created_at DESC`,
    params,
  } as any);

  return (rows as any[]).map(fromRequirementBQRow);
}

export async function getRequirementById(requirementId: string) {
  if (!requirementId) return null;

  if (!hasBQEnv()) {
    return inMemoryRequirements.find(r => r.id === requirementId) || null;
  }

  // Ensure requirements table exists and has schema
  const { bq, datasetId, requirementsTableId } = await getBQRequirements();
  
  const [rows] = await bq.query({
    query: `SELECT id, title, description, status, created_at, created_by FROM \`${datasetId}.${requirementsTableId}\` WHERE id = @requirementId LIMIT 1`,
    params: { requirementId },
  } as any);

  return rows.length > 0 ? fromRequirementBQRow(rows[0]) : null;
}

export async function deleteRequirementById(requirementId: string) {
  if (!requirementId) return { deleted: 0 };

  if (!hasBQEnv()) {
    const initialCount = inMemoryRequirements.length;
    inMemoryRequirements = inMemoryRequirements.filter(r => r.id !== requirementId);
    const deletedCount = initialCount - inMemoryRequirements.length;
    return { deleted: deletedCount };
  }

  // Ensure requirements table exists and has schema
  const { bq, datasetId, requirementsTableId } = await getBQRequirements();

  return await retryWithBackoff(async () => {
    // Use DELETE statement to remove the specific requirement
    const deleteQuery = {
      query: `
        DELETE FROM \`${datasetId}.${requirementsTableId}\`
        WHERE id = @requirementId
        RETURNING id
      `,
      params: { requirementId },
    };
    
    const [rows] = await bq.query(deleteQuery as any);
    return { deleted: rows.length };
  });
}
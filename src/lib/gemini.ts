// Simple mock of an AI test generation client for MVP purposes
export type GeneratedTest = {
  id: string;
  requirement: string;
  type: "Positive" | "Negative" | "Boundary";
  status: "Draft" | "Ready";
  steps: string[];
};

// Replace mock with real Gemini integration
export async function generateTestsFromRequirements(
  requirementIds: string[],
  opts?: { context?: string }
): Promise<GeneratedTest[]> {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const modelId = process.env.NEXT_PUBLIC_GEMINI_MODEL_ID || "gemini-2.5-flash";
  if (!apiKey) {
    console.warn("[Gemini] No GEMINI_API_KEY found. Using mock test cases.");
    // Fallback to deterministic mock if key missing to avoid hard crash in dev
    return requirementIds.flatMap((rid, i) => [
      {
        id: `TC-${i + 1}01`,
        requirement: rid,
        type: "Positive",
        status: "Ready",
        steps: ["Open app", "Perform action", "Expect result"],
      },
      {
        id: `TC-${i + 1}02`,
        requirement: rid,
        type: "Negative",
        status: "Draft",
        steps: ["Setup invalid state", "Perform action", "Expect error"],
      },
    ]);
  }

  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelId });

  const prompt = `You are an expert QA engineer in healthcare compliance (HIPAA).\n` +
    `Generate concise test cases for the following requirement IDs.\n` +
    `Only return valid JSON in this exact shape (no prose, no markdown):\n` +
    `[{"id":"TC-001","requirement":"REQ-001","type":"Positive|Negative|Boundary","status":"Draft|Ready","steps":["step 1","step 2"]}]\n` +
    `Requirement IDs: ${requirementIds.join(", ")}\n` +
    (opts?.context ? `Context: ${opts.context}\n` : "");

  const res = await model.generateContent(prompt);
  const text = res.response.text();

  // Strip markdown fences if present
  const jsonStr = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let parsed: any[] = [];
  try {
    const data = JSON.parse(jsonStr);
    parsed = Array.isArray(data) ? data : [];
  } catch {
    // If parsing fails, fallback to simple mocks to keep UX responsive
    return requirementIds.flatMap((rid, i) => [
      {
        id: `TC-${i + 1}01`,
        requirement: rid,
        type: "Positive",
        status: "Ready",
        steps: ["Open app", "Perform action", "Expect result"],
      },
      {
        id: `TC-${i + 1}02`,
        requirement: rid,
        type: "Negative",
        status: "Draft",
        steps: ["Setup invalid state", "Perform action", "Expect error"],
      },
    ]);
  }

  // Normalize and filter to expected schema
  const allowedTypes = new Set(["Positive", "Negative", "Boundary"]);
  const allowedStatus = new Set(["Draft", "Ready"]);

  const results: GeneratedTest[] = parsed
    .map((t, idx) => {
      const rid = String(t.requirement || requirementIds[idx % requirementIds.length] || "REQ-000");
      const id = String(t.id || `TC-${idx + 1}`);
      const type = allowedTypes.has(t.type) ? t.type : "Positive";
      const status = allowedStatus.has(t.status) ? t.status : "Draft";
      const steps = Array.isArray(t.steps) && t.steps.length ? t.steps.map(String) : [
        "Open app",
        "Perform action",
        "Expect result",
      ];
      return { id, requirement: rid, type, status, steps } as GeneratedTest;
    })
    .filter(Boolean);

  // Ensure each requested requirement has at least one test
  if (!results.length) {
    return requirementIds.flatMap((rid, i) => [
      {
        id: `TC-${i + 1}01`,
        requirement: rid,
        type: "Positive",
        status: "Ready",
        steps: ["Open app", "Perform action", "Expect result"],
      },
    ]);
  }

  return results;
}

export async function generateAssistantResponse(
  fullHistory: { role: "user" | "assistant"; content: string }[], // up to current user message
  context?: { requirements?: { id: string; title: string; description?: string }[]; currentRoute?: string }
): Promise<string> {
  // --- Lightweight RAG helpers (no extra deps) ---
  const normalize = (s: string) =>
    (s || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const tokenize = (s: string) => new Set(normalize(s).split(" ").filter(Boolean));

  const jaccard = (a: Set<string>, b: Set<string>) => {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    for (const t of a) if (b.has(t)) inter++;
    return inter / (a.size + b.size - inter);
  };

  const lastUserMessage = fullHistory[fullHistory.length - 1]?.content || "";
  const historyTail = fullHistory.slice(-6).map((m) => m.content).join(" \n ");
  const queryTokens = tokenize(`${lastUserMessage} ${historyTail}`);

  const reqs = context?.requirements || [];
  const scored = reqs
    .map((r) => {
      const text = `${r.id} ${r.title || ""} ${r.description || ""}`;
      const score = jaccard(queryTokens, tokenize(text));
      return { r, score } as const;
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const topReqs = scored.map(({ r }) => r);
  const topReqIds = new Set(topReqs.map((r) => r.id));

  // Extract last mentioned REQ in history or current message
  const findLastReqId = () => {
    const allTexts = [...fullHistory.map((m) => m.content), lastUserMessage].join(" \n ");
    const matches = allTexts.match(/REQ-[0-9]{3,}/gi);
    return matches?.[matches.length - 1]?.toUpperCase();
  };

  const route = context?.currentRoute || "/";

  const appHelp = () => {
    const list = reqs.slice(0, 5).map((r) => r.id).join(", ") || "no requirements detected yet";
    return `I'm the Qualen Assistant. I can help with requirements (e.g., REQ-001), generating test cases, traceability, and ALM pushes. You're on ${route}. Recent REQ-IDs: ${list}. What would you like to do?`;
  };

  const onTopic = /req-|requirement|test case|traceability|alm|jira|azure|polarion|dashboard|matrix|table|qualen/i.test(
    lastUserMessage
  );

  // Compose a compact RAG context string
  const ragContext = topReqs
    .map((r) => {
      const title = (r.title || "").slice(0, 140);
      const desc = (r.description || "").slice(0, 160);
      return `${r.id}: ${title}${desc ? ` — ${desc}` : ""}`;
    })
    .join("\n");

  const lastReq = findLastReqId();

  // If no API key, use a smart, context-aware mock
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const modelId = process.env.NEXT_PUBLIC_GEMINI_MODEL_ID || "gemini-2.5-flash";
  if (!apiKey) {
    console.warn("[Gemini] No GEMINI_API_KEY found. Using mock test cases.");
    if (!onTopic) return appHelp();

    if (/^(hi|hello|hey)\b/i.test(lastUserMessage)) {
      const available = reqs.length ? reqs.map((r) => r.id).slice(0, 6).join(", ") : "no requirements detected";
      return `Hey! You're on ${route}. I can summarize requirements, suggest test cases, show traceability, or prep an ALM push. I see: ${available}.`;
    }

    if ((/generate|create/i.test(lastUserMessage)) && (lastReq || topReqs[0])) {
      const target = lastReq || topReqs[0]?.id;
      const title = reqs.find((r) => r.id === target)?.title;
      return `Okay — drafting test ideas for ${target}${title ? ` (${title})` : ""}:
• Positive: Validate primary success path matches acceptance criteria.
• Negative: Reject invalid/unauthorized inputs with clear errors.
• Boundary: Verify limits (min/max values, timeouts, sizes).
Want me to add these to your Test Case Table for ${target}?`;
    }

    if (/trace|matrix/i.test(lastUserMessage)) {
      const focus = lastReq || (topReqs[0]?.id ?? reqs[0]?.id) || "REQ-001";
      return `Traceability for ${focus}: I can map it to existing test cases and highlight gaps. Ask "show tests for ${focus}" to proceed.`;
    }

    if (/alm|jira|azure|polarion/i.test(lastUserMessage)) {
      const focus = lastReq || (topReqs[0]?.id ?? reqs[0]?.id) || "REQ-001";
      return `To push tests for ${focus}, select them in the ALM Integration panel. I can help choose based on status (Ready vs Draft). Say "prepare ${focus} for ALM" to continue.`;
    }

    if (lastReq || topReqs.length) {
      const target = lastReq || topReqs[0]?.id;
      const r = reqs.find((x) => x.id === target);
      const brief = r?.title ? ` — ${r.title}` : "";
      return `Got it. For ${target}${brief}: I can summarize, generate tests, show traceability, or prep ALM. What should we do next?`;
    }

    return appHelp();
  }

  // Real Gemini flow with RAG prompt
  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelId,
      generationConfig: { temperature: 0.7, maxOutputTokens: 512 },
    });

    const systemPreamble = `ROLE: You are the in-app Qualen assistant. Be brief, conversational, and strictly focused on requirements (REQ-IDs), test cases, traceability, ALM, dashboard/table usage.
ROUTE: ${route}
RAG: Top related requirements (ranked)\n${ragContext || "(none)"}
PLATFORM_HELP: You can explain how to use the Qualen app. Offer clear, step-by-step guidance:
- Dashboard (/dashboard): where boards/tables live. Users can view statuses, filter, and select items.
- Requirements (/requirements): create/upload requirements. Mention the "Create Requirement" action and supported formats.
- Traceability Matrix: how to view requirement → test mapping and spot gaps.
- ALM Integration panel: how to select tests and push to Jira/Polarion/Azure DevOps, and where IDs appear.
- Tips: reference REQ-IDs explicitly, suggest next actions (generate tests, show traceability, prepare ALM push).
RULES: Avoid code blocks and external links. Do not invent requirement details beyond RAG. Prefer actionable next steps and follow-up questions.`;

    const chatHistory = [
      { role: "user" as const, parts: [{ text: systemPreamble }] },
      ...fullHistory.slice(-6).map((m) => ({
        role: m.role === "user" ? ("user" as const) : ("model" as const),
        parts: [{ text: m.content }],
      })),
    ];

    const chat = model.startChat({ history: chatHistory });
    const prompt = `User: ${lastUserMessage}\nIf user references a REQ without context, use closest from RAG. Offer concrete next steps (generate tests, show traceability, or prepare ALM push).`;
    const result = await chat.sendMessage(prompt);
    let text = result.response.text().trim();

    if (!text) text = appHelp();
    if (!/req-|requirement|test case|traceability|alm|qualen/i.test(text)) text = appHelp();

    // Sanitize
    text = text.replace(/https?:\/\/\S+/gi, "").replace(/```[\s\S]*?```/g, "").trim();

    return text || appHelp();
  } catch (e) {
    console.error("Gemini error:", e);
    return "I ran into an issue generating a response. Try asking about a specific REQ-ID, test cases, traceability, or ALM.";
  }
}

// Landing page specific: ultra-brief, playful, persuasive responses for onboarding
export async function generateLandingChatResponse(
  fullHistory: { role: "user" | "assistant"; content: string }[],
  context?: { currentRoute?: string }
): Promise<string> {
  const route = context?.currentRoute || "/";
  const lastUser = fullHistory[fullHistory.length - 1]?.content || "";
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const modelId = process.env.NEXT_PUBLIC_GEMINI_MODEL_ID || "gemini-2.5-flash";

  // Fallback if no API key: minimal, playful reply (still dynamic to input)
  if (!apiKey) {
    const s = (lastUser || "").toLowerCase();
    if (/price|cost|pricing/.test(s)) return "Start free. No card. Upgrade when it clicks. 🚀";
    if (/hipaa|secure|compliance|audit/.test(s)) return "HIPAA-conscious, traceable, audit-friendly. Zero drama. 🔐";
    if (/jira|ado|azure|polarion|alm/.test(s)) return "Syncs with Jira, ADO, Polarion. IDs stay linked. 🔗";
    if (/test|case|generate|suite/.test(s)) return "Paste a requirement → get tests in seconds. ⚡";
    if (/trace|matrix|coverage|gap/.test(s)) return "Live traceability matrix. Find gaps fast. 🧭";
    if (/format|docx|pdf|csv|upload|import/.test(s)) return "Upload DOCX, PDF, CSV, or paste text. 📄";
    if (/export|report/.test(s)) return "Export artifacts for audits. 📤";
    return "Qualen = AI for healthcare QA: tests, traceability, ALM. Register or try a sample? ✨";
  }

  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelId,
      generationConfig: { temperature: 0.8, maxOutputTokens: 120 },
    });

    const system = `ROLE: You are Qualen's landing-page AI. Be charming, chill, persuasive.
TONE: Friendly, playful, brief. Hard cap 25 words.
GOAL: Convert with clear CTA: Register (/register) or Try a sample (/requirements).
BRAND: Qualen — AI for Healthcare QA.
VALUE: Generate compliant test cases from requirements in minutes; Jira-like boards; live traceability matrix; audit-ready exports.
COMPLIANCE: HIPAA-conscious, defense-in-depth. Traceability-first.
INTEGRATIONS: Push/sync with Jira, Azure DevOps, Polarion (keep IDs linked).
FORMATS: DOCX, PDF, CSV, or paste text. Manual entry supported.
UX: Requirements → AI-generated Positive/Negative/Boundary tests → Traceability → ALM push.
RULES: No links or code blocks. No long paragraphs. Avoid buzzword soup. Always suggest Register or Try a sample.`;

    const chat = model.startChat({
      history: [
        { role: "user", parts: [{ text: system }] },
        ...fullHistory.slice(-6).map((m) => ({
          role: m.role === "user" ? ("user" as const) : ("model" as const),
          parts: [{ text: m.content }],
        })),
      ],
    });

    const prompt = `User: ${lastUser}\nAnswer under 25 words. Include subtle CTA: Register or Try a sample. Mention relevant Qualen capability only if needed.`;
    const res = await chat.sendMessage(prompt);
    let text = res.response.text().trim();

    if (!text) text = "Quick tour? Register or try a sample — your call. 🚀";

    // Sanitize
    text = text.replace(/```[\s\S]*?```/g, "").replace(/https?:\/\/\S+/gi, "").trim();

    return text;
  } catch (e) {
    console.error("Gemini landing error:", e);
    return "Something hiccupped. Quick try again? Or jump to Register — it's free.";
  }
}
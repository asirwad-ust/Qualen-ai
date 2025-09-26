"use client";
import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ALMIntegrationPanel } from "@/components/ALMIntegrationPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface Requirement {
  id: string;
  title?: string;
  description?: string;
  status?: string;
  createdAt?: string | number;
}

export const RequirementView = ({ id }: { id: string }) => {
  const [req, setReq] = useState<Requirement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [genStatus, setGenStatus] = useState<string | null>(null);
  const [tests, setTests] = useState<any[]>([]);
  const [testsLoading, setTestsLoading] = useState(false);
  const [testsError, setTestsError] = useState<string | null>(null);
  const [almRefreshKey, setAlmRefreshKey] = useState(0);

  const fetchRequirement = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/requirements/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load requirement");
      setReq(data.requirement || { id });
    } catch (e: any) {
      setError(e.message);
      setReq({ id });
    } finally {
      setLoading(false);
    }
  };

  const fetchTests = async () => {
    setTestsLoading(true);
    setTestsError(null);
    try {
      const res = await fetch(`/api/tests`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load tests");
      const items = Array.isArray(data.tests) ? data.tests : Array.isArray(data) ? data : [];
      const filtered = items.filter((t: any) => (t.requirementId || t.requirement || t.reqId) === id);
      setTests(filtered);
      setAlmRefreshKey((k) => k + 1);
    } catch (e: any) {
      setTestsError(e.message);
    } finally {
      setTestsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequirement();
    fetchTests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const generateTests = async () => {
    setGenLoading(true);
    setGenStatus("Generating tests…");
    try {
      const res = await fetch("/api/generate-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirementIds: [id], context: req?.description || req?.title || id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate tests");
      const count = Array.isArray(data.tests) ? data.tests.length : 0;
      setGenStatus(`Generated ${count} tests for ${id}. You can preview below or push via ALM.`);
      fetchTests();
    } catch (e: any) {
      setGenStatus(`Error: ${e.message}`);
    } finally {
      setGenLoading(false);
    }
  };

  const statusBadge = useMemo(() => {
    const s = (req?.status || "Pending").toLowerCase();
    const variant = s === "processed" ? "default" : s === "pushed" ? "secondary" : "outline";
    return <Badge variant={variant as any}>{req?.status || "Pending"}</Badge>;
  }, [req?.status]);

  const grouped = useMemo(() => {
    const groups: Record<string, any[]> = { Positive: [], Negative: [], Boundary: [], Other: [] };
    for (const t of tests) {
      const raw = (t.type || t.category || "").toString();
      const norm = raw.trim().toLowerCase();
      if (norm === "positive") groups.Positive.push(t);
      else if (norm === "negative") groups.Negative.push(t);
      else if (norm === "boundary") groups.Boundary.push(t);
      else groups.Other.push(t);
    }
    return groups;
  }, [tests]);

  return (
    <div className="p-2 sm:p-4 max-w-5xl mx-auto space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Requirement · {id}</h1>
          <div className="mt-1 text-sm text-muted-foreground">View details, generate test cases, preview, and push to ALM.</div>
        </div>
        <div className="flex items-center gap-2">{statusBadge}</div>
      </header>

      {/* Restructured layout: Main content + Sticky ALM sidebar */}
      <div className="grid md:grid-cols-3 gap-4 items-start">
        {/* Main column */}
        <div className="order-2 md:order-1 md:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-pulse">
                  <div>
                    <div className="h-3 w-16 bg-muted rounded mb-2" />
                    <div className="h-5 w-32 bg-muted rounded" />
                  </div>
                  <div>
                    <div className="h-3 w-16 bg-muted rounded mb-2" />
                    <div className="h-5 w-40 bg-muted rounded" />
                  </div>
                  <div className="sm:col-span-2">
                    <div className="h-3 w-24 bg-muted rounded mb-2" />
                    <div className="h-20 w-full bg-muted rounded" />
                  </div>
                </div>
              ) : error ? (
                <div className="text-sm text-destructive">{error}</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-muted-foreground">ID</div>
                    <div className="text-sm font-medium">{req?.id}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Title</div>
                    <div className="text-sm">{req?.title || "—"}</div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="text-xs text-muted-foreground">Description</div>
                    <div className="text-sm whitespace-pre-wrap">{req?.description || "—"}</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Generate Test Cases</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={generateTests} disabled={genLoading} className="w-full sm:w-auto">
                  {genLoading ? "Generating…" : "Generate Tests for this Requirement"}
                </Button>
                <Button variant="outline" onClick={() => { fetchRequirement(); fetchTests(); }} className="w-full sm:w-auto">Refresh</Button>
              </div>
              {genStatus && <div className="text-xs text-muted-foreground whitespace-pre-wrap">{genStatus}</div>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Generated Test Cases Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {testsLoading ? (
                <div className="space-y-3 animate-pulse">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="border rounded-md p-3 bg-card">
                      <div className="h-4 w-40 bg-muted rounded mb-2" />
                      <div className="h-3 w-full bg-muted rounded mb-1" />
                      <div className="h-3 w-5/6 bg-muted rounded" />
                    </div>
                  ))}
                </div>
              ) : testsError ? (
                <div className="text-sm text-destructive">{testsError}</div>
              ) : tests.length === 0 ? (
                <div className="text-sm text-muted-foreground">No tests yet. Click "Generate Tests for this Requirement" above.</div>
              ) : (
                <Tabs defaultValue="all" className="w-full">
                  <TabsList className="grid grid-cols-4 w-full sm:w-auto">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="positive">Positive</TabsTrigger>
                    <TabsTrigger value="negative">Negative</TabsTrigger>
                    <TabsTrigger value="boundary">Boundary</TabsTrigger>
                  </TabsList>

                  {(
                    [
                      { key: "all", labels: ["Positive", "Negative", "Boundary", "Other"] as const },
                      { key: "positive", labels: ["Positive"] as const },
                      { key: "negative", labels: ["Negative"] as const },
                      { key: "boundary", labels: ["Boundary"] as const },
                    ] as const
                  ).map(({ key, labels }) => (
                    <TabsContent key={key} value={key} className="mt-3">
                      <Accordion type="multiple" className="w-full">
                        {labels.map((label) => (
                          <AccordionItem key={label} value={`group-${label.toLowerCase()}`}>
                            <AccordionTrigger className="px-3 py-2 bg-muted/50 rounded-md">
                              <div className="flex items-center gap-2">
                                <Badge variant={label === "Positive" ? "secondary" : label === "Negative" ? "destructive" : "outline"}>{label}</Badge>
                                <span className="text-sm text-muted-foreground">{grouped[label].length} test{grouped[label].length !== 1 ? "s" : ""}</span>
                              </div>
                            </AccordionTrigger>
                            <AccordionContent className="pt-2">
                              {grouped[label].length === 0 ? (
                                <div className="text-sm text-muted-foreground px-3 pb-3">No tests in this group.</div>
                              ) : (
                                <div className="px-1">
                                  <Accordion type="single" collapsible className="w-full">
                                    {grouped[label].map((t: any, idx: number) => {
                                      const testId = String(t.id || t.key || `${label}-${idx}`);
                                      const title = t.title || t.name || testId || "Untitled test";
                                      const dataObj = t.data || t.syntheticData || null;
                                      const dataEntries = dataObj && typeof dataObj === "object" ? Object.entries(dataObj as Record<string, any>) : [];
                                      return (
                                        <AccordionItem key={testId} value={`test-${testId}`}>
                                          <AccordionTrigger className="px-3 py-2">
                                            <div className="flex items-center justify-between w-full gap-2">
                                              <div className="text-sm font-medium truncate">{title}</div>
                                              <div className="flex items-center gap-2">
                                                {t.status && <Badge variant="outline" className="text-[10px]">{t.status}</Badge>}
                                                {t.alm && <Badge className="text-[10px]">{t.alm}</Badge>}
                                              </div>
                                            </div>
                                          </AccordionTrigger>
                                          <AccordionContent className="px-3 pb-3 space-y-3">
                                            {Array.isArray(t.steps) && t.steps.length > 0 && (
                                              <div>
                                                <div className="text-xs font-medium text-muted-foreground mb-1">Steps</div>
                                                <ol className="list-decimal pl-5 space-y-1 text-sm">
                                                  {t.steps.map((s: string, i: number) => (
                                                    <li key={i} className="whitespace-pre-wrap">{s}</li>
                                                  ))}
                                                </ol>
                                              </div>
                                            )}
                                            {dataEntries.length > 0 && (
                                              <div>
                                                <div className="text-xs font-medium text-muted-foreground mb-1">Synthetic Data</div>
                                                <div className="border rounded-md overflow-hidden">
                                                  <div className="divide-y">
                                                    {dataEntries.map(([k, v], i) => (
                                                      <div key={i} className="grid grid-cols-3 gap-2 px-3 py-2 text-sm">
                                                        <div className="col-span-1 text-muted-foreground">{k}</div>
                                                        <div className="col-span-2 break-words">{typeof v === "object" ? JSON.stringify(v) : String(v)}</div>
                                                      </div>
                                                    ))}
                                                  </div>
                                                </div>
                                              </div>
                                            )}
                                            {!Array.isArray(t.steps) && dataEntries.length === 0 && (
                                              <div className="text-xs text-muted-foreground">No steps or data available.</div>
                                            )}
                                          </AccordionContent>
                                        </AccordionItem>
                                      );
                                    })}
                                  </Accordion>
                                </div>
                              )}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </TabsContent>
                  ))}
                </Tabs>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ALM sidebar column (sticky) */}
        <div className="order-1 md:order-2 md:col-span-1 space-y-4 md:sticky top-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">ALM Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <ALMIntegrationPanel requirementId={id} refreshKey={almRefreshKey} onAfterPush={() => { fetchRequirement(); fetchTests(); }} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
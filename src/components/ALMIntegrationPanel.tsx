"use client";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";

const exampleTestIds = ["TC-001", "TC-002", "TC-003"];

export function ALMIntegrationPanel({ requirementId, refreshKey, onAfterPush }: { requirementId?: string; refreshKey?: number; onAfterPush?: () => void }) {
  const [provider, setProvider] = useState("jira");
  const [projectKey, setProjectKey] = useState("");
  const [issueType, setIssueType] = useState("Task");
  const [status, setStatus] = useState<string | null>(null);
  const [testIds, setTestIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(false);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Suppress just-pushed IDs for a short time to avoid eventual-consistency bounce-back
  const suppressedRef = useRef<Map<string, number>>(new Map()); // id -> expiresAt

  useEffect(() => {
    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current as any);
    };
  }, []);

  const cleanupSuppressed = () => {
    const now = Date.now();
    const map = suppressedRef.current;
    let changed = false;
    for (const [id, exp] of map.entries()) {
      if (exp <= now) {
        map.delete(id);
        changed = true;
      }
    }
    return changed;
  };

  const loadTests = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ unpushed: "true" });
      if (requirementId) qs.set("requirement", requirementId);
      const res = await fetch(`/api/tests?${qs.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load tests");
      const tests = Array.isArray(json.tests) ? json.tests : [];
      const ids: string[] = tests.map((t: { id: string }) => t.id);
      // Filter out recently pushed IDs (suppression window)
      cleanupSuppressed();
      const filtered = ids.filter((id) => !suppressedRef.current.has(id));
      setTestIds(filtered);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requirementId, refreshKey]);

  const startProgress = () => {
    setShowProgress(true);
    setProgress(10);
    if (progressTimerRef.current) clearInterval(progressTimerRef.current as any);
    progressTimerRef.current = setInterval(() => {
      setProgress((p) => Math.min(85, p + Math.max(2, Math.random() * 8)));
    }, 400);
  };

  const stopProgress = (to = 100, delayHide = 700) => {
    if (progressTimerRef.current) clearInterval(progressTimerRef.current as any);
    setProgress(to);
    if (to === 100) {
      setTimeout(() => setShowProgress(false), delayHide);
    } else {
      setShowProgress(false);
    }
  };

  const push = async () => {
    if (!testIds.length) {
      setStatus("No tests to push. Generate or refresh first.");
      return;
    }
    if (provider === "jira" && !projectKey.trim()) {
      setStatus("Please provide a Jira project key before pushing.");
      return;
    }
    setStatus("Pushing…");
    setLoading(true);
    startProgress();
    try {
      const res = await fetch("/api/push-alm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, testIds, projectKey: projectKey.trim(), issueType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setStatus(`Success: ${Object.values<string>(data.tickets).join(", ")}`);
      stopProgress(100);
      // Optimistically remove pushed ids from local state to reflect immediate change
      setTestIds((prev) => prev.filter((id) => !testIds.includes(id)));
      // Suppress these IDs for a short window (e.g., 30s) to avoid bounce-back
      const expiresAt = Date.now() + 30_000;
      testIds.forEach((id) => suppressedRef.current.set(id, expiresAt));
      // Re-fetch in background to reconcile with server state
      await loadTests();
      // Notify parent to refresh requirement/tests immediately
      if (typeof onAfterPush === "function") onAfterPush();
      // Schedule a cleanup after window passes (non-blocking)
      setTimeout(() => {
        const changed = cleanupSuppressed();
        if (changed) {
          // Trigger a light refresh to reveal any remaining unpushed that truly exist
          loadTests();
        }
      }, 31_000);
    } catch (e: any) {
      setStatus(`Error: ${e.message}`);
      stopProgress(0, 0);
    } finally {
      setLoading(false);
    }
  };

  const canPush = !loading && testIds.length > 0 && provider === "jira" && !!projectKey.trim();

  return (
    <div className="space-y-3">
      <div className="font-semibold mb-2 text-sm sm:text-base">ALM Integration {requirementId ? `· ${requirementId}` : ""}</div>
      <div className="text-xs sm:text-sm text-muted-foreground">Push test cases {requirementId ? `for ${requirementId}` : ""} to Jira / Polarion / Azure DevOps.</div>
      {showProgress && (
        <div className="space-y-2 animate-fade-in">
          <Progress value={progress} className="h-2" />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {progress < 100 && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {progress >= 100 && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
            <span>{status || (progress < 100 ? "Pushing…" : "Done")}</span>
          </div>
        </div>
      )}
      <Separator className="my-3" />
      <div className="space-y-3">
        <Select value={provider} onValueChange={setProvider}>
          <SelectTrigger className="h-10">
            <SelectValue placeholder="Select ALM" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="jira">Jira</SelectItem>
            <SelectItem value="polarion">Polarion</SelectItem>
            <SelectItem value="azure-devops">Azure DevOps</SelectItem>
          </SelectContent>
        </Select>

        {provider === "jira" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Jira Project Key (e.g., QUAL)</label>
              <Input className="h-9 text-sm" value={projectKey} onChange={(e)=>setProjectKey(e.target.value)} placeholder="QUAL" />
              {!projectKey.trim() && (
                <p className="text-[11px] text-destructive/80">Project key is required to push to Jira.</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Issue Type (e.g., Task, Story)</label>
              <Input className="h-9 text-sm" value={issueType} onChange={(e)=>setIssueType(e.target.value)} placeholder="Task" />
            </div>
          </div>
        )}

        {provider !== "jira" && (
          <div className="relative overflow-hidden rounded-md border border-dashed p-4 sm:p-6 bg-gradient-to-br from-muted/60 to-background">
            <div className="pointer-events-none absolute inset-0 backdrop-blur-[1px]" />
            <div className="relative flex items-center gap-3">
              <div className="size-8 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold">β</div>
              <div>
                <div className="text-sm font-medium">Coming soon</div>
                <div className="text-xs text-muted-foreground">Support for {provider === "polarion" ? "Polarion" : "Azure DevOps"} is coming soon.</div>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <span className={loading ? "animate-pulse-slow" : ""}>Unpushed tests: {testIds.length}</span>
          {loading && <span className="inline-flex items-center gap-1"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading…</span>}
          {error && <span className="inline-flex items-center gap-1 text-destructive"><AlertCircle className="h-3.5 w-3.5" /> {error}</span>}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" className="h-10" onClick={loadTests} disabled={loading}>Refresh Tests</Button>
          <Button className="h-10" onClick={push} disabled={!canPush || loading}>
            {provider !== "jira"
              ? "Coming soon"
              : loading
                ? (<span className="inline-flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Pushing…</span>)
                : `Push ${testIds.length || 0} tests`}
          </Button>
        </div>
        {status && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground whitespace-pre-wrap animate-fade-in">
            {status.startsWith("Error") && <AlertCircle className="h-3.5 w-3.5 text-destructive" />}
            {status.startsWith("Success") && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
            {!status.startsWith("Error") && !status.startsWith("Success") && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{status}</span>
          </div>
        )}
      </div>
    </div>
  );
}
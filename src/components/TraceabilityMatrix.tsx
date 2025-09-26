"use client";
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function TraceabilityMatrix() {
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
  const [rows, setRows] = React.useState<{ requirement: string; tests: string[] }[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/trace", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load traceability");
        if (mounted) setRows(Array.isArray(json.matrix) ? json.matrix : []);
      } catch (e: any) {
        setError(e.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const totals = React.useMemo(() => {
    const requirements = rows.length;
    const tests = rows.reduce((sum, r) => sum + (Array.isArray(r.tests) ? r.tests.length : 0), 0);
    return { requirements, tests };
  }, [rows]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
          Traceability Matrix
          <span className="text-xs font-normal text-muted-foreground">• {totals.requirements} reqs, {totals.tests} tests</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-2 sm:p-4">
        <div className="flex items-center gap-2 text-xs pb-2 min-h-5">
          {loading && <span className="text-muted-foreground">Loading…</span>}
          {error && <span className="text-destructive">{error}</span>}
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-sm border rounded-md overflow-hidden">
            <thead>
              <tr className="bg-muted/70">
                <th className="text-left p-2">Requirement</th>
                <th className="text-left p-2">Test Cases</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <React.Fragment key={row.requirement}>
                  <tr className="border-t odd:bg-card even:bg-muted/30">
                    <td className="p-2 min-w-[160px] align-top">
                      <button
                        className="text-xs px-2 py-0.5 rounded bg-muted hover:bg-muted/80 mr-2 mb-1 sm:mb-0"
                        onClick={() => setExpanded((e) => ({ ...e, [row.requirement]: !e[row.requirement] }))}
                        aria-label={expanded[row.requirement] ? "Hide details" : "Expand details"}
                      >
                        {expanded[row.requirement] ? "Hide" : "Expand"}
                      </button>
                      <span className="font-medium">{row.requirement}</span>
                    </td>
                    <td className="p-2">
                      <div className="flex flex-wrap gap-1.5">
                        {row.tests.map((t) => (
                          <Badge key={t} variant="secondary" className="px-2 py-0.5 text-[11px]">{t}</Badge>
                        ))}
                        {row.tests.length === 0 && (
                          <span className="text-xs text-muted-foreground">No tests</span>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expanded[row.requirement] && (
                    <tr className="bg-muted/40">
                      <td colSpan={2} className="p-3">
                        <div className="space-y-1">
                          <div className="font-medium text-sm">Associated steps & synthetic data</div>
                          <ul className="list-disc pl-4 sm:pl-6 text-sm text-muted-foreground space-y-1">
                            <li>Step 1: …</li>
                            <li>Step 2: …</li>
                            <li>Data: {`{ patientId: "P-${row.requirement.slice(-3)}" }`}</li>
                          </ul>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {!loading && !error && rows.length === 0 && (
                <tr>
                  <td colSpan={2} className="p-4 text-sm text-muted-foreground">No data yet. Generate tests to see traceability.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
"use client";
import * as React from "react";
import { ColumnDef, ColumnFiltersState, Row, HeaderGroup, Header, Cell, CellContext, Updater, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, useReactTable } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export type TestCase = {
  id: string;
  requirement: string;
  type: "Positive" | "Negative" | "Boundary";
  status: "Draft" | "Ready" | "Pushed";
  alm?: string;
  steps?: string[];
};

const initialData: TestCase[] = [
  { id: "TC-001", requirement: "REQ-001", type: "Positive", status: "Ready", steps: ["Open app", "Login", "Verify consent"] },
  { id: "TC-002", requirement: "REQ-002", type: "Negative", status: "Draft", steps: ["Upload PHI", "Expect redaction error"] },
  { id: "TC-003", requirement: "REQ-003", type: "Boundary", status: "Ready", alm: "JIRA-123", steps: ["Generate 10k logs", "Check retention"] },
];

export function TestCaseTable({ 
  globalFilter: externalGlobalFilter, 
  columnFilters: externalColumnFilters, 
  onGlobalFilterChange 
}: { 
  globalFilter?: string; 
  columnFilters?: ColumnFiltersState; 
  onGlobalFilterChange?: (value: string) => void; 
}) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState(externalGlobalFilter || "");
  const [data, setData] = React.useState<TestCase[]>(initialData);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Sync external global filter
  React.useEffect(() => {
    if (externalGlobalFilter !== undefined) {
      setGlobalFilter(externalGlobalFilter);
    }
  }, [externalGlobalFilter]);

  // Load tests from API
  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/tests", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load tests");
        if (mounted && Array.isArray(json.tests)) setData(json.tests);
      } catch (e: any) {
        setError(e.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const requirementIds = Array.from(new Set((data || []).map((t) => t.requirement))).filter(Boolean);
      const ids = requirementIds.length ? requirementIds : ["REQ-001", "REQ-002"];
      const res = await fetch("/api/generate-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirementIds: ids }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Generation failed");
      // After generation, refresh list
      const listRes = await fetch("/api/tests", { cache: "no-store" });
      const listJson = await listRes.json();
      if (!listRes.ok) throw new Error(listJson.error || "Refresh failed");
      setData(Array.isArray(listJson.tests) ? listJson.tests : []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tests", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load tests");
      setData(Array.isArray(json.tests) ? json.tests : []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const columns = React.useMemo<ColumnDef<TestCase>[]>(
    () => [
      { accessorKey: "id", header: "ID" },
      { accessorKey: "requirement", header: "Requirement" },
      {
        accessorKey: "type",
        header: "Type",
        cell: (ctx: CellContext<TestCase, unknown>) => {
          const v = ctx.getValue<string>();
          const color = v === "Positive" ? "bg-green-100 text-green-800" : v === "Negative" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800";
          return <span className={`px-2 py-1 rounded text-xs ${color}`}>{v}</span>;
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: (ctx: CellContext<TestCase, unknown>) => {
          const v = ctx.getValue<string>();
          const color = v === "Ready" ? "bg-blue-100 text-blue-800" : v === "Draft" ? "bg-gray-100 text-gray-800" : "bg-purple-100 text-purple-800";
          return <span className={`px-2 py-1 rounded text-xs ${color}`}>{v}</span>;
        },
      },
      { accessorKey: "alm", header: "Linked ALM Issue", cell: (ctx: CellContext<TestCase, unknown>) => <span className="text-muted-foreground">{ctx.getValue<string>() || "—"}</span> },
      {
        id: "actions",
        header: "Actions",
        cell: (_ctx: CellContext<TestCase, unknown>) => (
          <div className="flex gap-2">
            <Button size="sm" variant="secondary">View</Button>
            <Button size="sm" variant="outline">Edit</Button>
          </div>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: { 
      sorting, 
      globalFilter, 
      columnFilters: externalColumnFilters || [], 
      pagination: { pageIndex: 0, pageSize: 10 } 
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: (updater: Updater<string>) => {
      const newValue = typeof updater === 'function' ? updater(globalFilter) : updater;
      setGlobalFilter(newValue);
      onGlobalFilterChange?.(newValue);
    },
    onColumnFiltersChange: (updater: Updater<ColumnFiltersState>) => {
      // If external, don't manage internally
      if (externalColumnFilters !== undefined) return;
      const current: ColumnFiltersState = externalColumnFilters || [];
      const newFilters = typeof updater === 'function' ? updater(current) : updater;
      // Would set internal column filters here if needed
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});

  return (
    <div className="space-y-3">
      {externalGlobalFilter === undefined && (
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <Input placeholder="Search by ID, Requirement, Type, Status" 
            value={globalFilter ?? ""} 
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGlobalFilter(e.target.value)} 
            className="flex-1 min-w-0 h-10 text-sm"
          />
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={refresh} disabled={loading} className="min-w-[80px] h-10">Refresh</Button>
            <Button size="sm" onClick={generate} disabled={loading} className="min-w-[120px] h-10">Generate Tests</Button>
          </div>
          {loading && <span className="text-xs text-muted-foreground">Loading…</span>}
          {error && <span className="text-xs text-destructive">{error}</span>}
        </div>
      )}
      <div className="w-full overflow-x-auto rounded-md border">
        <table className="w-full text-xs">
          <thead className="bg-muted/50">
            {table.getHeaderGroups().map((hg: HeaderGroup<TestCase>) => (
              <tr key={hg.id}>
                {hg.headers.map((h: Header<TestCase, unknown>) => (
                  <th key={h.id} className="text-left py-2 px-2 font-semibold cursor-pointer select-none" onClick={h.column.getToggleSortingHandler()}>
                    <div className="flex items-center gap-1">
                      {flexRender(h.column.columnDef.header, h.getContext())}
                      {h.column.getIsSorted() === "asc" ? " ▲" : h.column.getIsSorted() === "desc" ? " ▼" : ""}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((r: Row<TestCase>) => (
              <React.Fragment key={r.id}>
                <tr className="border-t hover:bg-muted/50">
                  {r.getVisibleCells().map((c: Cell<TestCase, unknown>, idx: number) => (
                    <td key={c.id} className="py-2 px-2 align-top min-w-[60px]">
                      {idx === 0 ? (
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1">
                          <button className="text-xs px-2 py-1 rounded bg-muted hover:bg-accent whitespace-nowrap mb-1 sm:mb-0" onClick={() => setExpanded((prev) => ({ ...prev, [r.id]: !prev[r.id] }))}>
                            {expanded[r.id] ? "Hide" : "Show"} Steps
                          </button>
                          {c.column.columnDef.cell
                            ? flexRender(c.column.columnDef.cell, c.getContext())
                            : String(c.getValue() ?? "")}
                        </div>
                      ) : (
                        c.column.columnDef.cell
                          ? flexRender(c.column.columnDef.cell, c.getContext())
                          : String(c.getValue() ?? "")
                      )}
                    </td>
                  ))}
                </tr>
                {expanded[r.id] && (
                  <tr className="bg-muted/70">
                    <td colSpan={columns.length} className="p-3">
                      <div className="space-y-2">
                        <div className="font-medium text-sm">Steps</div>
                        <ul className="list-disc pl-4 sm:pl-6 text-sm space-y-1">
                          {(r.original.steps ?? []).map((s: string, i: number) => (
                            <li key={i} className="break-words">{s}</li>
                          ))}
                        </ul>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-between pt-2 gap-2">
        <div className="text-xs text-muted-foreground">
          Showing {table.getRowModel().rows.length} of {table.getFilteredRowModel().rows.length} rows
        </div>
        <div className="flex gap-1 sm:gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => table.previousPage()} 
            disabled={!table.getCanPreviousPage()}
            className="min-w-[80px] h-9"
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground px-2">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => table.nextPage()} 
            disabled={!table.getCanNextPage()}
            className="min-w-[80px] h-9"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
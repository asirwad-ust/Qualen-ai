"use client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RequirementCard } from "@/components/RequirementCard";
import { TraceabilityMatrix } from "@/components/TraceabilityMatrix";
import { SidebarChat } from "@/components/SidebarChat";
import { FiltersBar } from "@/components/FiltersBar";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?redirect=/dashboard");
    }
  }, [isPending, session, router]);

  // Replace hardcoded requirements with API-driven state
  const [requirements, setRequirements] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<string[]>([]);

  // Filter states
  const [globalSearch, setGlobalSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all-types");
  const [statusFilter, setStatusFilter] = useState("all-statuses");

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Load requirements from API
  const loadRequirements = async (opts?: { signal?: AbortSignal; background?: boolean }) => {
    const background = opts?.background ?? false;
    try {
      setError(null);
      if (!hasLoadedOnce && !background) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }
      const res = await fetch(`/api/requirements`, { cache: "no-store", signal: opts?.signal });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.requirements)) {
        setRequirements(data.requirements);
      } else {
        setError("Failed to load requirements");
      }
    } catch (_) {
      setError("Network error while loading requirements");
    } finally {
      if (!hasLoadedOnce) setHasLoadedOnce(true);
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    const ac = new AbortController();
    loadRequirements({ signal: ac.signal, background: false });

    // Light polling to capture newly created requirements and eventual consistency
    const interval = setInterval(() => loadRequirements({ background: true }), 15000);

    // Refresh when tab becomes visible again (e.g., after returning from /requirements)
    const onVis = () => {
      if (document.visibilityState === "visible") loadRequirements({ background: true });
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      ac.abort();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: requirements.length };
    for (const r of requirements) {
      const s = String(r.status || r.state || "").toLowerCase() || "pending";
      counts[s] = (counts[s] || 0) + 1;
    }
    return counts;
  }, [requirements]);

  // Filtered requirements based on global search and status
  const filteredRequirements = useMemo(() => {
    return requirements.filter((req) => {
      const matchesSearch =
        globalSearch === "" ||
        String(req.id || "").toLowerCase().includes(globalSearch.toLowerCase()) ||
        String(req.title || req.name || "").toLowerCase().includes(globalSearch.toLowerCase());

      const s = String(req.status || req.state || "").toLowerCase() || "pending";
      const matchesStatus = statusFilter === "all-statuses" || s === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requirements, globalSearch, statusFilter]);

  // New: Place auth-loading gate AFTER all hooks to keep hook order consistent
  if (isPending || !session?.user) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-dvh overflow-hidden">
      {/* Fix dynamic Tailwind width class by toggling explicit classes */}
      <aside className={`hidden md:flex transition-all duration-300 ease-in-out ${isSidebarOpen ? "w-80" : "w-0"} border-r bg-card/50 overflow-hidden flex-shrink-0`}>
        <SidebarChat onHighlight={(ids)=>setSelected(ids)} requirements={requirements} currentRoute="/dashboard" />
      </aside>
      <main className="flex-1 p-2 sm:p-4 bg-muted/20 overflow-auto min-h-0">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4 sm:gap-0">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold tracking-tight">Qualen</h1>
            <Badge variant="secondary">MVP</Badge>
            <Badge variant="outline" className="hidden sm:inline-flex">{requirements.length} reqs</Badge>
            {isRefreshing && (
              <Loader2 className="hidden sm:inline-flex h-3.5 w-3.5 animate-spin text-muted-foreground" aria-label="Refreshing requirements" />
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="hidden md:flex ml-2 p-2 h-8 w-8"
            >
              {isSidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild size="sm" className="md:h-10 md:px-6">
              <a href="/requirements">Create Requirement</a>
            </Button>
            <Button size="sm" variant="outline" onClick={() => loadRequirements({ background: true })} disabled={isRefreshing}>
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </Button>
          </div>
        </header>

        <FiltersBar 
          search={globalSearch}
          onSearchChange={setGlobalSearch}
          typeFilter={typeFilter}
          onTypeChange={setTypeFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
        />

        {/* Quick status filters */}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={statusFilter === "all-statuses" ? "default" : "outline"}
            onClick={() => setStatusFilter("all-statuses")}
          >
            All <Badge className="ml-2" variant="secondary">{statusCounts.all || 0}</Badge>
          </Button>
          <Button
            size="sm"
            variant={statusFilter === "draft" ? "default" : "outline"}
            onClick={() => setStatusFilter("draft")}
          >
            Draft <Badge className="ml-2" variant="secondary">{statusCounts.draft || 0}</Badge>
          </Button>
          <Button
            size="sm"
            variant={statusFilter === "pending" ? "default" : "outline"}
            onClick={() => setStatusFilter("pending")}
          >
            Pending <Badge className="ml-2" variant="secondary">{statusCounts.pending || 0}</Badge>
          </Button>
          <Button
            size="sm"
            variant={statusFilter === "processed" ? "default" : "outline"}
            onClick={() => setStatusFilter("processed")}
          >
            Processed <Badge className="ml-2" variant="secondary">{statusCounts.processed || 0}</Badge>
          </Button>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm">
            {error}
          </div>
        )}

        {selected.length > 0 && (
          <div className="mt-3 flex items-center justify-between rounded-md border bg-card px-3 py-2 text-sm">
            <span><span className="font-medium">{selected.length}</span> selected</span>
            <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => setSelected([])}>Clear selection</Button>
          </div>
        )}

        {/* Grid / states */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 mt-4">
          {!hasLoadedOnce && isLoading && Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-md border bg-card animate-pulse" />
          ))}

          {hasLoadedOnce && filteredRequirements.length === 0 && (
            <div className="col-span-full">
              <div className="rounded-md border bg-card p-6 text-center">
                <h3 className="font-medium">No requirements found</h3>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting filters or create a new requirement.</p>
                <div className="mt-4 flex justify-center gap-2">
                  <Button asChild size="sm">
                    <a href="/requirements">Create Requirement</a>
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setGlobalSearch(""); setStatusFilter("all-statuses"); }}>
                    Reset Filters
                  </Button>
                </div>
              </div>
            </div>
          )}

          {filteredRequirements.map((r) => (
            <RequirementCard 
              key={r.id} 
              id={r.id} 
              title={(r.title || r.name) as any} 
              status={(r.status || "Pending") as any} 
              highlighted={selected.includes(r.id)}
              hasGenerated={Boolean(r.testsCount || r.hasTests || r.generated)}
              draft={String(r.status || r.state || "").toLowerCase() === "draft"}
            />
          ))}
        </div>

        <Separator className="my-4 sm:my-6" />

        <section className="space-y-3">
          <TraceabilityMatrix />
        </section>
      </main>
    </div>
  );
}
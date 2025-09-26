"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";
import Link from "next/link";

export function RequirementCard({ id, title, status, highlighted, hasGenerated, draft }: { id: string; title: string; status: "Processed" | "Pending" | "Error" | "Draft" | string; highlighted?: boolean; hasGenerated?: boolean; draft?: boolean }) {
  const statusColor =
    status === "Processed"
      ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
      : String(status).toLowerCase() === "pending"
      ? "bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400"
      : String(status).toLowerCase() === "draft"
      ? "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
      : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";

  const showJiraReady = Boolean(hasGenerated && draft);

  return (
    <Link href={`/requirements/${id}`} className="block group">
      <Card className={`p-3 sm:p-4 transition-all duration-200 ease-out group-hover:shadow-md group-hover:-translate-y-1 cursor-pointer border-border/50 ${highlighted ? "ring-2 ring-primary/50 shadow-lg" : ""}`}>
        <CardHeader className="pb-2 sm:pb-3">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5 text-muted-foreground group-hover:text-primary transition-colors">
              <FileText className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-sm sm:text-base leading-tight">
                <span className="font-semibold truncate max-w-[12rem] sm:max-w-[18rem] group-hover:underline" title={id}>{id}</span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {showJiraReady && (
                    <Badge variant="secondary" className="text-[10px] leading-none px-2 py-0.5 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50">
                      Jira push ready
                    </Badge>
                  )}
                  <Badge variant="secondary" className={`${statusColor} text-xs px-2.5 py-0.5 font-medium border`}>
                    {status}
                  </Badge>
                </div>
              </CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 pt-1">
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed group-hover:text-foreground transition-colors" title={title}>{title}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
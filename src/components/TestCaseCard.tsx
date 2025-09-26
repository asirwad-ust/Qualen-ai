"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, AlertCircle, ExternalLink, MoreVertical } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type TestCase = {
  id: string;
  requirement: string;
  type: "Positive" | "Negative" | "Boundary";
  status: "Draft" | "Ready" | "Pushed";
  alm?: string;
  steps?: string[];
};

type TestCaseCardProps = {
  testCase: TestCase;
};

export function TestCaseCard({ testCase }: TestCaseCardProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Ready":
      case "Pushed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "Draft":
        return <Clock className="h-4 w-4 text-amber-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ready":
      case "Pushed":
        return "bg-green-100 text-green-800";
      case "Draft":
        return "bg-amber-100 text-amber-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Positive":
        return "bg-blue-100 text-blue-800";
      case "Negative":
        return "bg-orange-100 text-orange-800";
      case "Boundary":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case "Positive":
        return "border-l-blue-500";
      case "Negative":
        return "border-l-orange-500";
      case "Boundary":
        return "border-l-purple-500";
      default:
        return "border-l-gray-500";
    }
  };

  return (
    <Card className={`border-l-4 ${getBorderColor(testCase.type)} hover:shadow-md transition-shadow`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <h4 className="font-medium text-sm">{testCase.id}</h4>
            <Badge variant="secondary" className={getTypeColor(testCase.type)}>
              {testCase.type}
            </Badge>
            <div className="flex items-center gap-1">
              {getStatusIcon(testCase.status)}
              <Badge variant="secondary" className={getStatusColor(testCase.status)}>
                {testCase.status}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {testCase.alm && (
              <Button variant="outline" size="sm" className="gap-1 h-7 text-xs">
                <ExternalLink className="h-3 w-3" />
                {testCase.alm}
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32">
                <DropdownMenuItem className="gap-2 text-xs">
                  Edit Test
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 text-xs">
                  Run Test
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2 text-xs text-destructive">
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        {testCase.steps && testCase.steps.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2 text-muted-foreground">Test Steps:</p>
            <ol className="text-sm space-y-1">
              {testCase.steps.map((step, index) => (
                <li key={index} className="flex gap-2 items-start">
                  <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded flex-shrink-0 mt-0.5">
                    {index + 1}
                  </span>
                  <span className="text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
"use client";
import { ChevronRight, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center space-x-1 text-sm text-muted-foreground mb-4">
      <Button variant="ghost" size="sm" asChild className="h-auto p-1">
        <a href="/dashboard" className="flex items-center gap-1 hover:text-foreground">
          <Home className="h-3 w-3" />
          Dashboard
        </a>
      </Button>
      
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3" />
          {item.href ? (
            <Button variant="ghost" size="sm" asChild className="h-auto p-1">
              <a href={item.href} className="hover:text-foreground">
                {item.label}
              </a>
            </Button>
          ) : (
            <span className="font-medium text-foreground">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
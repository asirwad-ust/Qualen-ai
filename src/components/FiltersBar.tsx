"use client";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export function FiltersBar({ 
  search, 
  onSearchChange, 
  typeFilter, 
  onTypeChange, 
  statusFilter, 
  onStatusChange 
}: { 
  search: string; 
  onSearchChange: (value: string) => void; 
  typeFilter: string; 
  onTypeChange: (value: string) => void; 
  statusFilter: string; 
  onStatusChange: (value: string) => void; 
}) {
  return (
    <div className="rounded-md border bg-card p-2 sm:p-3">
      <div className="flex flex-col md:flex-row md:items-center gap-2 sm:gap-3">
        <div className="flex-1">
          <Input 
            placeholder="Search by Requirement ID, Type, Status" 
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-10 text-sm"
          />
        </div>
        <Separator className="md:hidden my-2" />
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={typeFilter} onValueChange={onTypeChange}>
            <SelectTrigger className="w-full sm:w-32 md:w-48 h-10">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-types">All Types</SelectItem>
              <SelectItem value="Positive">Positive</SelectItem>
              <SelectItem value="Negative">Negative</SelectItem>
              <SelectItem value="Boundary">Boundary</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={onStatusChange}>
            <SelectTrigger className="w-full sm:w-32 md:w-48 h-10">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-statuses">All Statuses</SelectItem>
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Ready">Ready</SelectItem>
              <SelectItem value="Pushed">Pushed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
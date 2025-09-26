"use client";
import { useCallback, useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { File, Upload, ClipboardList } from "lucide-react";
import { useSession } from "@/lib/auth-client";

export default function RequirementsPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [titleError, setTitleError] = useState("");
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?redirect=${encodeURIComponent("/requirements")}`);
    }
  }, [isPending, session, router]);

  const onDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const dropped = Array.from(e.dataTransfer.files || []).filter(f => f.type === 'text/plain' || f.type === 'application/pdf' || !f.type); // Jira-like: docs/txt
    if (dropped.length) {
      setFiles((prev) => [...prev, ...dropped]);
      toast.success(`Added ${dropped.length} file${dropped.length > 1 ? 's' : ''}`);
    } else {
      toast.error("Please select document files (TXT, PDF, etc.)");
    }
  }, []);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []).filter(f => f.type === 'text/plain' || f.type === 'application/pdf' || !f.type);
    if (picked.length) {
      setFiles((prev) => [...prev, ...picked]);
      toast.success(`Added ${picked.length} file${picked.length > 1 ? 's' : ''}`);
    } else {
      toast.error("Please select document files (TXT, PDF, etc.)");
    }
  };

  const remove = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    toast.info("File removed");
  };

  const validateForm = () => {
    if (!title.trim()) {
      setTitleError("Title is required");
      return false;
    }
    setTitleError("");
    return true;
  };

  const submit = async (): Promise<string | null> => {
    if (!validateForm()) return null;
    setStatus("Creating requirement…");
    setUploading(true);
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    fd.append("title", title);
    fd.append("description", description);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      const createdIds: string[] = Array.isArray(data.requirementIds) ? data.requirementIds : [];
      setStatus(`Created: ${createdIds.join(", ") || "(none)"}`);
      toast.success("Requirement created successfully!");
      return createdIds[0] || null;
    } catch (e: any) {
      setStatus(`Error: ${e.message}`);
      toast.error("Failed to create requirement");
      return null;
    } finally {
      setUploading(false);
    }
  };

  if (isPending || !session?.user) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="size-6 rounded-full border-2 border-muted-foreground/30 border-t-primary animate-spin" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 max-w-4xl mx-auto space-y-6 bg-background">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">Requirements</h1>
          <Badge variant="secondary" className="text-xs">Jira-like Workflow</Badge>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="flex items-center gap-2">
              <File className="h-4 w-4" />
              Create Requirement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5" />
                Create New Requirement
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="title" className="text-sm font-medium">Title <span className="text-destructive">*</span></Label>
                <Input 
                  id="title" 
                  value={title} 
                  onChange={(e)=> {setTitle(e.target.value); setTitleError("");}} 
                  placeholder="e.g., REQ-001: Patient consent capture system" 
                  className={`text-base border ${titleError ? 'border-destructive focus:border-destructive' : ''}`} 
                  required 
                />
                {titleError && <p className="text-xs text-destructive mt-1">{titleError}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="description" className="text-sm font-medium">Description</Label>
                <Textarea 
                  id="description" 
                  value={description} 
                  onChange={(e)=>setDescription(e.target.value)} 
                  placeholder="Provide detailed description, acceptance criteria, or business rules…" 
                  className="text-sm min-h-[100px]" 
                  rows={4}
                />
                <p className="text-xs text-muted-foreground mt-1">Optional but recommended for better test generation.</p>
              </div>
            </div>
            <DialogFooter className="gap-3 mt-4">
              <Button variant="outline" onClick={()=>setOpen(false)} disabled={uploading} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={async()=>{
                  const id = await submit();
                  if (id) {
                    setOpen(false);
                    setTitle(""); setDescription(""); setFiles([]);
                    setStatus(null);
                    router.push(`/requirements/${id}`);
                  }
                }}
                disabled={uploading || !title.trim()}
                className="min-w-[140px] flex items-center gap-2"
              >
                {uploading ? (
                  <>
                    <Upload className="h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Create
                  </>
                )}
              </Button>
            </DialogFooter>
            {status && <div className={`text-sm p-2 rounded ${uploading ? 'bg-muted' : 'bg-accent'} mt-3 whitespace-pre-wrap`}>{status}</div>}
          </DialogContent>
        </Dialog>
      </div>

      {/* How it Works Section */}
      <Card className="border-accent/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ClipboardList className="h-5 w-5" />
            How it Works
          </CardTitle>
          <p className="text-sm text-muted-foreground">Follow this simple flow to create requirements and generate tests, Jira-style.</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-2 p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2 font-medium">
                <File className="h-4 w-4" />
                1. Create or Upload
              </div>
              <p className="text-muted-foreground">Define requirements via form or drag-drop documents for processing.</p>
            </div>
            <div className="space-y-2 p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2 font-medium">
                <Upload className="h-4 w-4" />
                2. Generate Tests
              </div>
              <p className="text-muted-foreground">AI analyzes requirements to auto-generate comprehensive test cases with synthetic data.</p>
            </div>
            <div className="space-y-2 p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2 font-medium">
                <ClipboardList className="h-4 w-4" />
                3. Trace & Integrate
              </div>
              <p className="text-muted-foreground">Review traceability matrix, then push tests to Jira for execution and compliance.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Area */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Upload className="h-5 w-5" />
            Upload Requirement Files
          </CardTitle>
          <p className="text-sm text-muted-foreground">Drag & drop or select documents to create requirements instantly.</p>
        </CardHeader>
        <CardContent className="p-4">
          <div
            onDragEnter={onDragEnter}
            onDragOver={(e)=>e.preventDefault()}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 min-h-[160px] flex flex-col items-center justify-center cursor-pointer ${
              isDragOver 
                ? 'border-primary bg-primary/5 scale-105 shadow-md' 
                : 'border-border bg-muted/20 hover:bg-muted/30'
            }`}
          >
            {isDragOver ? (
              <>
                <Upload className="h-8 w-8 text-primary mb-2 animate-bounce" />
                <div className="text-lg font-medium text-primary">Drop files here</div>
                <div className="text-sm text-muted-foreground">Supported: TXT, PDF, DOC</div>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <div className="text-lg font-medium">Drag & drop files here</div>
                <div className="text-sm text-muted-foreground mt-1">or click to browse</div>
                <Input type="file" multiple onChange={onSelect} className="mt-4 cursor-pointer hidden" id="file-upload" />
                <label htmlFor="file-upload" className="mt-3">
                  <Button variant="outline" size="sm" asChild>
                    <span>Browse Files</span>
                  </Button>
                </label>
              </>
            )}
          </div>
          {files.length > 0 && (
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between text-sm font-medium text-foreground">
                <span>Selected Files ({files.length})</span>
                <Badge variant="secondary">{files.reduce((sum, f) => sum + f.size, 0) / 1024 | 0} KB</Badge>
              </div>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted/20 rounded-md border hover:bg-muted/30">
                    <div className="flex items-center gap-2 flex-1">
                      <File className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="truncate text-sm">{f.name}</span>
                      <Badge variant="outline" className="ml-auto text-xs">{(f.size / 1024).toFixed(1)} KB</Badge>
                    </div>
                    <Button variant="ghost" size="sm" onClick={()=>remove(i)} className="h-6 w-6 p-0 ml-2">
                      ×
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                <Button className="flex-1" variant="outline" size="sm" onClick={()=> { setFiles([]); toast.info("Files cleared"); }} disabled={uploading}>
                  Clear All
                </Button>
                <Button
                  className="flex-1 flex items-center gap-2"
                  size="sm"
                  onClick={async()=>{
                    const id = await submit();
                    if (id) {
                      setFiles([]);
                      router.push(`/requirements/${id}`);
                    }
                  }}
                  disabled={uploading || !files.length}
                >
                  {uploading ? (
                    <>
                      <Upload className="h-4 w-4 animate-spin" />
                      Uploading {files.length} file{files.length !== 1 ? 's' : ''}
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Upload & Create
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
          {status && <div className={`text-sm p-3 rounded-lg mt-4 ${uploading ? 'bg-muted' : status.includes('Error') ? 'bg-destructive/10 text-destructive' : 'bg-accent/10 text-accent-foreground'}`}>{status}</div>}
        </CardContent>
      </Card>

      {/* FAQs Section */}
      <Card className="border-accent/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ClipboardList className="h-5 w-5" />
            FAQs
          </CardTitle>
          <p className="text-sm text-muted-foreground">Common questions about creating requirements and generating tests.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <details className="group rounded-md border bg-card [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left">
              <span className="font-medium">What file types are supported?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <div className="px-4 pb-4 pt-0 text-sm text-muted-foreground">
              TXT and PDF are fully supported. Other document types without a MIME type may also work. For best results, keep one requirement per document.
            </div>
          </details>

          <details className="group rounded-md border bg-card [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left">
              <span className="font-medium">Do I need a title and description?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <div className="px-4 pb-4 pt-0 text-sm text-muted-foreground">
              Title is required and helps create a clear Requirement ID (e.g., REQ-001). A description is optional but improves AI-generated test quality.
            </div>
          </details>

          <details className="group rounded-md border bg-card [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left">
              <span className="font-medium">How long does generation take?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <div className="px-4 pb-4 pt-0 text-sm text-muted-foreground">
              Typically a few seconds per requirement. You can continue working while tests are generated. The requirement page shows loading skeletons until results are ready.
            </div>
          </details>

          <details className="group rounded-md border bg-card [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left">
              <span className="font-medium">What about compliance and traceability?</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
            </summary>
            <div className="px-4 pb-4 pt-0 text-sm text-muted-foreground">
              Every generated test is linked back to its requirement. Use the Traceability Matrix to review coverage and export, and push to Jira/Azure DevOps for execution.
            </div>
          </details>

          <p className="text-xs text-muted-foreground pt-1">Need more help? Visit Requirements in the sidebar or contact support.</p>
        </CardContent>
      </Card>
    </div>
  );
}
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero / Header */}
      <section className="border-b bg-[radial-gradient(60rem_40rem_at_50%_-10%,_var(--accent)_0%,_transparent_60%)]">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <div className="flex flex-col gap-4">
            <Badge variant="secondary" className="w-fit rounded-full">Documentation</Badge>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Product Documentation</h1>
            <p className="text-muted-foreground max-w-2xl">
              Welcome to Qualen docs. This guide covers getting started, key features, FAQs, and API references to help
              you generate compliant test cases from your requirements.
            </p>
            <div className="text-xs text-muted-foreground">
              Part of UST D3 "Hack the Vibe" Hackathon. Team: Asirwad Sali (Developer), Narendran Murali (AI Engineer),
              Amith MP (DevOps & GCP), Kailas Nath S (Product Analyst).
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-3 gap-8">
          {/* Left column - main docs */}
          <div className="lg:col-span-2 space-y-8">
            {/* Introduction */}
            <Card>
              <CardHeader>
                <CardTitle>Introduction</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-3">
                <p>
                  Qualen provides a Jira-like workspace for healthcare QA: organize requirements, auto-generate
                  positive/negative/boundary test cases with AI, maintain traceability, and export to your ALM tools.
                </p>
                <p>
                  These docs outline the platform, how to get started, and where to find help.
                </p>
              </CardContent>
            </Card>

            {/* Getting Started */}
            <Card>
              <CardHeader>
                <CardTitle>Getting Started</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-4">
                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    Launch the app from the header or homepage: Dashboard.
                  </li>
                  <li>
                    Go to Requirements and create a requirement or upload DOCX/PDF/CSV.
                  </li>
                  <li>
                    Open the requirement to generate tests. Review AI suggestions and approve.
                  </li>
                  <li>
                    Track traceability and export to your ALM (Jira/Polarion/Azure DevOps).
                  </li>
                </ol>
              </CardContent>
            </Card>

            {/* Features & Usage */}
            <Card>
              <CardHeader>
                <CardTitle>Features & Usage</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-3">
                <ul className="list-disc pl-5 space-y-2">
                  <li>Jira-style boards for moving requirements across statuses.</li>
                  <li>AI-generated test suites: positive, negative, boundary.</li>
                  <li>End-to-end traceability matrix with exportable artifacts.</li>
                  <li>ALM integrations for synced tickets and audits.</li>
                  <li>Compliance-aware workflows (HIPAA-conscious design).</li>
                </ul>
              </CardContent>
            </Card>

            {/* FAQs */}
            <Card>
              <CardHeader>
                <CardTitle>FAQs</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-4">
                <div>
                  <div className="font-medium text-foreground">Which formats do you support?</div>
                  <p>DOCX, PDF, CSV, and plain text. Manual entry is supported.</p>
                </div>
                <div>
                  <div className="font-medium text-foreground">How do you handle compliance?</div>
                  <p>Traceability-first design, status badges, and audit-ready exports.</p>
                </div>
                <div>
                  <div className="font-medium text-foreground">Can we push to Jira or ADO?</div>
                  <p>Yes, select tests and push; we keep ticket IDs synced.</p>
                </div>
                <div>
                  <div className="font-medium text-foreground">Is there a free trial?</div>
                  <p>Start free and upgrade when ready.</p>
                </div>
              </CardContent>
            </Card>

            {/* API Reference */}
            <Card>
              <CardHeader>
                <CardTitle>API Reference</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-3">
                <p>
                  The MVP includes internal APIs for uploading requirements, generating tests, traceability, and ALM push.
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li><code className="text-foreground">POST /api/upload</code> — Upload requirement files</li>
                  <li><code className="text-foreground">POST /api/generate-tests</code> — Generate AI test cases</li>
                  <li><code className="text-foreground">GET /api/trace</code> — Fetch traceability matrix</li>
                  <li><code className="text-foreground">POST /api/push-alm</code> — Push to ALM systems</li>
                </ul>
              </CardContent>
            </Card>

            {/* Support */}
            <Card>
              <CardHeader>
                <CardTitle>Support & Contact</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-3">
                <p>
                  Can’t find what you’re looking for? Reach out to the hackathon team via email:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Asirwad Sali — Developer</li>
                  <li>Narendran Murali — AI Engineer</li>
                  <li>Amith MP — DevOps & GCP</li>
                  <li>Kailas Nath S — Product Analyst</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Right column - quick links */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Links</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <div><a className="hover:underline" href="/dashboard">Open Dashboard</a></div>
                <div><a className="hover:underline" href="/requirements">Create a Requirement</a></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>About this MVP</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Built for the UST D3 "Hack the Vibe" Hackathon as a demo of AI-powered, compliance-aware QA workflows.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
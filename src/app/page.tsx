import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ParallaxBubbles from "@/components/parallax-bubbles";
import { MagicBento } from "@/components/magic-bento";
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  LineChart,
  Workflow,
  FileText,
  Layers3,
  Zap,
  Users,
  Star,
  Bot,
  Rocket,
  Cpu,
  Server,
  Database,
  Cloud,
  Lock,
} from "lucide-react";
import Threads from "@/components/threads";
import { Marquee } from "@/components/ui/marquee";
import ArchitectureBeams from "@/components/architecture-beams";
import LandingChat from "@/components/landing/landing-chat";
import Image from "next/image";
import { SmoothScroll } from "@/components/smooth-scroll";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SmoothScroll />
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Threads background */}
        <div className="hidden md:block absolute inset-0 z-10">
          <Threads amplitude={1} distance={0} enableMouseInteraction className="h-full w-full pointer-events-none" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_40rem_at_50%_-10%,_var(--accent)_0%,_transparent_60%)] opacity-60" />
        <ParallaxBubbles />
        <div className="relative z-20 max-w-7xl mx-auto px-4 py-24 md:py-28">
          <div className="flex flex-col items-center text-center gap-6 animate-fade-in">
            <Badge className="rounded-full px-3 py-1" variant="secondary">
              Qualen • AI for Healthcare QA
            </Badge>
            <h1 className="text-4xl md:text-6xl font-semibold tracking-tight max-w-4xl animate-fade-in-up">
              Generate compliant test cases from your requirements in minutes
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl animate-fade-in-up delay-200">
              Jira-like workflows for requirements, test generation, traceability and audits — purpose-built for HIPAA-driven teams.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mt-2 animate-fade-in-up delay-400">
              <Button size="lg" asChild>
                <a href="/dashboard" className="inline-flex items-center gap-2">
                  Launch Dashboard <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="/requirements">Create a Requirement</a>
              </Button>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-3 animate-fade-in-up delay-600">
              <div className="flex items-center gap-1"><ShieldCheck className="h-4 w-4" /> HIPAA-conscious</div>
              <div className="flex items-center gap-1"><Zap className="h-4 w-4" /> 95% faster creation</div>
              <div className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Traceability-first</div>
            </div>
          </div>
        </div>
      </section>

      {/* Logos / Social proof */}
      <section className="py-10 border-y">
        <div className="max-w-7xl mx-auto px-4">
          <div className="relative overflow-hidden h-12">
            <Marquee className="opacity-75 hover:opacity-100 mt-0 sm:mt-0" pauseOnHover speed={30} aria-label="Trusted by">
              <div className="mx-6">
                <div className="h-10 px-6 py-2 flex items-center justify-center bg-background/80 rounded-md border grayscale hover:grayscale-0 transition-all duration-300">
                  <span className="text-sm font-medium text-muted-foreground">Atlassian</span>
                </div>
              </div>
              <div className="mx-6">
                <div className="h-10 px-6 py-2 flex items-center justify-center bg-background/80 rounded-md border grayscale hover:grayscale-0 transition-all duration-300">
                  <span className="text-sm font-medium text-muted-foreground">Jira</span>
                </div>
              </div>
              <div className="mx-6">
                <div className="h-10 px-6 py-2 flex items-center justify-center bg-background/80 rounded-md border grayscale hover:grayscale-0 transition-all duration-300">
                  <span className="text-sm font-medium text-muted-foreground">Azure DevOps</span>
                </div>
              </div>
              <div className="mx-6">
                <div className="h-10 px-6 py-2 flex items-center justify-center bg-background/80 rounded-md border grayscale hover:grayscale-0 transition-all duration-300">
                  <span className="text-sm font-medium text-muted-foreground">Polarion</span>
                </div>
              </div>
            </Marquee>
          </div>
        </div>
      </section>

      {/* Product preview */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6 animate-slide-in-left">
            <Badge variant="secondary" className="rounded-full">Unified QA workspace</Badge>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
              Jira-style boards for healthcare testing
            </h2>
            <p className="text-muted-foreground">
              Organize requirements, auto-generate tests with AI, maintain a live traceability matrix, and export to your ALM — all in one place.
            </p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5" /> Drag-and-drop requirements across statuses</li>
              <li className="flex items-start gap-3"><Sparkles className="h-5 w-5 text-blue-500 mt-0.5" /> AI-generated positive, negative, and boundary tests</li>
              <li className="flex items-start gap-3"><Layers3 className="h-5 w-5 text-purple-500 mt-0.5" /> End-to-end traceability and audit-ready reports</li>
              <li className="flex items-start gap-3"><LineChart className="h-5 w-5 text-amber-500 mt-0.5" /> Progress insights and compliance status</li>
            </ul>
            <div className="flex gap-3 pt-2">
              <Button asChild>
                <a href="/dashboard">Start free</a>
              </Button>
              <Button variant="outline" asChild>
                <a href="/requirements">Try with a sample</a>
              </Button>
            </div>
          </div>
          <div className="relative animate-slide-in-right">
            <div className="relative mx-auto border-gray-800 dark:border-gray-800 bg-gray-800 border-[8px] rounded-t-xl h-[172px] max-w-[301px] md:h-[294px] md:max-w-[512px]">
              <div className="rounded-lg overflow-hidden h-[156px] md:h-[278px] bg-white dark:bg-gray-800">
                <Image
                  src="/landing_app_demo.png"
                  alt="Qualen board preview"
                  width={1024}
                  height={640}
                  className="dark:hidden h-[156px] md:h-[278px] w-full rounded-lg object-cover"
                  priority
                />
                <Image
                  src="/landing_app_demo.png"
                  alt="Qualen board preview (dark)"
                  width={1024}
                  height={640}
                  className="hidden dark:block h-[156px] md:h-[278px] w-full rounded-lg object-cover"
                  priority
                />
              </div>
            </div>
            <div className="relative mx-auto bg-gray-900 dark:bg-gray-700 rounded-b-xl rounded-t-sm h-[17px] max-w-[351px] md:h-[21px] md:max-w-[597px]">
              <div className="absolute left-1/2 top-0 -translate-x-1/2 rounded-b-xl w-[56px] h-[5px] md:w-[96px] md:h-[8px] bg-gray-800" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h3 className="text-2xl md:text-3xl font-semibold">Everything you need for compliant QA</h3>
            <p className="text-muted-foreground mt-2">Purpose-built tooling that mirrors how regulated teams work — without the spreadsheet chaos.</p>
          </div>
          <div className="flex justify-center">
            <MagicBento
              textAutoHide
              enableStars
              enableSpotlight
              enableBorderGlow
              enableTilt
              enableMagnetism
              clickEffect
              spotlightRadius={300}
              particleCount={12}
              glowColor="132, 0, 255"
            />
          </div>
        </div>
      </section>

      {/* Chatbot - About Qualen Chat */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge variant="secondary" className="rounded-full">Meet Qualen Chat</Badge>
            <h3 className="text-2xl md:text-3xl font-semibold mt-3">Your QA copilot — fast, smart, and getting more agentic</h3>
            <p className="text-muted-foreground mt-2">Ask for test cases, traceability, or compliance insights. It understands your requirements and your workflow.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="animate-fade-in-up">
              <CardHeader>
                <Zap className="h-6 w-6 text-amber-500" />
                <CardTitle className="mt-2">Lightning Fast</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Answers in seconds with optimized prompts and streaming responses.</CardContent>
            </Card>
            <Card className="animate-fade-in-up delay-200">
              <CardHeader>
                <Bot className="h-6 w-6 text-blue-500" />
                <CardTitle className="mt-2">Context-Aware</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Grounded on your requirements and artifacts for precise outputs.</CardContent>
            </Card>
            <Card className="animate-fade-in-up delay-400">
              <CardHeader>
                <Cpu className="h-6 w-6 text-purple-500" />
                <CardTitle className="mt-2">Workflow-Savvy</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Understands Jira-style states and keeps IDs/links in sync.</CardContent>
            </Card>
            <Card className="animate-fade-in-up delay-600">
              <CardHeader>
                <Rocket className="h-6 w-6 text-emerald-500" />
                <CardTitle className="mt-2">Agentic (Soon)</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Autonomous actions like generating, linking, and exporting — coming soon.</CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Architecture boast */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge variant="secondary" className="rounded-full">Architecture</Badge>
            <h3 className="text-2xl md:text-3xl font-semibold mt-3">Unbreakable System Architecture</h3>
            <p className="text-muted-foreground mt-2">Built on battle-tested infrastructure with redundancy, observability, and strict security.</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="animate-fade-in-up">
                  <CardHeader>
                    <Database className="h-6 w-6 text-sky-600" />
                    <CardTitle className="mt-2">BigQuery-backed</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">Columnar analytics for traceability, coverage, and audits at scale.</CardContent>
                </Card>
                <Card className="animate-fade-in-up delay-200">
                  <CardHeader>
                    <Server className="h-6 w-6 text-teal-600" />
                    <CardTitle className="mt-2">Autoscaling Services</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">Containerized workloads on Cloud Run with zero-to-peak elasticity.</CardContent>
                </Card>
                <Card className="animate-fade-in-up delay-400">
                  <CardHeader>
                    <Cloud className="h-6 w-6 text-indigo-600" />
                    <CardTitle className="mt-2">VPC + IAM</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">Private networking, least-privilege roles, and perimeter controls.</CardContent>
                </Card>
                <Card className="animate-fade-in-up delay-600">
                  <CardHeader>
                    <Lock className="h-6 w-6 text-rose-600" />
                    <CardTitle className="mt-2">Defense-in-Depth</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">Encryption in transit/at rest, signed URLs, and audit trails.</CardContent>
                </Card>
                <Card className="animate-fade-in-up delay-800">
                  <CardHeader>
                    <Layers3 className="h-6 w-6 text-amber-600" />
                    <CardTitle className="mt-2">Event-driven Pipelines</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">Reliable job orchestration for generation and syncing tasks.</CardContent>
                </Card>
                <Card className="animate-fade-in-up delay-1000">
                  <CardHeader>
                    <LineChart className="h-6 w-6 text-emerald-600" />
                    <CardTitle className="mt-2">Observability & SLOs</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">Metrics, logs, and alerts to ensure reliability under load.</CardContent>
                </Card>
              </div>
            </div>
            <div className="animate-fade-in flex items-center justify-center">
              <ArchitectureBeams />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <Badge variant="secondary" className="w-fit">Step 1</Badge>
                <CardTitle className="mt-2">Create or Upload</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Start a requirement from scratch or upload your docs. Qualen parses IDs and metadata.</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Badge variant="secondary" className="w-fit">Step 2</Badge>
                <CardTitle className="mt-2">Generate Tests</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">AI proposes complete suites. Review, tweak, and approve in a familiar Jira-like UI.</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Badge variant="secondary" className="w-fit">Step 3</Badge>
                <CardTitle className="mt-2">Trace & Export</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Maintain traceability and export to your ALM with synced links for audits.</CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-2xl md:text-3xl font-semibold">Loved by healthcare QA teams</h3>
            <p className="text-muted-foreground mt-2">Cut busywork, keep compliance.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6 text-sm">
                <div className="flex items-center gap-1 text-amber-500 mb-2">
                  <Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" />
                </div>
                "We went from weeks to days for validation packs. The traceability view is a lifesaver."
                <div className="mt-4 text-xs text-muted-foreground">QA Lead, Mid-size Provider</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-sm">
                <div className="flex items-center gap-1 text-amber-500 mb-2">
                  <Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" />
                </div>
                "The AI suggestions are remarkably aligned with our SOPs. Review feels effortless."
                <div className="mt-4 text-xs text-muted-foreground">Director of Compliance</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-sm">
                <div className="flex items-center gap-1 text-amber-500 mb-2">
                  <Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" /><Star className="h-4 w-4" />
                </div>
                "Finally a Jira-like tool that actually fits regulated healthcare workflows."
                <div className="mt-4 text-xs text-muted-foreground">Head of QA, HealthTech</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <h3 className="text-2xl md:text-3xl font-semibold">FAQs</h3>
            <p className="text-muted-foreground mt-2">Everything you need to know before getting started.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Which formats do you support?</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Upload DOCX, PDF, CSV, or paste plain text requirements. We also support manual entry.</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>How do you handle compliance?</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Qualen provides traceability, status badges, and exportable artifacts designed for HIPAA reviews.</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Can we push to Jira or ADO?</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Yes — push selected tests and keep ticket IDs synced for audits and reporting.</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Is there a free trial?</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">Start free. No credit card required. Upgrade when you're ready.</CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h3 className="text-3xl md:text-4xl font-semibold">Make compliance your advantage</h3>
          <p className="text-primary-foreground/80 mt-3 max-w-2xl mx-auto">Launch Qualen and transform how your team plans, generates, and ships validation.</p>
          <div className="flex justify-center gap-3 mt-8">
            <Button size="lg" variant="secondary" asChild>
              <a href="/dashboard" className="inline-flex items-center gap-2">Get started <ArrowRight className="h-4 w-4" /></a>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white text-black hover:bg-white/90 transition-colors"
              asChild
            >
              <a href="/requirements">Upload requirements</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-primary rounded grid place-items-center">
              <span className="text-primary-foreground font-semibold">Q</span>
            </div>
            <span className="font-medium">Qualen</span>
          </div>
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <a href="/dashboard" className="hover:text-foreground">Dashboard</a>
            <a href="/requirements" className="hover:text-foreground">Requirements</a>
            <a href="/docs" className="hover:text-foreground">Docs</a>
          </nav>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Qualen · MVP for UST D3 "Hack the Vibe" Hackathon — Demo purposes only. All rights reserved.</p>
        </div>
      </footer>

      {/* Floating landing chat */}
      <LandingChat />
    </div>
  );
}
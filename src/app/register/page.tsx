"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Github, Mail, ShieldCheck, Sparkles } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/dashboard");
    }
  }, [isPending, session, router]);

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        email: form.email,
        name: form.name,
        password: form.password,
      });
      if (error?.code) {
        const map: Record<string, string> = {
          USER_ALREADY_EXISTS: "Email already registered",
        };
        toast.error(map[error.code] || "Registration failed");
        return;
      }
      toast.success("Account created! Please sign in.");
      router.push("/login?registered=true");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    const { error } = await authClient.signIn.social({ provider: "google" });
    if (error?.code) toast.error("Google sign-in failed");
  };
  const handleGithub = async () => {
    const { error } = await authClient.signIn.social({ provider: "github" });
    if (error?.code) toast.error("GitHub sign-in failed");
  };

  return (
    <div className="min-h-[calc(100vh-3rem)] grid lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-center border-r bg-gradient-to-br from-accent to-background">
        <div className="max-w-md mx-auto px-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded bg-primary grid place-items-center text-primary-foreground text-lg font-semibold">
              Q
            </div>
            <div>
              <div className="text-2xl font-semibold">Qualen</div>
              <div className="text-sm text-muted-foreground">Enterprise QA for healthcare</div>
            </div>
          </div>
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-600 mt-0.5" />
              <div>
                <div className="font-medium">Security-first</div>
                <p className="text-sm text-muted-foreground">Defense-in-depth, SSO, and audit trails built-in.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <div className="font-medium">AI-native workflows</div>
                <p className="text-sm text-muted-foreground">Generate compliant test cases in minutes.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right auth card */}
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Create your account</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  placeholder="Alex Johnson"
                  value={form.name}
                  onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                  required
                  autoComplete="name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Work email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="alex@company.com"
                  value={form.email}
                  onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="off"
                  value={form.password}
                  onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirm password</Label>
                <Input
                  id="confirm"
                  type="password"
                  autoComplete="off"
                  value={form.confirm}
                  onChange={(e) => setForm((s) => ({ ...s, confirm: e.target.value }))}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating account..." : "Sign up"}
              </Button>
            </form>

            <div className="my-6"><Separator /></div>

            <div className="grid gap-2">
              <Button variant="outline" className="w-full" onClick={handleGoogle}>
                <Mail className="h-4 w-4 mr-2" /> Continue with Google
              </Button>
              <Button variant="outline" className="w-full" onClick={handleGithub}>
                <Github className="h-4 w-4 mr-2" /> Continue with GitHub
              </Button>
            </div>

            <p className="text-sm text-muted-foreground mt-4 text-center">
              Already have an account? <a href="/login" className="font-medium hover:underline">Sign in</a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
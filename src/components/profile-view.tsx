"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Mail, Shield, LogOut, User, Building2 } from "lucide-react";

export const ProfileView = () => {
  const { data: session, isPending, refetch } = useSession();
  const router = useRouter();

  const name = session?.user?.name || "";
  const email = session?.user?.email || "";
  const image = session?.user?.image || "";
  const initials = useMemo(() => (name ? name.split(" ").map((n) => n[0]).slice(0, 2).join("") : "QA"), [name]);

  const handleSignOut = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("bearer_token") : "";
    const { error } = await authClient.signOut({
      fetchOptions: {
        headers: { Authorization: `Bearer ${token}` },
      },
    });
    if (error?.code) {
      toast.error(error.code);
    } else {
      localStorage.removeItem("bearer_token");
      refetch();
      router.push("/");
    }
  };

  if (isPending) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="h-32 w-full rounded-lg bg-muted animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Your Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <Avatar className="h-16 w-16">
              <AvatarImage src={image} alt={name} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 grid sm:grid-cols-2 gap-4 w-full">
              <div>
                <div className="text-sm text-muted-foreground">Name</div>
                <div className="font-medium flex items-center gap-2"><User className="h-4 w-4 text-primary" /> {name || "—"}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Email</div>
                <div className="font-medium flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> {email || "—"}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Organization</div>
                <div className="font-medium flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" /> {email.split("@")[1] || "—"}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Security</div>
                <div className="font-medium flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> SSO-ready</div>
              </div>
            </div>
          </div>

          <div className="my-6"><Separator /></div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="text-sm text-muted-foreground">Manage your account details and sign out of this device.</div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => router.push("/settings")}>Settings</Button>
              <Button variant="destructive" onClick={handleSignOut}><LogOut className="h-4 w-4 mr-2" /> Logout</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileView;
import type { Metadata } from "next";
import "./globals.css";
import VisualEditsMessenger from "../visual-edits/VisualEditsMessenger";
import ErrorReporter from "@/components/ErrorReporter";
import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";
import { UserMenu } from "@/components/user-menu";
import { PageTransition } from "@/components/page-transition";

export const metadata: Metadata = {
  title: "Qualen — AI-Powered Test Case Generation",
  description: "Jira-like dashboard for healthcare test case generation, traceability, and ALM integration.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ErrorReporter />
        <Script
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/scripts//route-messenger.js"
          strategy="afterInteractive"
          data-target-origin="*"
          data-message-type="ROUTE_CHANGE"
          data-include-search-params="true"
          data-only-in-iframe="true"
          data-debug="true"
          data-custom-data='{"appName": "Qualen", "version": "0.1.0"}'
        />
        {/* Jira-style top navigation */}
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="mx-auto max-w-screen-2xl px-4 h-12 flex items-center gap-4">
            <a href="/" className="flex items-center gap-2 font-semibold">
              <div className="h-6 w-6 bg-primary rounded grid place-items-center">
                <span className="text-[10px] leading-none text-primary-foreground font-semibold">Q</span>
              </div>
              <span>Qualen</span>
            </a>
            <nav className="flex items-center gap-3 text-sm">
              <a href="/dashboard" className="hover:underline underline-offset-4">Dashboard</a>
              <a href="/requirements" className="hover:underline underline-offset-4">Requirements</a>
            </nav>
            <div className="ml-auto"><UserMenu /></div>
          </div>
        </header>
        <PageTransition>{children}</PageTransition>
        <Toaster richColors position="top-right" />
        <VisualEditsMessenger />
      </body>
    </html>
  );
}
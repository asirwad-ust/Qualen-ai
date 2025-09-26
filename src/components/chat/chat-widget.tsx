"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, Send, X, Loader2, Compass, BookOpenText, LayoutGrid } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export const ChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const quickHelps = useMemo(
    () => [
      {
        icon: <Compass className="h-3.5 w-3.5" />,
        label: "What can I do here?",
        prompt:
          "What can I do on this page? Briefly explain the main actions and where to click.",
      },
      {
        icon: <LayoutGrid className="h-3.5 w-3.5" />,
        label: "Show me the dashboard",
        prompt:
          "Guide me to the dashboard and what I can do there. Include a link to /dashboard.",
      },
      {
        icon: <BookOpenText className="h-3.5 w-3.5" />,
        label: "Create a requirement",
        prompt:
          "How do I create or upload a requirement? Provide short steps and a link to /requirements.",
      },
    ],
    []
  );

  useEffect(() => {
    if (open) {
      // small delay to ensure DOM paints
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to get reply");
      const reply = (data?.reply as string) || "";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (e: any) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            "I couldn't reach the answer service right now. Please check your API key configuration or try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-[60]">
      {/* Toggle Button */}
      {!open && (
        <Button
          size="lg"
          onClick={() => setOpen(true)}
          className="shadow-lg gap-2"
        >
          <MessageCircle className="h-4 w-4" /> Ask Qualen
          <Badge className="ml-1 bg-emerald-600 text-white">helper</Badge>
        </Button>
      )}

      {open && (
        <Card className="w-[360px] sm:w-[400px] shadow-2xl border bg-background/95 backdrop-blur">
          <CardHeader className="py-3 px-3 border-b flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Qualen Chat</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-600 text-white">enterprise data protection</Badge>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3">
            {/* Messages */}
            <div className="h-64 overflow-y-auto space-y-3 pr-1">
              {messages.length === 0 && (
                <div className="text-xs text-muted-foreground p-2">
                  Ask anything about Qualen. I can explain the app, help you navigate, and generate test-related guidance.
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={
                      "max-w-[80%] rounded-md px-3 py-2 text-sm " +
                      (m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground border")
                    }
                  >
                    {/* Render basic links safely */}
                    <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Quick help chips */}
            <div className="mt-3 flex flex-wrap gap-2">
              {quickHelps.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => send(q.prompt)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground hover:bg-accent"
                >
                  {q.icon}
                  {q.label}
                </button>
              ))}
            </div>

            {/* Composer */}
            <form
              className="mt-3 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about Qualen…"
                rows={2}
                className="flex-1 resize-none rounded-md border bg-background px-3 py-2 text-sm"
              />
              <Button type="submit" disabled={loading || !input.trim()} className="shrink-0">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>

            {/* Small nav hints */}
            <div className="mt-2 text-[11px] text-muted-foreground">
              Tip: Try "Generate tests for REQ-123" or "Where do I upload requirements?"
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ChatWidget;
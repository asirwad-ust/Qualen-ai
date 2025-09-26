"use client";
import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { generateAssistantResponse } from "@/lib/gemini";
import type { RequirementRecord as Requirement } from "@/lib/bigquery";
import { Maximize2, Minimize2, RotateCcw, ShieldCheck } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ShiningText } from "@/components/shining-text";

export function SidebarChat({ 
  onHighlight, 
  requirements = [], 
  currentRoute = "/" 
}: { 
  onHighlight: (ids: string[]) => void; 
  requirements?: Requirement[]; 
  currentRoute?: string; 
}) {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const resetChat = useCallback(() => {
    setMessages([]);
    onHighlight([]);
  }, [onHighlight]);

  const send = useCallback(async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput("");
    const newMessages: { role: "user" | "assistant"; content: string }[] = [...messages, { role: "user", content: userMessage }, { role: "assistant", content: "" }];
    setMessages(newMessages);
    setIsLoading(true);

    // Compute history up to current user (exclude loading)
    const currentHistory = newMessages.slice(0, -1);

    // Extract potential REQ-IDs for highlighting
    const reqMatches = userMessage.toUpperCase().match(/REQ-[0-9]{3,}/g) || [];
    if (reqMatches.length) {
      onHighlight(reqMatches.filter(id => requirements.some(r => r.id === id)));
    }

    try {
      // Generate AI response with full history up to user
      const assistantResponse = await generateAssistantResponse(currentHistory, { 
        requirements: requirements.map(r => ({ id: r.id, title: r.title })), 
        currentRoute 
      });

      // Typewriter effect: progressively reveal assistant response
      const text = assistantResponse || "";
      let idx = 0;
      const speed = 18; // ms per character
      const type = () => {
        idx = Math.min(idx + 1, text.length);
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated.length - 1;
          if (last >= 0 && updated[last].role === "assistant") {
            updated[last] = { role: "assistant", content: text.slice(0, idx) };
          }
          return updated;
        });
        if (idx < text.length) {
          setTimeout(type, speed);
        } else {
          setIsLoading(false);
        }
      };
      type();
    } catch (error) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "assistant", content: "Sorry, I encountered an issue. Try asking about requirements or test cases again." };
        return updated;
      });
      setIsLoading(false);
    }
  }, [messages, input, isLoading, onHighlight, requirements, currentRoute]);

  return (
    <>
      {/* Backdrop for fullscreen mode */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFullscreen(false)}
          />
        )}
      </AnimatePresence>

      <motion.div
        className={isFullscreen
          ? "fixed inset-0 z-50 flex flex-col h-[100dvh] w-full max-w-5xl mx-auto bg-card border rounded-lg shadow-xl"
          : "flex flex-col h-full w-80"}
        layout
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
      >
        <div className="px-4 py-3 border-b font-semibold flex items-center gap-2">
          <span>Qualen Copilot</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="ml-1 bg-emerald-600 text-white hover:bg-emerald-600 rounded-full p-1">
                  <ShieldCheck className="h-4 w-4" />
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="bottom">enterprise data protection</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={resetChat} title="Reset chat">
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        <div className={isFullscreen ? "flex-1 overflow-auto p-4 sm:p-6 space-y-3 text-sm" : "flex-1 overflow-auto p-3 space-y-2 text-sm"}>
          <AnimatePresence>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div 
                  className={`inline-block rounded px-2 py-1 max-w-[80%] ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
                  animate={m.role === "assistant" && isLoading && i === messages.length - 1 ? { scale: [1, 1.02, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {m.content || (isLoading && m.role === "assistant" ? (
                    <ShiningText text="Qualen is thinking.." />
                  ) : null)}
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="p-3 border-t flex items-center gap-2">
          <Input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Ask about requirements, navigation, or test cases…" 
            onKeyDown={(e)=> e.key==='Enter' && !isLoading && send()} 
            disabled={isLoading}
            className="transition-all duration-200 focus:ring-2"
          />
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={{ opacity: isLoading ? 0.5 : 1 }}
          >
            <Button onClick={send} disabled={isLoading || !input.trim()}>
              Send
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
"use client"

import * as React from "react"
import { motion, AnimatePresence } from "motion/react"
import { Send, X } from "lucide-react"
import { LandingAiButton } from "./landing-ai-button"
import { cn } from "@/lib/utils"
import { generateLandingChatResponse } from "@/lib/gemini"
import { ShiningText } from "@/components/shining-text"

type Msg = { id: string; role: "bot" | "user"; text: string }

export const LandingChat: React.FC = () => {
  const [open, setOpen] = React.useState(false)
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [messages, setMessages] = React.useState<Msg[]>([])
  const listRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, open])

  async function onSend(e?: React.FormEvent) {
    if (e) e.preventDefault()
    if (!input.trim() || loading) return
    const text = input.trim()
    setInput("")
    const userMsg: Msg = { id: `u-${Date.now()}`, role: "user", text }
    setMessages((m) => [...m, userMsg])
    setLoading(true)

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      }))
      const reply = await generateLandingChatResponse(history, { currentRoute: "/" })
      const botMsg: Msg = { id: `b-${Date.now()}`, role: "bot", text: reply }
      setMessages((m) => [...m, botMsg])
    } catch (err) {
      const botMsg: Msg = { id: `b-${Date.now()}`, role: "bot", text: "Hmm, that hiccuped. Try again?" }
      setMessages((m) => [...m, botMsg])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50">
      {/* Launcher */}
      <div className={cn("pointer-events-auto flex items-end justify-end")}> 
        <AnimatePresence>
          {!open && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="flex gap-2"
            >
              <div className="hidden sm:block mr-1 rounded-full border border-white/20 bg-background/40 backdrop-blur-md px-4 py-2.5 text-xs sm:text-sm shadow-lg">
                Ask AI
              </div>
              <LandingAiButton
                aria-label="Open Qualen Chat"
                className="rounded-full h-12 w-12 shadow-lg border border-white/20 bg-background/40 backdrop-blur-md hover:bg-background/60"
                variant="secondary"
                size="icon"
                onClick={() => setOpen(true)}
              >
                <Orb />
              </LandingAiButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="pointer-events-auto w-[340px] sm:w-[380px] rounded-xl border border-white/15 bg-background/40 backdrop-blur-xl shadow-2xl overflow-hidden"
          >
            <header className="flex items-center justify-between gap-2 border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <Orb />
                <div className="leading-tight">
                  <p className="text-sm font-medium">Qualen Chat</p>
                  <p className="text-xs text-muted-foreground">Sign in to unlock Qualen Copilot's full potential.</p>
                </div>
              </div>
              <button
                aria-label="Close"
                className="rounded-md p-1 hover:bg-accent"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div ref={listRef} className="max-h-[320px] overflow-y-auto p-4 space-y-2">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex",
                    m.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm max-w-[80%]",
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-accent text-accent-foreground"
                    )}
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-lg border border-white/15 bg-background/40 backdrop-blur px-3 py-2 text-sm">
                    <ShiningText text="Qualen is thinking" />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t px-3 py-2.5">
              <div className="flex items-center gap-2">
                <a
                  href="/register"
                  className="text-xs rounded-md border px-2.5 py-1.5 hover:bg-accent"
                >
                  Register free
                </a>
                <a
                  href="/requirements"
                  className="text-xs rounded-md border px-2.5 py-1.5 hover:bg-accent"
                >
                  Try a sample
                </a>
              </div>
            </div>

            <form onSubmit={onSend} className="flex items-center gap-2 px-3 pb-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Qualen..."
                className="flex-1 rounded-md border bg-background/60 backdrop-blur px-3 py-2 text-sm outline-none focus-visible:ring-2"
                disabled={loading}
              />
              <LandingAiButton type="submit" size="icon" className="rounded-md h-9 w-9">
                <Send className="h-4 w-4" />
              </LandingAiButton>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Orb() {
  return (
    <div className="relative h-6 w-6">
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-500 via-sky-500 to-emerald-500 animate-spin [animation-duration:4s]" />
      <div className="absolute inset-[2px] rounded-full bg-background" />
      <div className="absolute inset-[6px] rounded-full bg-gradient-to-br from-emerald-400/70 via-sky-400/70 to-purple-400/70" />
    </div>
  )
}

export default LandingChat
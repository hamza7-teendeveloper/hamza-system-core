import { useState, useRef, useEffect } from "react";
import { ArrowUp, Paperclip, Sparkles, Mic, Globe, Code2, Image as ImageIcon, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChatHistoryStore } from "@/hooks/useChatHistoryStore";

const SUGGESTIONS = [
  { icon: Code2, label: "Refactor this React component", color: "text-violet-300" },
  { icon: ImageIcon, label: "Generate a hero image for my SaaS", color: "text-pink-300" },
  { icon: Brain, label: "Explain transformers in plain English", color: "text-cyan-300" },
  { icon: Globe, label: "Summarize the latest AI research", color: "text-emerald-300" },
];

const MODELS = ["GPT-5.4", "Gemini 3 Pro", "Claude Opus", "Hamza-X"];

export function ChatInterface() {
  const activeChatId = useChatHistoryStore((s) => s.activeChatId);
  const chats = useChatHistoryStore((s) => s.chats);
  const hydrated = useChatHistoryStore((s) => s.hydrated);
  const hydrationError = useChatHistoryStore((s) => s.hydrationError);
  const scrollPositions = useChatHistoryStore((s) => s.scrollPositions);
  const createChat = useChatHistoryStore((s) => s.createChat);
  const appendMessage = useChatHistoryStore((s) => s.appendMessage);
  const setActiveModel = useChatHistoryStore((s) => s.setActiveModel);
  const setScrollPosition = useChatHistoryStore((s) => s.setScrollPosition);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const messages = activeChat?.messages ?? [];
  const model = activeChat?.model ?? MODELS[0];

  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastChatIdRef = useRef<string | null>(null);
  const justSwitchedRef = useRef(false);

  // Restore scroll position on chat switch (no flicker), then auto-scroll on new content.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (lastChatIdRef.current !== activeChatId) {
      lastChatIdRef.current = activeChatId;
      justSwitchedRef.current = true;
      const saved = activeChatId ? scrollPositions[activeChatId] : undefined;
      el.scrollTop = saved ?? el.scrollHeight;
      return;
    }
    el.scrollTo({ top: el.scrollHeight, behavior: justSwitchedRef.current ? "auto" : "smooth" });
    justSwitchedRef.current = false;
  }, [activeChatId, messages.length, thinking, scrollPositions]);

  // Persist scroll position as the user scrolls within an active chat.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !activeChatId) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrollPosition(activeChatId, el.scrollTop));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [activeChatId, setScrollPosition]);

  const setModel = (m: string) => {
    if (activeChat) setActiveModel(activeChat.id, m);
  };

  const send = (text: string) => {
    const value = text.trim();
    if (!value) return;

    let chatId = activeChatId;
    const activeModel = model;
    if (!chatId) {
      chatId = createChat({ model: activeModel });
    }

    appendMessage(chatId, { role: "user", content: value });
    setInput("");
    setThinking(true);
    setTimeout(() => {
      appendMessage(chatId!, {
        role: "assistant",
        model: activeModel,
        content:
          "This is a preview of HAMZA.SYS v5 — a unified AI workspace. Connect a backend later to stream real responses from your favorite models. For now, your message has been received and routed through the **" +
          activeModel +
          "** assistant.",
      });
      setThinking(false);
    }, 900);
  };

  const empty = messages.length === 0;

  if (!hydrated && hydrationError) {
    return (
      <div className="flex h-full items-center justify-center px-4">
        <div className="glass max-w-sm rounded-2xl p-6 text-center">
          <p className="text-sm text-muted-foreground">Could not restore chat history.</p>
          <p className="mt-1 text-[11px] font-mono text-rose-300">{hydrationError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Messages / Empty state */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="mx-auto w-full max-w-3xl px-4 py-8">
          {empty ? (
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
              <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--gradient-primary)] glow animate-pulse-glow">
                <Sparkles className="h-8 w-8 text-primary-foreground" />
              </div>
              <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
                <span className="text-gradient">How can I help</span>
                <span className="text-foreground">, Hamza?</span>
              </h1>
              <p className="mt-3 max-w-md text-sm text-muted-foreground">
                One workspace. Every AI assistant. Switch models on the fly, build with code,
                images, voice, and documents.
              </p>

              <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => send(s.label)}
                    className="glass group flex items-center gap-3 rounded-xl p-4 text-left transition-[transform,background] hover:-translate-y-0.5 hover:bg-white/[0.06]"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/60">
                      <s.icon className={`h-4 w-4 ${s.color}`} />
                    </div>
                    <span className="text-sm text-foreground/90 group-hover:text-foreground">
                      {s.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div key={activeChatId ?? "empty"} className="space-y-6 animate-in fade-in duration-200">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex gap-4 ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--gradient-primary)]">
                      <Sparkles className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "bg-[var(--gradient-primary)] text-primary-foreground"
                        : "glass text-foreground/95"
                    }`}
                  >
                    {m.model && (
                      <div className="mb-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                        {m.model}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                </div>
              ))}
              {thinking && (
                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--gradient-primary)]">
                    <Sparkles className="h-4 w-4 text-primary-foreground animate-pulse" />
                  </div>
                  <div className="glass flex items-center gap-1.5 rounded-2xl px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-border/60 bg-background/40 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-3xl p-4">
          <div className="glass-strong rounded-2xl p-2 shadow-[var(--shadow-elevated)]">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Ask anything, or paste code, an image, or a doc…"
              rows={1}
              className="block w-full resize-none bg-transparent px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              style={{ minHeight: 44, maxHeight: 200 }}
            />
            <div className="flex items-center justify-between gap-2 px-1 pt-1">
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground">
                  <Mic className="h-4 w-4" />
                </Button>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="h-8 rounded-lg border border-border bg-secondary/40 px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {MODELS.map((m) => (
                    <option key={m} value={m} className="bg-popover">
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                onClick={() => send(input)}
                disabled={!input.trim()}
                size="icon"
                className="h-9 w-9 rounded-xl bg-[var(--gradient-primary)] text-primary-foreground hover:opacity-90 disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
              </Button>
            </div>
          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">
            HAMZA.SYS may produce inaccurate information. Verify important results.
          </p>
        </div>
      </div>
    </div>
  );
}

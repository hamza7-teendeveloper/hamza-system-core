import { useState, useRef, useEffect } from "react";
import {
  ArrowUp,
  Paperclip,
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Globe,
  Code2,
  Image as ImageIcon,
  Brain,
  Lock,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useChatHistoryStore } from "@/hooks/useChatHistoryStore";
import { useUsageStore, remainingMessages } from "@/hooks/useUsageStore";
import { useAuth } from "@/hooks/useAuth";
import { useSpeechRecognition, useSpeechSynthesis } from "@/hooks/useVoice";
import { VoiceWave } from "./VoiceWave";
import { AI_PROVIDERS, isLocked, resolveProvider } from "@/lib/aiProviders";
import { AIAvatar } from "./AIAvatar";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SUGGESTIONS = [
  { icon: Code2, label: "Refactor this React component", color: "text-violet-300" },
  { icon: ImageIcon, label: "Generate a hero image for my SaaS", color: "text-pink-300" },
  { icon: Brain, label: "Explain transformers in plain English", color: "text-cyan-300" },
  { icon: Globe, label: "Summarize the latest AI research", color: "text-emerald-300" },
];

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

  const used = useUsageStore((s) => s.used);
  const limit = useUsageStore((s) => s.limit);
  const consume = useUsageStore((s) => s.consume);
  const userId = useAuth((s) => s.user?.id ?? null);
  const remaining = remainingMessages(used, limit);
  const outOfQuota = remaining <= 0;

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const messages = activeChat?.messages ?? [];
  const provider = resolveProvider(activeChat?.model);
  const locked = isLocked(provider);

  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [streaming, setStreaming] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastChatIdRef = useRef<string | null>(null);
  const justSwitchedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const inputBeforeDictationRef = useRef("");

  const tts = useSpeechSynthesis();
  const stt = useSpeechRecognition({
    onFinal: (text) => {
      // When the user stops dictation, drop the result into the composer.
      const base = inputBeforeDictationRef.current;
      const next = (base ? base.trimEnd() + " " : "") + text;
      setInput(next.trim());
    },
  });

  const toggleMic = () => {
    if (stt.listening) {
      stt.stop();
      return;
    }
    if (!stt.supported) {
      toast.error("Voice input isn't supported in this browser. Try Chrome or Edge.");
      return;
    }
    inputBeforeDictationRef.current = input;
    stt.start();
  };

  const toggleVoiceMode = () => {
    if (!tts.supported) {
      toast.error("Voice output isn't supported in this browser.");
      return;
    }
    setVoiceMode((v) => {
      const next = !v;
      if (!next) tts.cancel();
      else toast.success("Voice mode on — replies will be read aloud.");
      return next;
    });
  };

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
  }, [activeChatId, messages.length, thinking, streaming, scrollPositions]);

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

  const setModel = (modelTag: string) => {
    if (activeChat) setActiveModel(activeChat.id, modelTag);
  };

  const streamClaude = async (
    chatId: string,
    history: { role: "user" | "assistant"; content: string }[],
    modelTag: string,
  ) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (!token) throw new Error("Not signed in");

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const res = await fetch("/api/claude", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ messages: history, chatId }),
      signal: ctrl.signal,
    });

    if (!res.ok || !res.body) {
      const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
      throw new Error(err.error ?? `HTTP ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let acc = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      acc += decoder.decode(value, { stream: true });
      setStreaming(acc);
    }
    const finalText = acc || "(empty response)";
    appendMessage(chatId, { role: "assistant", model: modelTag, content: finalText });
    setStreaming("");
    return finalText;
  };

  const send = async (text: string) => {
    const value = text.trim();
    if (!value || locked || outOfQuota || thinking) return;

    let chatId = activeChatId;
    const activeModel = provider.modelTag;
    if (!chatId) chatId = createChat({ model: activeModel });

    const history = [
      ...(chats.find((c) => c.id === chatId)?.messages ?? []),
      { role: "user" as const, content: value },
    ].map((m) => ({ role: m.role, content: m.content }));

    appendMessage(chatId, { role: "user", content: value });
    setInput("");
    setThinking(true);

    const isClaude = provider.vendor.toLowerCase() === "anthropic";

    try {
      let spoken = "";
      if (isClaude) {
        spoken = await streamClaude(chatId, history, activeModel);
        consume(userId, chatId, activeModel, provider.category);
      } else {
        await new Promise((r) => setTimeout(r, 700));
        spoken =
          `Routed through ${provider.name} · ${provider.modelTag} (${provider.vendor}). ` +
          `Only Claude is wired to a live API right now — other providers will return real responses as they're connected.`;
        appendMessage(chatId, { role: "assistant", model: activeModel, content: spoken });
        consume(userId, chatId, activeModel, provider.category);
      }
      if (voiceMode && spoken) tts.speak(spoken);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Request failed";
      if (msg.toLowerCase().includes("quota") || msg.toLowerCase().includes("limit")) {
        toast.error("Daily limit reached — upgrade to continue.");
      } else if (!msg.includes("aborted")) {
        toast.error(msg);
        appendMessage(chatId, { role: "assistant", model: activeModel, content: `⚠️ ${msg}` });
      }
      setStreaming("");
    } finally {
      setThinking(false);
    }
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
      {/* Active model banner */}
      <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-background/40 px-3 py-2 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <AIAvatar provider={provider} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-xs font-semibold">{provider.name}</span>
              <span className="rounded-md border border-border/70 bg-secondary/40 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wide text-muted-foreground">
                {provider.modelTag}
              </span>
              {locked && (
                <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wide text-amber-300">
                  <Lock className="h-2.5 w-2.5" /> {provider.tier}
                </span>
              )}
            </div>
            <p className="truncate text-[10px] text-muted-foreground">{provider.description}</p>
          </div>
        </div>
        {locked && (
          <Link
            to="/pricing"
            className="hidden shrink-0 items-center gap-1 rounded-lg bg-[var(--gradient-primary)] px-2.5 py-1 text-[10px] font-medium text-primary-foreground hover:opacity-90 sm:inline-flex"
          >
            <Sparkles className="h-3 w-3" /> Upgrade
          </Link>
        )}
      </div>

      {/* Messages / Empty state */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="mx-auto w-full max-w-3xl px-4 py-8">
          {empty ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
              <AIAvatar provider={provider} size="lg" pulse className="mb-5" />
              <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
                <span className="text-gradient">How can I help</span>
                <span className="text-foreground">, Hamza?</span>
              </h1>
              <p className="mt-3 max-w-md text-sm text-muted-foreground">
                One workspace. Every AI assistant. Switch models on the fly.
              </p>

              <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => send(s.label)}
                    disabled={locked || outOfQuota}
                    className="glass group flex items-center gap-3 rounded-xl p-4 text-left transition-[transform,background] hover:-translate-y-0.5 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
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
            <div
              key={activeChatId ?? "empty"}
              className="space-y-6 animate-in fade-in duration-200"
            >
              {messages.map((m, i) => {
                const msgProvider = m.role === "assistant" ? resolveProvider(m.model) : provider;
                return (
                  <div
                    key={i}
                    className={cn(
                      "flex gap-3 animate-in fade-in slide-in-from-bottom-1 duration-300",
                      m.role === "user" ? "justify-end" : "justify-start",
                    )}
                  >
                    {m.role === "assistant" && <AIAvatar provider={msgProvider} size="sm" />}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        m.role === "user"
                          ? "bg-[var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)]"
                          : "glass text-foreground/95",
                      )}
                    >
                      {m.role === "assistant" && (
                        <div className="mb-1 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                          <span className="text-foreground/80">{msgProvider.name}</span>
                          <span>·</span>
                          <span>{msgProvider.modelTag}</span>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    </div>
                  </div>
                );
              })}
              {streaming && (
                <div className="flex gap-3 animate-in fade-in duration-200">
                  <AIAvatar provider={provider} size="sm" />
                  <div className="glass max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed text-foreground/95">
                    <div className="mb-1 flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                      <span className="text-foreground/80">{provider.name}</span>
                      <span>·</span>
                      <span>{provider.modelTag}</span>
                    </div>
                    <p className="whitespace-pre-wrap">
                      {streaming}
                      <span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-primary/80" />
                    </p>
                  </div>
                </div>
              )}
              {thinking && !streaming && (
                <div className="flex gap-3 animate-in fade-in duration-200">
                  <AIAvatar provider={provider} size="sm" pulse />
                  <div className="glass flex items-center gap-1.5 rounded-2xl px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                    <span className="ml-1.5 text-[10px] font-mono text-muted-foreground">
                      {provider.name} is thinking…
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-border/60 bg-background/40 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-3xl p-3 sm:p-4">
          {locked && (
            <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
              <span className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" /> {provider.name} is a {provider.tier} model.
              </span>
              <Link
                to="/pricing"
                className="rounded-md bg-amber-300/90 px-2 py-1 text-[10px] font-semibold text-background hover:bg-amber-200"
              >
                Upgrade
              </Link>
            </div>
          )}
          {outOfQuota && !locked && (
            <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              <span>You've used all {limit} daily messages.</span>
              <Link
                to="/pricing"
                className="rounded-md bg-rose-300/90 px-2 py-1 text-[10px] font-semibold text-background hover:bg-rose-200"
              >
                Upgrade
              </Link>
            </div>
          )}

          <div
            className={cn(
              "glass-strong rounded-2xl p-2 shadow-[var(--shadow-elevated)] transition-all",
              stt.listening &&
                "ring-2 ring-rose-400/60 shadow-[0_0_40px_-8px_rgb(244_63_94_/_0.5)]",
            )}
          >
            <textarea
              value={
                stt.listening && stt.interim ? `${input}${input ? " " : ""}${stt.interim}` : input
              }
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder={
                stt.listening
                  ? "Listening… speak now"
                  : locked
                    ? `${provider.name} requires an upgrade…`
                    : outOfQuota
                      ? "Daily limit reached — upgrade to continue."
                      : `Message ${provider.name}…`
              }
              disabled={locked || outOfQuota || stt.listening}
              rows={1}
              className="block w-full resize-none bg-transparent px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-60"
              style={{ minHeight: 44, maxHeight: 200 }}
            />
            <div className="flex items-center justify-between gap-2 px-1 pt-1">
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleMic}
                  aria-label={stt.listening ? "Stop dictation" : "Start dictation"}
                  className={cn(
                    "h-8 w-8 rounded-lg transition-colors",
                    stt.listening
                      ? "bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {stt.listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleVoiceMode}
                  aria-label={voiceMode ? "Disable voice mode" : "Enable voice mode"}
                  title={voiceMode ? "Voice mode on — replies are read aloud" : "Voice mode off"}
                  className={cn(
                    "h-8 w-8 rounded-lg transition-colors",
                    voiceMode
                      ? "bg-primary/15 text-primary hover:bg-primary/25"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {voiceMode ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </Button>
                <select
                  value={provider.modelTag}
                  onChange={(e) => setModel(e.target.value)}
                  className="h-8 rounded-lg border border-border bg-secondary/40 px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {AI_PROVIDERS.map((p) => (
                    <option key={p.id} value={p.modelTag} className="bg-popover">
                      {p.name} · {p.modelTag}
                      {isLocked(p) ? " 🔒" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                {stt.listening && (
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-rose-300 animate-in fade-in">
                    <VoiceWave active className="text-rose-300" />
                    REC
                  </span>
                )}
                {tts.speaking && !stt.listening && (
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-primary">
                    <VoiceWave active className="text-primary" />
                    speaking
                  </span>
                )}
                <span className="hidden text-[10px] font-mono text-muted-foreground sm:inline">
                  {remaining}/{limit} left today
                </span>
                {tts.speaking ? (
                  <Button
                    onClick={tts.cancel}
                    size="icon"
                    variant="outline"
                    className="h-9 w-9 rounded-xl"
                    aria-label="Stop speaking"
                  >
                    <VolumeX className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={() => send(input)}
                    disabled={!input.trim() || locked || outOfQuota}
                    size="icon"
                    className="h-9 w-9 rounded-xl bg-[var(--gradient-primary)] text-primary-foreground hover:opacity-90 disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                  </Button>
                )}
              </div>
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

import { createFileRoute, Link } from "@tanstack/react-router";
import { Code2, Image as ImageIcon, FileText, Mic, Brain, Globe, Sparkles, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/assistants")({
  component: AssistantsPage,
  head: () => ({
    meta: [
      { title: "Assistants — HAMZA.SYS v5" },
      { name: "description", content: "Specialized AI assistants for code, vision, documents, voice and more." },
    ],
  }),
});

const ASSISTANTS = [
  { slug: "code", name: "Code Architect", desc: "Senior-engineer pair programmer. Refactors, reviews, ships.", icon: Code2, accent: "from-violet-500 to-fuchsia-500" },
  { slug: "vision", name: "Vision Studio", desc: "Generate, edit and analyze images with state-of-the-art models.", icon: ImageIcon, accent: "from-pink-500 to-rose-500" },
  { slug: "docs", name: "Doc Analyst", desc: "Summarize, extract and chat with PDFs, contracts and reports.", icon: FileText, accent: "from-cyan-500 to-blue-500" },
  { slug: "voice", name: "Voice Agent", desc: "Real-time speech-to-speech conversations with low-latency voice.", icon: Mic, accent: "from-emerald-500 to-teal-500" },
  { slug: "research", name: "Deep Research", desc: "Multi-step research with citations across the live web.", icon: Globe, accent: "from-amber-500 to-orange-500" },
  { slug: "reasoner", name: "Reasoner-X", desc: "Extended thinking for math, logic and complex planning.", icon: Brain, accent: "from-indigo-500 to-purple-500" },
];

function AssistantsPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-10 flex items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            <Sparkles className="h-3 w-3 text-primary" /> Assistant library
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            <span className="text-gradient">Specialized</span> AI assistants
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Hand-tuned agents for the work you actually do. Switch context instantly — they all share your workspace memory.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ASSISTANTS.map((a) => (
          <Link
            key={a.slug}
            to="/"
            className="glass group relative overflow-hidden rounded-2xl p-5 transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]"
          >
            <div className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${a.accent} opacity-20 blur-2xl transition-opacity group-hover:opacity-40`} />
            <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${a.accent}`}>
              <a.icon className="h-5 w-5 text-white" />
            </div>
            <h3 className="font-display text-lg font-semibold">{a.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{a.desc}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
              Open assistant <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

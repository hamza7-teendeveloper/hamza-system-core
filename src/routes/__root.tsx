import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ChatHistorySidebar } from "@/components/ChatHistorySidebar";
import { Toaster } from "@/components/ui/sonner";
import { AuthGate } from "@/components/AuthGate";
import { UserMenu } from "@/components/UserMenu";
import { Sparkles } from "lucide-react";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass max-w-md rounded-2xl p-8 text-center">
        <h1 className="text-7xl font-bold text-gradient font-display">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[var(--gradient-primary)] px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Back to workspace
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass max-w-md rounded-2xl p-8 text-center">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[var(--gradient-primary)] px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "https://preview--hamzas-magic-system. — Unified AI Workspace" },
      {
        name: "description",
        content:
          "Every AI assistant in one premium workspace. Chat, code, vision, voice, and docs — powered by the world's best models.",
      },
      {
        property: "og:title",
        content: "https://preview--hamzas-magic-system. — Unified AI Workspace",
      },
      {
        property: "og:description",
        content:
          "Every AI assistant in one premium workspace. Chat, code, vision, voice, and docs — powered by the world's best models.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "https://preview--hamzas-magic-system. — Unified AI Workspace",
      },
      {
        name: "twitter:description",
        content:
          "Every AI assistant in one premium workspace. Chat, code, vision, voice, and docs — powered by the world's best models.",
      },
      {
        property: "og:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/bNGFRdkuZ6USxF9sGgczYU2h5ez1/social-images/social-1778926639361-ceaffb70-730f-407e-9b77-7f12a3787124.webp",
      },
      {
        name: "twitter:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/bNGFRdkuZ6USxF9sGgczYU2h5ez1/social-images/social-1778926639361-ceaffb70-730f-407e-9b77-7f12a3787124.webp",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate>
        <SidebarProvider>
          <div className="flex min-h-screen w-full">
            <AppSidebar />
            <ChatHistorySidebar />
            <div className="flex min-h-screen flex-1 flex-col">
              <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b border-border/60 bg-background/40 px-3 backdrop-blur-xl">
                <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
                <div className="h-4 w-px bg-border" />
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-primary" />
                  <span className="font-mono">HAMZA.SYS</span>
                  <span>/</span>
                  <span className="text-foreground">workspace</span>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <span className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-2.5 py-1 text-[10px] font-mono text-muted-foreground sm:inline-flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    All systems operational
                  </span>
                  <UserMenu />
                </div>
              </header>
              <main className="flex-1">
                <Outlet />
              </main>
            </div>
          </div>
        </SidebarProvider>
      </AuthGate>
      <Toaster />
    </QueryClientProvider>
  );
}

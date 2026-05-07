import { useState, useMemo, useRef } from "react";
import { Search, Plus, MessageSquare, PanelLeftClose, PanelLeftOpen, Download, Upload, MoreHorizontal } from "lucide-react";
import { useChatHistoryStore } from "@/hooks/useChatHistoryStore";
import { ChatHistoryItem } from "./ChatHistoryItem";
import { groupChats, filterChats } from "@/lib/chatUtils";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export function ChatHistorySidebar() {
  const chats = useChatHistoryStore((s) => s.chats);
  const searchQuery = useChatHistoryStore((s) => s.searchQuery);
  const setSearchQuery = useChatHistoryStore((s) => s.setSearchQuery);
  const createChat = useChatHistoryStore((s) => s.createChat);
  const exportChats = useChatHistoryStore((s) => s.exportChats);
  const importChatsFromText = useChatHistoryStore((s) => s.importChatsFromText);

  const [collapsed, setCollapsed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingModeRef = useRef<"merge" | "replace">("merge");

  const triggerImport = (mode: "merge" | "replace") => {
    pendingModeRef.current = mode;
    fileRef.current?.click();
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const res = importChatsFromText(text, pendingModeRef.current);
      toast.success(
        res.mode === "replace"
          ? `Replaced history with ${res.imported} chat${res.imported === 1 ? "" : "s"}`
          : `Imported ${res.imported} new, skipped ${res.skipped}`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to import backup");
    }
  };

  const handleExport = () => {
    if (chats.length === 0) {
      toast.error("No chats to export yet");
      return;
    }
    exportChats();
    toast.success(`Exported ${chats.length} chat${chats.length === 1 ? "" : "s"}`);
  };

  const groups = useMemo(
    () => groupChats(filterChats(chats, searchQuery)),
    [chats, searchQuery],
  );

  if (collapsed) {
    return (
      <div className="hidden h-screen w-10 shrink-0 flex-col items-center gap-2 border-r border-border/60 bg-background/40 py-3 backdrop-blur-xl md:flex">
        <button
          onClick={() => setCollapsed(false)}
          title="Show chat history"
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
        >
          <PanelLeftOpen className="h-4 w-4" />
        </button>
        <button
          onClick={() => createChat()}
          title="New chat"
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
        </button>
        <div className="mt-2 flex flex-col items-center gap-1 text-muted-foreground">
          <MessageSquare className="h-3.5 w-3.5" />
          <span className="text-[10px] font-mono">{chats.length}</span>
        </div>
      </div>
    );
  }

  return (
    <aside
      className={cn(
        "hidden h-screen w-72 shrink-0 flex-col border-r border-border/60 bg-background/40 backdrop-blur-xl md:flex",
      )}
    >
      {/* Sticky header */}
      <div className="sticky top-0 z-10 border-b border-border/60 bg-background/60 px-3 py-3 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-semibold tracking-tight">
            Chats
          </h3>
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => createChat()}
              title="New chat"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
            >
              <Plus className="h-4 w-4" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  title="Backup & restore"
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                  Backup
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={handleExport}>
                  <Download className="mr-2 h-3.5 w-3.5" />
                  Export chats (.json)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                  Restore
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => triggerImport("merge")}>
                  <Upload className="mr-2 h-3.5 w-3.5" />
                  Import & merge
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => triggerImport("replace")}
                  className="text-rose-300 focus:text-rose-200"
                >
                  <Upload className="mr-2 h-3.5 w-3.5" />
                  Import & replace all
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <button
              onClick={() => setCollapsed(true)}
              title="Hide chat history"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleFile}
            />
          </div>
        </div>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats…"
            className="h-8 w-full rounded-lg border border-border bg-secondary/40 pl-8 pr-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-2 py-2">
        {groups.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <div className="glass mb-3 rounded-xl p-3">
              <MessageSquare className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground">
              {searchQuery ? "No chats match your search." : "No chats yet."}
            </p>
            {!searchQuery && (
              <button
                onClick={() => createChat()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--gradient-primary)] px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
              >
                <Plus className="h-3 w-3" /> New chat
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map((g) => (
              <div key={g.label}>
                <div className="mb-1 px-2 text-[10px] font-mono uppercase tracking-wider text-muted-foreground/70">
                  {g.label}
                </div>
                <div className="space-y-0.5">
                  {g.chats.map((c) => (
                    <ChatHistoryItem key={c.id} chat={c} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

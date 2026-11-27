import { useState, useRef, useEffect } from "react";
import { Pin, PinOff, Pencil, Trash2, Check, X } from "lucide-react";
import type { Chat } from "@/hooks/useChatHistoryStore";
import { useChatHistoryStore } from "@/hooks/useChatHistoryStore";
import { relativeTime } from "@/lib/chatUtils";
import { cn } from "@/lib/utils";

export function ChatHistoryItem({ chat }: { chat: Chat }) {
  const activeChatId = useChatHistoryStore((s) => s.activeChatId);
  const setActiveChat = useChatHistoryStore((s) => s.setActiveChat);
  const renameChat = useChatHistoryStore((s) => s.renameChat);
  const pinChat = useChatHistoryStore((s) => s.pinChat);
  const deleteChat = useChatHistoryStore((s) => s.deleteChat);

  const isActive = activeChatId === chat.id;
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(chat.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renaming) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [renaming]);

  const lastMsg = chat.messages[chat.messages.length - 1];
  const preview = lastMsg ? lastMsg.content : "No messages yet";

  const commitRename = () => {
    renameChat(chat.id, draft);
    setRenaming(false);
  };

  return (
    <div
      onClick={() => !renaming && setActiveChat(chat.id)}
      className={cn(
        "group/item relative cursor-pointer rounded-xl px-3 py-2.5 transition-all duration-200",
        "hover:bg-white/[0.04]",
        isActive &&
          "bg-white/[0.06] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_30%,transparent)]",
      )}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r-full bg-[var(--gradient-primary)]" />
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {renaming ? (
            <div className="flex items-center gap-1">
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitRename();
                  if (e.key === "Escape") {
                    setDraft(chat.title);
                    setRenaming(false);
                  }
                }}
                className="w-full rounded-md border border-border bg-secondary/60 px-1.5 py-0.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  commitRename();
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDraft(chat.title);
                  setRenaming(false);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              {chat.pinned && <Pin className="h-3 w-3 shrink-0 text-primary" />}
              <h4 className="truncate text-xs font-medium text-foreground/95">{chat.title}</h4>
            </div>
          )}
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{preview}</p>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="rounded-md border border-border/70 bg-secondary/40 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wide text-muted-foreground">
              {chat.model}
            </span>
            {chat.assistant && (
              <span className="truncate rounded-md bg-primary/10 px-1.5 py-0.5 text-[9px] font-medium text-primary">
                {chat.assistant}
              </span>
            )}
            <span className="ml-auto text-[10px] text-muted-foreground/80">
              {relativeTime(chat.updatedAt)}
            </span>
          </div>
        </div>
      </div>

      {!renaming && (
        <div className="absolute right-2 top-2 flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover/item:opacity-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setRenaming(true);
            }}
            title="Rename"
            className="rounded-md p-1 text-muted-foreground hover:bg-white/10 hover:text-foreground"
          >
            <Pencil className="h-3 w-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              pinChat(chat.id);
            }}
            title={chat.pinned ? "Unpin" : "Pin"}
            className="rounded-md p-1 text-muted-foreground hover:bg-white/10 hover:text-foreground"
          >
            {chat.pinned ? <PinOff className="h-3 w-3" /> : <Pin className="h-3 w-3" />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteChat(chat.id);
            }}
            title="Delete"
            className="rounded-md p-1 text-muted-foreground hover:bg-rose-500/20 hover:text-rose-300"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

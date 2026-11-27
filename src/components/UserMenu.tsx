import { LogOut, User as UserIcon } from "lucide-react";
import { useAuth, signOut } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserMenu() {
  const user = useAuth((s) => s.user);
  if (!user) return null;
  const name =
    (user.user_metadata?.display_name as string | undefined) ??
    user.email?.split("@")[0] ??
    "Account";
  const initials = name.slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-7 items-center gap-2 rounded-full border border-border/70 bg-secondary/40 pl-1 pr-3 text-xs hover:border-primary/40">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--gradient-primary)] text-[9px] font-semibold text-primary-foreground">
          {initials}
        </span>
        <span className="max-w-[120px] truncate text-foreground/90">{name}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-xs">
          <div className="font-medium">{name}</div>
          <div className="truncate text-[10px] font-normal text-muted-foreground">{user.email}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="text-xs">
          <UserIcon className="mr-2 h-3.5 w-3.5" /> Profile (soon)
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => void signOut()}
          className="text-xs text-rose-300 focus:text-rose-200"
        >
          <LogOut className="mr-2 h-3.5 w-3.5" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

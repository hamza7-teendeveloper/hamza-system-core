import { Link, useRouterState } from "@tanstack/react-router";
import {
  MessageSquare,
  Sparkles,
  Code2,
  Image as ImageIcon,
  FileText,
  Mic,
  CreditCard,
  Activity,
  Settings,
  Zap,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const main = [
  { title: "Chat", url: "/", icon: MessageSquare },
  { title: "Assistants", url: "/assistants", icon: Sparkles },
];

const assistants = [
  { title: "Code Architect", url: "/assistants/code", icon: Code2 },
  { title: "Vision Studio", url: "/assistants/vision", icon: ImageIcon },
  { title: "Doc Analyst", url: "/assistants/docs", icon: FileText },
  { title: "Voice Agent", url: "/assistants/voice", icon: Mic },
];

const account = [
  { title: "Usage", url: "/usage", icon: Activity },
  { title: "Pricing", url: "/pricing", icon: CreditCard },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (url: string) =>
    url === "/" ? pathname === "/" : pathname.startsWith(url);

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2.5 px-2 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--gradient-primary)] glow">
            <Zap className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="font-display text-sm font-bold tracking-tight">
              HAMZA.SYS
            </span>
            <span className="text-[10px] font-mono text-muted-foreground">
              v5 · AI Workspace
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="scrollbar-thin">
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {main.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Assistants</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {assistants.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {account.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="glass rounded-xl p-3 group-data-[collapsible=icon]:hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Pro Plan</span>
            <span className="text-[10px] font-mono text-primary">68%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-[68%] rounded-full bg-[var(--gradient-primary)]" />
          </div>
          <p className="mt-2 text-[10px] text-muted-foreground">
            6,832 / 10,000 credits used
          </p>
        </div>
        <div className="flex items-center gap-2 px-1 py-1">
          <div className="h-8 w-8 shrink-0 rounded-full bg-[var(--gradient-primary)] flex items-center justify-center text-xs font-bold text-primary-foreground">
            H
          </div>
          <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-xs font-medium">Hamza</span>
            <span className="text-[10px] text-muted-foreground">hamza@sys.ai</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

import { useEffect } from "react";
import { useAuth, bootstrapAuth } from "@/hooks/useAuth";
import { useChatHistoryStore } from "@/hooks/useChatHistoryStore";
import { useUsageStore } from "@/hooks/useUsageStore";
import { useBilling } from "@/hooks/useBilling";
import { AuthScreen } from "./AuthScreen";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const user = useAuth((s) => s.user);
  const hydrated = useAuth((s) => s.hydrated);
  const syncFromCloud = useChatHistoryStore((s) => s.syncFromCloud);
  const clearForLogout = useChatHistoryStore((s) => s.clearForLogout);
  const loadUsage = useUsageStore((s) => s.loadForUser);
  const resetUsage = useUsageStore((s) => s.resetForGuest);
  const refreshBilling = useBilling((s) => s.refresh);
  const resetBilling = useBilling((s) => s.reset);

  useEffect(() => {
    bootstrapAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      clearForLogout();
      resetUsage();
      resetBilling();
      return;
    }
    void syncFromCloud(user.id);
    void loadUsage(user.id);
    void refreshBilling();
  }, [user, syncFromCloud, clearForLogout, loadUsage, resetUsage, refreshBilling, resetBilling]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  return <>{children}</>;
}

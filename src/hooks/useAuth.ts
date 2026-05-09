import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AuthState = {
  user: User | null;
  session: Session | null;
  hydrated: boolean;
  setSession: (session: Session | null) => void;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  session: null,
  hydrated: false,
  setSession: (session) => set({ session, user: session?.user ?? null, hydrated: true }),
}));

let bootstrapped = false;
export function bootstrapAuth() {
  if (bootstrapped || typeof window === "undefined") return;
  bootstrapped = true;

  // 1. Listener BEFORE getSession (avoid races)
  supabase.auth.onAuthStateChange((_event, session) => {
    useAuth.getState().setSession(session);
  });

  // 2. Then hydrate existing session
  supabase.auth.getSession().then(({ data }) => {
    useAuth.getState().setSession(data.session);
  });
}

export async function signInWithPassword(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUpWithPassword(email: string, password: string, displayName?: string) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/`,
      data: displayName ? { display_name: displayName } : undefined,
    },
  });
  if (error) throw error;
}

export async function signOut() {
  await supabase.auth.signOut();
}

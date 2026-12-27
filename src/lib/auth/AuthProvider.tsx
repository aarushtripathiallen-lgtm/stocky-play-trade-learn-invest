
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  Session,
  SupabaseClient,
  User,
} from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";
import { configureLearningProgressAccount } from "@/lib/learn/progress";

type AuthContextValue = {
  supabase: SupabaseClient | null;
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [supabase, setSupabase] =
    useState<SupabaseClient | null>(null);

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const client = createClient();

    setSupabase(client);

    client.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;

        if (error) {
          console.error(
            "Could not restore authentication session:",
            error,
          );
        }

        setSession(data.session);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (!active) return;

        console.error(
          "Authentication initialization failed:",
          error,
        );

        setLoading(false);
      });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;

      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load the signed-in user's cloud progress, or restore guest progress.
  useEffect(() => {
    if (loading || !supabase) return;

    void configureLearningProgressAccount(
      supabase,
      session?.user.id ?? null,
    );
  }, [supabase, session?.user.id, loading]);

  async function signOut(): Promise<string | null> {
    if (!supabase) {
      return "Authentication is still initializing. Please try again.";
    }

    const { error } = await supabase.auth.signOut();

    return error?.message ?? null;
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      supabase,
      session,
      user: session?.user ?? null,
      loading,
      signOut,
    }),
    [supabase, session, loading],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}

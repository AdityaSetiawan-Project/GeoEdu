"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User, AuthChangeEvent, Session } from "@supabase/supabase-js";

export interface AuthContextType {
  user: User | null;
  role: string | null;
  isAdmin: boolean;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
}

const defaultAuthContext: AuthContextType = {
  user: null,
  role: null,
  isAdmin: false,
  isLoading: true,
  refreshUser: async () => {},
};

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  // Cache to avoid refetching role for the same user repeatedly (e.g. when switching browser tabs)
  const cachedUserIdRef = useRef<string | null>(null);
  const cachedRoleRef = useRef<string | null>(null);

  const fetchRoleForUser = useCallback(async (currentUser: User | null): Promise<string | null> => {
    if (!currentUser) return null;

    // If we already resolved the role for this user ID, return cached role
    if (cachedUserIdRef.current === currentUser.id && cachedRoleRef.current !== null) {
      return cachedRoleRef.current;
    }

    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", currentUser.id)
        .single();

      let resolvedRole: string | null = null;
      if (error) {
        resolvedRole = (currentUser.user_metadata?.role as string) ?? null;
      } else {
        resolvedRole = profile?.role ?? (currentUser.user_metadata?.role as string) ?? null;
      }

      cachedUserIdRef.current = currentUser.id;
      cachedRoleRef.current = resolvedRole;
      return resolvedRole;
    } catch {
      return (currentUser.user_metadata?.role as string) ?? null;
    }
  }, [supabase]);

  const refreshUser = useCallback(async () => {
    cachedUserIdRef.current = null;
    cachedRoleRef.current = null;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      setUser(null);
      setRole(null);
      setIsLoading(false);
      return;
    }
    setUser(session.user);
    const resolvedRole = await fetchRoleForUser(session.user);
    setRole(resolvedRole);
    setIsLoading(false);
  }, [supabase, fetchRoleForUser]);

  useEffect(() => {
    let isMounted = true;

    // Keep onAuthStateChange synchronous: querying Supabase inside this callback
    // causes a navigator.locks deadlock during session initialization on page reload.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event: AuthChangeEvent, session: Session | null) => {
        if (!isMounted) return;

        if (event === "SIGNED_OUT" || !session?.user) {
          cachedUserIdRef.current = null;
          cachedRoleRef.current = null;
          setUser(null);
          setRole(null);
          setIsLoading(false);
          return;
        }

        if (event === "TOKEN_REFRESHED") {
          setUser(session.user);
          return;
        }

        // INITIAL_SESSION, SIGNED_IN, or USER_UPDATED
        setUser(session.user);
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // Fetch user role outside the auth lock callback whenever the active user changes
  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    const loadRole = async () => {
      const resolvedRole = await fetchRoleForUser(user);
      if (isMounted) {
        setRole(resolvedRole);
        setIsLoading(false);
      }
    };
    loadRole();

    return () => {
      isMounted = false;
    };
  }, [user, fetchRoleForUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin: role === "admin",
        isLoading,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useUserRole(): AuthContextType {
  return useContext(AuthContext);
}

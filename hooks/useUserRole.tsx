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

  const updateState = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      cachedUserIdRef.current = null;
      cachedRoleRef.current = null;
      setUser(null);
      setRole(null);
      setIsLoading(false);
      return;
    }

    setUser(currentUser);
    const resolvedRole = await fetchRoleForUser(currentUser);
    setRole(resolvedRole);
    setIsLoading(false);
  }, [fetchRoleForUser]);

  const refreshUser = useCallback(async () => {
    cachedUserIdRef.current = null;
    cachedRoleRef.current = null;
    const { data: { session } } = await supabase.auth.getSession();
    await updateState(session?.user ?? null);
  }, [supabase, updateState]);

  useEffect(() => {
    let isMounted = true;

    // Initial session load
    const init = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (isMounted) {
          await updateState(session?.user ?? null);
        }
      } catch (err) {
        if (isMounted) setIsLoading(false);
      }
    };
    init();

    // Listen to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: AuthChangeEvent, session: Session | null) => {
      if (!isMounted) return;

      // When tab is refocused or token refreshed, update user silently without re-querying profile or flickering UI
      if (event === "TOKEN_REFRESHED") {
        if (session?.user) {
          setUser(session.user);
        }
        return;
      }

      if (event === "SIGNED_OUT") {
        cachedUserIdRef.current = null;
        cachedRoleRef.current = null;
        setUser(null);
        setRole(null);
        setIsLoading(false);
        return;
      }

      // SIGNED_IN or USER_UPDATED
      await updateState(session?.user ?? null);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, updateState]);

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

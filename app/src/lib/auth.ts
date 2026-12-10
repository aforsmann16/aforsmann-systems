// Who is signed in. Screens use useSession() instead of asking Supabase themselves.
//
// Supabase keeps the session in the browser and tells us when it changes (sign in, sign out,
// token refresh), so every screen using this hook updates on its own.
"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type SessionState = {
  /** The signed-in user's session, or null if nobody is signed in. */
  session: Session | null;
  /** True until we've checked with Supabase, so screens don't flash "Sign in" by mistake. */
  loading: boolean;
};

export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ session: null, loading: true });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setState({ session: data.session, loading: false });
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ session, loading: false });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return state;
}

/** Signs in with email and password. Returns an error message to show, or null on success. */
export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (!error) return null;
  // Supabase's message for a wrong email or password is "Invalid login credentials".
  if (error.message.toLowerCase().includes("invalid login")) {
    return "That email and password don't match. Check them and try again.";
  }
  return "We couldn't sign you in. Check your connection and try again.";
}

/**
 * The signed-in user's access token, for calling our own API routes that need to know who's
 * asking (like /api/cat-suggestion). Null if nobody is signed in.
 */
export async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function signOut() {
  await supabase.auth.signOut();
}

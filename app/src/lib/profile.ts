// The signed-in user's profile: are they staff or a foster, and which shelter (staff only)?
// Replaces v1's Staff mode switch. S1-AC4: only a user whose profile says "staff" gets the
// add and edit controls. RLS still protects the data even if someone forces the controls open.
"use client";
import { useEffect, useState } from "react";
import { useSession } from "./auth";
import { fetchMyProfile, type Profile } from "./db";

export type ProfileState = {
  profile: Profile | null;
  /** True while we're still finding out who's signed in or loading their profile. */
  loading: boolean;
  userId: string | null;
};

export function useProfile(): ProfileState {
  const { session, loading: authLoading } = useSession();
  const userId = session?.user.id ?? null;
  const [result, setResult] = useState<{ userId: string; profile: Profile | null } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchMyProfile(userId).then(
      (profile) => {
        if (!cancelled) setResult({ userId, profile });
      },
      // If the profile can't be loaded, treat the user as not staff (the safe choice).
      () => {
        if (!cancelled) setResult({ userId, profile: null });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (authLoading) return { profile: null, loading: true, userId: null };
  if (!userId) return { profile: null, loading: false, userId: null };
  if (result?.userId !== userId) return { profile: null, loading: true, userId };
  return { profile: result.profile, loading: false, userId };
}

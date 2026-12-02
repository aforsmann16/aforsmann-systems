// Loads the dogs for any screen, and reloads them when they might have changed:
// after a save (notifyDogsChanged), after Try again, and when a different user signs in
// (RLS gives each user different rows).
"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSession } from "./auth";
import { fetchDogs } from "./db";
import type { DogsLoad } from "./listState";

// A counter that goes up whenever dogs are saved. Screens that Next.js kept alive in the
// background see the change and reload, so they never show a stale list.
let version = 0;
const listeners = new Set<() => void>();

/** Call after saving a dog, so every screen showing dogs reloads them. */
export function notifyDogsChanged() {
  version += 1;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export type DogsState = {
  load: DogsLoad;
  /** Loads the dogs again (the Try again button). */
  retry: () => void;
  /** True when nobody is signed in, so there's nothing to load. */
  signedOut: boolean;
};

export function useDogs(): DogsState {
  const { session, loading: authLoading } = useSession();
  const userId = session?.user.id ?? null;
  const changes = useSyncExternalStore(subscribe, () => version, () => version);
  const [attempt, setAttempt] = useState(0);
  // Each result remembers which request it answers, so an old answer is never shown as new.
  const key = `${userId}|${changes}|${attempt}`;
  const [result, setResult] = useState<{ key: string; load: DogsLoad } | null>(null);

  useEffect(() => {
    if (authLoading || !userId) return;
    let cancelled = false;
    fetchDogs().then(
      (dogs) => {
        if (!cancelled) setResult({ key, load: { status: "loaded", dogs } });
      },
      () => {
        if (!cancelled) setResult({ key, load: { status: "error" } });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [authLoading, userId, key]);

  return {
    load: result?.key === key ? result.load : { status: "loading" },
    retry: () => setAttempt((n) => n + 1),
    signedOut: !authLoading && !userId,
  };
}

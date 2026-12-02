// A foster's home answers (S3), saved in Supabase's home_answers table (Lab 6), one row per user.
// RLS (architecture/policies.sql) means each user can only read and change their own row.
//
// Answers are kept here in memory too, and every screen reads that copy. Saving updates the copy
// at once (so the list re-filters immediately, like v1) and then writes to Supabase. If the write
// fails, the old answers come back and `saveFailed` is set so the screen can say so.
"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useSession } from "./auth";
import { clearHomeAnswers, fetchHomeAnswers, saveHomeAnswers } from "./db";
import type { HomeAnswers } from "./types";

// --- The in-memory copy every screen shares ---

type Entry =
  | { userId: string; status: "loading" }
  | { userId: string; status: "error" }
  | { userId: string; status: "loaded"; answers: HomeAnswers | null; saveFailed: boolean };

let entry: Entry | null = null;
const listeners = new Set<() => void>();

function setEntry(next: Entry | null) {
  entry = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function load(userId: string) {
  setEntry({ userId, status: "loading" });
  fetchHomeAnswers(userId).then(
    (answers) => {
      if (entry?.userId === userId) setEntry({ userId, status: "loaded", answers, saveFailed: false });
    },
    () => {
      if (entry?.userId === userId) setEntry({ userId, status: "error" });
    },
  );
}

/** Saves the signed-in user's answers. The screen updates at once; Supabase is written after. */
export function saveAnswers(answers: HomeAnswers) {
  write(answers, (userId) => saveHomeAnswers(userId, answers));
}

/** Forgets the signed-in user's answers (S3-AC6). */
export function clearAnswers() {
  write(null, (userId) => clearHomeAnswers(userId));
}

function write(answers: HomeAnswers | null, send: (userId: string) => Promise<void>) {
  if (entry?.status !== "loaded") return;
  const { userId, answers: before } = entry;
  setEntry({ userId, status: "loaded", answers, saveFailed: false });
  send(userId).catch(() => {
    if (entry?.userId === userId) setEntry({ userId, status: "loaded", answers: before, saveFailed: true });
  });
}

/** For tests only: forget the in-memory copy, like a fresh page load. */
export function resetHomeAnswers() {
  entry = null;
}

// --- The hook screens use ---

export type HomeAnswersState = {
  status: "loading" | "error" | "loaded" | "signedOut";
  /** The saved answers, or null if this user hasn't answered (or they're still loading). */
  answers: HomeAnswers | null;
  /** True when the last save didn't reach Supabase (the old answers are shown again). */
  saveFailed: boolean;
  retry: () => void;
};

export function useHomeAnswers(): HomeAnswersState {
  const { session, loading: authLoading } = useSession();
  const userId = session?.user.id ?? null;
  const current = useSyncExternalStore(subscribe, () => entry, () => null);

  useEffect(() => {
    // Load when someone signs in, or a different user does.
    if (userId && entry?.userId !== userId) load(userId);
  }, [userId]);

  const retry = () => {
    if (userId) load(userId);
  };
  if (!authLoading && !userId) return { status: "signedOut", answers: null, saveFailed: false, retry };
  if (!userId || current?.userId !== userId || current.status === "loading") {
    return { status: "loading", answers: null, saveFailed: false, retry };
  }
  if (current.status === "error") return { status: "error", answers: null, saveFailed: false, retry };
  return { status: "loaded", answers: current.answers, saveFailed: current.saveFailed, retry };
}

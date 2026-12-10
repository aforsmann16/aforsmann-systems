// A stand-in for Supabase, used only in tests (see setup.ts, which swaps it in for
// src/lib/db.ts and src/lib/auth.ts). It keeps dogs in memory, so tests run without a network
// or keys. It does NOT enforce row level security: that's checked by the two-account drill in
// the real app (labs/lab-06/rls-test.md), not here.
import type { Session } from "@supabase/supabase-js";
import type { Profile } from "@/lib/db";
import { DogLoadError, DogSaveError, toISODate, type DogInput } from "@/lib/dogStore";
import { SAMPLE_DOGS } from "@/lib/sampleDogs";
import type { Dog, HomeAnswers } from "@/lib/types";

type User = { id: string; email: string };

/** What the fake database holds. Tests change these directly to set up a situation. */
export const backend = {
  dogs: [] as Dog[],
  user: null as User | null,
  profile: null as Profile | null,
  /** The signed-in user's home answers row, or null if they haven't answered. */
  answers: null as HomeAnswers | null,
  /** Makes loading home answers fail. */
  failAnswersLoad: false,
  /** Makes saving or clearing home answers fail. */
  failAnswersSave: false,
  /** Makes loading dogs fail, to show the error state (S3-AC12). */
  failLoad: false,
  /** Makes saving a dog fail. */
  failSave: false,
};

/** Every test starts with the 8 sample dogs and a signed-in foster. */
export function resetBackend() {
  backend.dogs = SAMPLE_DOGS.map((dog) => ({ ...dog }));
  backend.user = { id: "foster-1", email: "foster@example.com" };
  backend.profile = { role: "foster", shelterId: null };
  backend.answers = null;
  backend.failLoad = false;
  backend.failSave = false;
  backend.failAnswersLoad = false;
  backend.failAnswersSave = false;
}
resetBackend();

export function signInAsStaff() {
  backend.user = { id: "staff-1", email: "staff@example.com" };
  backend.profile = { role: "staff", shelterId: "shelter-1" };
}

export function signOutEveryone() {
  backend.user = null;
  backend.profile = null;
}

// --- Fake src/lib/auth.ts ---

export function useSession() {
  const session = backend.user ? ({ user: backend.user } as unknown as Session) : null;
  return { session, loading: false };
}

export async function signIn(): Promise<string | null> {
  return null;
}

export async function signOut() {
  signOutEveryone();
}

/** A pretend sign-in token, so tests can check it's sent to our API routes. */
export async function getAccessToken(): Promise<string | null> {
  return backend.user ? `fake-token-${backend.user.id}` : null;
}

// --- Fake src/lib/db.ts ---

export async function fetchDogs(): Promise<Dog[]> {
  if (backend.failLoad) throw new DogLoadError();
  return backend.dogs.map((dog) => ({ ...dog }));
}

export async function fetchMyProfile(): Promise<Profile | null> {
  return backend.profile;
}

export async function insertDog(input: DogInput): Promise<Dog> {
  if (backend.failSave) throw new DogSaveError();
  const dog: Dog = { ...input, id: crypto.randomUUID(), lastUpdated: toISODate(new Date()) };
  backend.dogs.push(dog);
  return { ...dog };
}

export async function updateDog(id: string, input: DogInput): Promise<Dog> {
  if (backend.failSave) throw new DogSaveError();
  const index = backend.dogs.findIndex((dog) => dog.id === id);
  if (index === -1) throw new DogSaveError("No dog was changed.");
  const dog: Dog = { ...input, id, lastUpdated: toISODate(new Date()) };
  backend.dogs[index] = dog;
  return { ...dog };
}

// The changes below happen straight away (before the first await), like a fast network, so tests
// can check `backend.answers` right after a click.

export async function fetchHomeAnswers(): Promise<HomeAnswers | null> {
  if (backend.failAnswersLoad) throw new Error("Simulated load failure.");
  return backend.answers ? { ...backend.answers } : null;
}

export async function saveHomeAnswers(_userId: string, answers: HomeAnswers): Promise<void> {
  if (backend.failAnswersSave) throw new Error("Simulated save failure.");
  backend.answers = { ...answers };
}

export async function clearHomeAnswers(): Promise<void> {
  if (backend.failAnswersSave) throw new Error("Simulated save failure.");
  backend.answers = null;
}

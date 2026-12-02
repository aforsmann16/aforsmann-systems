// Every read and write to the Supabase database goes through this file.
// Row level security (architecture/policies.sql) decides what each call can see or change:
// a signed-in user only gets rows whose user_id is theirs.
// Tests replace this whole file with src/test/fakeBackend.ts, so they don't need a network.
import { supabase } from "./supabase";
import { DogLoadError, DogSaveError, dogFromRow, dogToRow, type DogInput, type DogRow } from "./dogStore";
import { answersFromRow, answersToRow, type HomeAnswersRow } from "./answersRow";
import type { Dog, HomeAnswers } from "./types";

export type Profile = {
  role: "foster" | "staff";
  /** The staff member's shelter. Always null for fosters (schema.sql checks this). */
  shelterId: string | null;
};

/** Every dog this user is allowed to see. Throws DogLoadError if the request fails. */
export async function fetchDogs(): Promise<Dog[]> {
  const { data, error } = await supabase.from("dogs").select("*");
  if (error) throw new DogLoadError(error.message);
  return (data as DogRow[]).map(dogFromRow);
}

/** The signed-in user's profile, or null if they don't have one yet. */
export async function fetchMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("role, shelter_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? { role: data.role, shelterId: data.shelter_id } : null;
}

/** Adds a new dog at the staff member's shelter (S1-AC1). The database sets Last updated. */
export async function insertDog(
  input: DogInput,
  owner: { userId: string; shelterId: string },
): Promise<Dog> {
  const { data, error } = await supabase
    .from("dogs")
    .insert({ ...dogToRow(input), user_id: owner.userId, shelter_id: owner.shelterId })
    .select()
    .single();
  if (error) throw new DogSaveError(error.message);
  return dogFromRow(data as DogRow);
}

/**
 * Changes a dog's details (S1-AC3: the database trigger moves Last updated to now).
 * If RLS doesn't let this user change the dog, Supabase changes nothing and returns no row,
 * so that's treated as a failed save too.
 */
export async function updateDog(id: string, input: DogInput): Promise<Dog> {
  const { data, error } = await supabase
    .from("dogs")
    .update(dogToRow(input))
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) throw new DogSaveError(error.message);
  if (!data) throw new DogSaveError("No dog was changed. It may not be yours to edit.");
  return dogFromRow(data as DogRow);
}

/** This user's saved home answers, or null if they haven't answered yet (S3-AC9, AC10). */
export async function fetchHomeAnswers(userId: string): Promise<HomeAnswers | null> {
  const { data, error } = await supabase
    .from("home_answers")
    .select("has_cats, has_children, lives_in_apartment, max_exercise")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? answersFromRow(data as HomeAnswersRow) : null;
}

/** Saves this user's answers: adds their row the first time, replaces it after that. */
export async function saveHomeAnswers(userId: string, answers: HomeAnswers): Promise<void> {
  const { error } = await supabase
    .from("home_answers")
    .upsert({ user_id: userId, ...answersToRow(answers) }, { onConflict: "user_id" });
  if (error) throw error;
}

/** Forgets this user's answers (S3-AC6, Clear). */
export async function clearHomeAnswers(userId: string): Promise<void> {
  const { error } = await supabase.from("home_answers").delete().eq("user_id", userId);
  if (error) throw error;
}

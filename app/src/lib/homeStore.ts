// Saves the foster's home answers in this browser only (v1-spec.md: "Home answers are saved in
// the browser for v1"). They never leave the device, which meets NFR-1 (privacy).
import { readStored, writeStored } from "./storage";
import { MAX_EXERCISE, YES_NO_SKIPPED, type HomeAnswers } from "./types";

export const HOME_KEY = "fosterMatch.home";

/**
 * Returns the saved answers, or null if this browser has none (a first visit, or after Clear).
 * All-"Skipped" answers still count as answered: skipping is a choice (see v1-tasks.md decisions).
 * Damaged or unreadable data is treated as "no answers", so the foster is simply asked again.
 */
export function loadAnswers(): HomeAnswers | null {
  return parseAnswers(readStored(HOME_KEY));
}

/** Turns the saved text into answers, or null. Doesn't read or write storage itself. */
export function parseAnswers(raw: string | null): HomeAnswers | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    // Answers saved before the children question existed: keep them and count it as skipped.
    const answers =
      typeof parsed === "object" && parsed !== null && !("hasChildren" in parsed)
        ? { ...parsed, hasChildren: "Skipped" }
        : parsed;
    return isHomeAnswers(answers) ? answers : null;
  } catch {
    return null; // includes STORAGE_UNAVAILABLE, which isn't JSON
  }
}

export function saveAnswers(answers: HomeAnswers) {
  writeStored(HOME_KEY, JSON.stringify(answers));
}

export function clearAnswers() {
  writeStored(HOME_KEY, null);
}

function isHomeAnswers(value: unknown): value is HomeAnswers {
  if (typeof value !== "object" || value === null) return false;
  const a = value as Record<string, unknown>;
  return (
    (YES_NO_SKIPPED as readonly unknown[]).includes(a.hasCats) &&
    (YES_NO_SKIPPED as readonly unknown[]).includes(a.hasChildren) &&
    (YES_NO_SKIPPED as readonly unknown[]).includes(a.livesInApartment) &&
    (MAX_EXERCISE as readonly unknown[]).includes(a.maxExercise)
  );
}

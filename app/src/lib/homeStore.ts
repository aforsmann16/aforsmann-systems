// Saves the foster's home answers in this browser only (v1-spec.md: "Home answers are saved in
// the browser for v1"). They never leave the device, which meets NFR-1 (privacy).
import { MAX_EXERCISE, YES_NO_SKIPPED, type HomeAnswers } from "./types";

export const HOME_KEY = "fosterMatch.home";

/**
 * Returns the saved answers, or null if this browser has none (a first visit, or after Clear).
 * All-"Skipped" answers still count as answered: skipping is a choice (see v1-tasks.md decisions).
 * Damaged or unreadable data is treated as "no answers", so the foster is simply asked again.
 */
export function loadAnswers(): HomeAnswers | null {
  try {
    const raw = localStorage.getItem(HOME_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return isHomeAnswers(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAnswers(answers: HomeAnswers) {
  localStorage.setItem(HOME_KEY, JSON.stringify(answers));
}

export function clearAnswers() {
  localStorage.removeItem(HOME_KEY);
}

function isHomeAnswers(value: unknown): value is HomeAnswers {
  if (typeof value !== "object" || value === null) return false;
  const a = value as Record<string, unknown>;
  return (
    (YES_NO_SKIPPED as readonly unknown[]).includes(a.hasCats) &&
    (YES_NO_SKIPPED as readonly unknown[]).includes(a.livesInApartment) &&
    (MAX_EXERCISE as readonly unknown[]).includes(a.maxExercise)
  );
}

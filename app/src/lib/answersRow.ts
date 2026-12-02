// Converting home answers between a database row (snake_case, see architecture/schema.sql)
// and the app's HomeAnswers (camelCase). No network here; the Supabase calls are in db.ts.
import { MAX_EXERCISE, YES_NO_SKIPPED, type HomeAnswers } from "./types";

/** One row of the home_answers table (only the columns the app uses). */
export type HomeAnswersRow = {
  has_cats: string;
  has_children: string;
  lives_in_apartment: string;
  max_exercise: string;
};

/** Turns a row into answers. Throws if a value isn't one the spec allows. */
export function answersFromRow(row: HomeAnswersRow): HomeAnswers {
  const answers = {
    hasCats: row.has_cats,
    hasChildren: row.has_children,
    livesInApartment: row.lives_in_apartment,
    maxExercise: row.max_exercise,
  };
  if (!isHomeAnswers(answers)) throw new Error("Saved home answers have a value the app doesn't know.");
  return answers;
}

export function answersToRow(answers: HomeAnswers): HomeAnswersRow {
  return {
    has_cats: answers.hasCats,
    has_children: answers.hasChildren,
    lives_in_apartment: answers.livesInApartment,
    max_exercise: answers.maxExercise,
  };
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

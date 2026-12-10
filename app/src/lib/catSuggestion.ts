// Lab 8: "Suggest from notes" for cat compatibility. Spec: specs/ai-feature.md.
// Shared by the server route (src/app/api/cat-suggestion/route.ts) and the form (DogForm.tsx),
// so both sides agree on what a suggestion looks like and what each error means.
import { z } from "zod";
import { CAT_COMPATIBILITY } from "./types";

/** The longest notes we send to the model (spec: "up to about 2,000 characters"). */
export const MAX_NOTES = 2000;

/**
 * What the model must answer. Zod checks every answer before the app uses it.
 * `basedOn` is the short phrase from the notes the label rests on, or "" if there isn't one.
 */
export const catSuggestionSchema = z.strictObject({
  label: z.enum(CAT_COMPATIBILITY),
  basedOn: z.string(),
});
export type CatSuggestion = z.infer<typeof catSuggestionSchema>;

/**
 * The same shape as JSON Schema, sent to Groq so it forces the model to answer in it
 * ("strict" structured output). Groq's strict mode needs every field listed in `required` and
 * `additionalProperties: false`. Keep this in step with catSuggestionSchema above.
 */
export const catSuggestionJsonSchema = {
  type: "object",
  properties: {
    label: { type: "string", enum: [...CAT_COMPATIBILITY] },
    basedOn: { type: "string" },
  },
  required: ["label", "basedOn"],
  additionalProperties: false,
} as const;

/** Why a suggestion couldn't be made. Each one gets its own status code and message. */
export type CatSuggestionProblem =
  | "not-staff" //   401: not signed in as staff
  | "bad-notes" //   400: notes empty or too long
  | "not-set-up" //  500: GROQ_API_KEY or GROQ_MODEL missing on the server
  | "down" //        502: Groq couldn't be reached, or answered with an error
  | "slow" //        504: no answer within the time limit
  | "unexpected"; // 502: an answer, but not one of the three labels in our shape

export type CatSuggestionResponse = CatSuggestion | { error: CatSuggestionProblem };

/** What staff see for each problem. The cat field is never changed when there's a problem. */
export const PROBLEM_MESSAGES: Record<CatSuggestionProblem, string> = {
  "not-staff": "Sign in with a staff account to get suggestions.",
  "bad-notes": `Paste between 1 and ${MAX_NOTES.toLocaleString("en-US")} characters of notes.`,
  "not-set-up": "Suggestions aren't set up yet. Choose a value yourself.",
  down: "Couldn't suggest a value. Choose one yourself.",
  slow: "Couldn't suggest a value. Choose one yourself.",
  unexpected: "Couldn't suggest a value. Choose one yourself.",
};

/**
 * Keeps `basedOn` only if that phrase really appears in the notes (ignoring case, spacing, and
 * the kind of quote marks). This stops the model from showing staff a quote it made up.
 */
export function keepRealQuote(suggestion: CatSuggestion, notes: string): CatSuggestion {
  const tidy = (s: string) =>
    s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
  const quote = tidy(suggestion.basedOn).replace(/^["']+|["']+$/g, "");
  const found = quote !== "" && tidy(notes).includes(quote);
  return { label: suggestion.label, basedOn: found ? suggestion.basedOn.trim() : "" };
}

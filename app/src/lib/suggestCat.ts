// Server only: ask the model for a cat compatibility suggestion (Lab 8).
// Used by the route (src/app/api/cat-suggestion/route.ts) AND the eval (scripts/run-eval.ts), so
// the eval tests exactly the prompt, model settings, and checks that staff get.
import { SYSTEM_PROMPT, userMessage } from "../../prompts/cat-compatibility";
import {
  catSuggestionJsonSchema, catSuggestionSchema, keepRealQuote,
  type CatSuggestion, type CatSuggestionProblem,
} from "./catSuggestion";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const TIMEOUT_MS = 10_000;

export class SuggestionError extends Error {
  constructor(readonly problem: CatSuggestionProblem, readonly detail = "") {
    super(problem);
  }
}

export type TokenUsage = { prompt: number; completion: number; total: number };
export type SuggestResult = { suggestion: CatSuggestion; usage: TokenUsage | null };

/**
 * Sends the notes to Groq and returns a checked suggestion, or throws a SuggestionError:
 * "down" (can't connect or Groq answered with an error), "slow" (over 10 seconds), or
 * "unexpected" (an answer that isn't exactly our shape).
 */
export async function suggestCat(notes: string, settings: { apiKey: string; model: string }): Promise<SuggestResult> {
  const body = await askGroq(notes, settings);
  const content = body.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new SuggestionError("unexpected", "no message content");

  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch {
    throw new SuggestionError("unexpected", "model output wasn't JSON");
  }
  const result = catSuggestionSchema.safeParse(json);
  if (!result.success) throw new SuggestionError("unexpected", "model output didn't match the schema");

  const u = body.usage;
  const usage = u && typeof u.total_tokens === "number"
    ? { prompt: u.prompt_tokens ?? 0, completion: u.completion_tokens ?? 0, total: u.total_tokens }
    : null;
  return { suggestion: keepRealQuote(result.data, notes), usage };
}

type GroqBody = {
  choices?: { message?: { content?: unknown } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
};

async function askGroq(notes: string, { apiKey, model }: { apiKey: string; model: string }): Promise<GroqBody> {
  let response: Response;
  try {
    response = await fetch(GROQ_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage(notes) },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "cat_compatibility", strict: true, schema: catSuggestionJsonSchema },
        },
        reasoning_effort: "low", // a three-way label doesn't need long thinking; faster and cheaper
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") throw new SuggestionError("slow");
    throw new SuggestionError("down", "couldn't connect to Groq");
  }
  if (!response.ok) {
    // 401 = bad key, 429 = rate limit, 5xx = Groq trouble. Staff see one message; the log says which.
    throw new SuggestionError("down", `Groq answered ${response.status}`);
  }
  try {
    return (await response.json()) as GroqBody;
  } catch {
    throw new SuggestionError("unexpected", "Groq's answer wasn't JSON");
  }
}

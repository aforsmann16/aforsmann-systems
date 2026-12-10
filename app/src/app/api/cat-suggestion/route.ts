// POST /api/cat-suggestion  (Lab 8, Part B)   Spec: specs/ai-feature.md
// Body: { "notes": "..." }   Header: Authorization: Bearer <the staff member's sign-in token>
//
// The browser calls this route; this route calls Groq on the server with GROQ_API_KEY, so the key
// never reaches the browser. Groq is asked for strict JSON-schema output, and Zod checks the
// answer again before it's sent back. Each failure gets its own status code:
//   not-staff  -> 401   not signed in as staff (stops strangers using up the Groq quota)
//   bad-notes  -> 400   notes empty or over MAX_NOTES characters
//   not-set-up -> 500   GROQ_API_KEY or GROQ_MODEL missing
//   down       -> 502   Groq can't be reached, or answers with an error (including rate limits)
//   slow       -> 504   no answer within 10 seconds
//   unexpected -> 502   an answer, but not in the shape we asked for
import {
  catSuggestionJsonSchema, catSuggestionSchema, keepRealQuote, MAX_NOTES,
  type CatSuggestionProblem, type CatSuggestionResponse,
} from "@/lib/catSuggestion";
import { isStaff } from "@/lib/requireStaff";
import { SYSTEM_PROMPT, userMessage } from "../../../../prompts/cat-compatibility";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const TIMEOUT_MS = 10_000;

const STATUS: Record<CatSuggestionProblem, number> = {
  "not-staff": 401, "bad-notes": 400, "not-set-up": 500, down: 502, slow: 504, unexpected: 502,
};

class SuggestionError extends Error {
  constructor(readonly problem: CatSuggestionProblem, readonly detail = "") {
    super(problem);
  }
}

export async function POST(request: Request) {
  try {
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
    if (!(await isStaff(token))) throw new SuggestionError("not-staff");

    const notes = await notesFrom(request);
    const apiKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL;
    if (!apiKey || !model) throw new SuggestionError("not-set-up", "GROQ_API_KEY or GROQ_MODEL is not set");

    const content = await askGroq(apiKey, model, notes);
    const suggestion = parseSuggestion(content);
    return Response.json(keepRealQuote(suggestion, notes) satisfies CatSuggestionResponse);
  } catch (error) {
    const problem = error instanceof SuggestionError ? error.problem : "unexpected";
    // Logged on the server only, for whoever runs the app. Never includes the key or the notes.
    if (problem !== "not-staff" && problem !== "bad-notes") {
      console.error(`[cat-suggestion] ${problem}`, error instanceof SuggestionError ? error.detail : error);
    }
    return Response.json({ error: problem } satisfies CatSuggestionResponse, { status: STATUS[problem] });
  }
}

/** The notes from the request body, or a "bad-notes" error. */
async function notesFrom(request: Request): Promise<string> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new SuggestionError("bad-notes");
  }
  const notes = typeof body === "object" && body !== null && "notes" in body ? body.notes : null;
  if (typeof notes !== "string") throw new SuggestionError("bad-notes");
  const trimmed = notes.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_NOTES) throw new SuggestionError("bad-notes");
  return trimmed;
}

/** Calls Groq and returns the model's message text (a JSON string), or throws what went wrong. */
async function askGroq(apiKey: string, model: string, notes: string): Promise<string> {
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

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new SuggestionError("unexpected", "Groq's answer wasn't JSON");
  }
  const content = (body as { choices?: { message?: { content?: unknown } }[] })?.choices?.[0]?.message?.content;
  if (typeof content !== "string") throw new SuggestionError("unexpected", "no message content");
  return content;
}

/** The model's text, checked with Zod. Anything that isn't exactly our shape is "unexpected". */
function parseSuggestion(content: string) {
  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch {
    throw new SuggestionError("unexpected", "model output wasn't JSON");
  }
  const result = catSuggestionSchema.safeParse(json);
  if (!result.success) throw new SuggestionError("unexpected", "model output didn't match the schema");
  return result.data;
}

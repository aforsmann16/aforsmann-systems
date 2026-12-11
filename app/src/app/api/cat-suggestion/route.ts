// POST /api/cat-suggestion  (Lab 8, Part B)   Spec: specs/ai-feature.md
// Body: { "notes": "..." }   Header: Authorization: Bearer <the staff member's sign-in token>
//
// The browser calls this route; this route calls Groq on the server with GROQ_API_KEY, so the key
// never reaches the browser. The model call itself is in src/lib/suggestCat.ts, shared with the
// eval (scripts/run-eval.ts). Each failure gets its own status code:
//   not-staff  -> 401   not signed in as staff (stops strangers using up the Groq quota)
//   bad-notes  -> 400   notes empty or over MAX_NOTES characters
//   not-set-up -> 500   GROQ_API_KEY or GROQ_MODEL missing
//   down       -> 502   Groq can't be reached, or answers with an error (including rate limits)
//   slow       -> 504   no answer within 10 seconds
//   unexpected -> 502   an answer, but not in the shape we asked for
import { MAX_NOTES, type CatSuggestionProblem, type CatSuggestionResponse } from "@/lib/catSuggestion";
import { isStaff } from "@/lib/requireStaff";
import { suggestCat, SuggestionError } from "@/lib/suggestCat";

const STATUS: Record<CatSuggestionProblem, number> = {
  "not-staff": 401, "bad-notes": 400, "not-set-up": 500, down: 502, slow: 504, unexpected: 502,
};

export async function POST(request: Request) {
  try {
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
    if (!(await isStaff(token))) throw new SuggestionError("not-staff");

    const notes = await notesFrom(request);
    const apiKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL;
    if (!apiKey || !model) throw new SuggestionError("not-set-up", "GROQ_API_KEY or GROQ_MODEL is not set");

    const { suggestion } = await suggestCat(notes, { apiKey, model });
    return Response.json(suggestion satisfies CatSuggestionResponse);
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

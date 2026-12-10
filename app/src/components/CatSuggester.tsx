"use client";
// Lab 8: "Suggest from notes" on the add / edit dog form. Spec: specs/ai-feature.md.
// Staff paste notes about the dog and cats; our route (/api/cat-suggestion) asks the model for one
// of the three cat compatibility values. The suggestion only pre-fills the field: staff still check
// it and save as usual. The notes are never saved.
import { useState } from "react";
import { getAccessToken } from "@/lib/auth";
import {
  catSuggestionSchema, MAX_NOTES, PROBLEM_MESSAGES,
  type CatSuggestion, type CatSuggestionProblem,
} from "@/lib/catSuggestion";
import type { CatCompatibility } from "@/lib/types";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "suggested"; suggestion: CatSuggestion }
  | { status: "failed"; message: string };

export function CatSuggester({ onSuggest }: { onSuggest: (label: CatCompatibility) => void }) {
  const [notes, setNotes] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const loading = state.status === "loading";

  async function suggest() {
    const trimmed = notes.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_NOTES) {
      setState({ status: "failed", message: PROBLEM_MESSAGES["bad-notes"] });
      return;
    }
    setState({ status: "loading" });
    try {
      const token = await getAccessToken();
      const response = await fetch("/api/cat-suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token ?? ""}` },
        body: JSON.stringify({ notes: trimmed }),
      });
      const body: unknown = await response.json().catch(() => null);
      const parsed = catSuggestionSchema.safeParse(body);
      if (response.ok && parsed.success) {
        onSuggest(parsed.data.label);
        setState({ status: "suggested", suggestion: parsed.data });
        return;
      }
      const problem = (body as { error?: CatSuggestionProblem } | null)?.error;
      setState({ status: "failed", message: PROBLEM_MESSAGES[problem ?? "unexpected"] ?? PROBLEM_MESSAGES.unexpected });
    } catch {
      setState({ status: "failed", message: PROBLEM_MESSAGES.down }); // no connection
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-line bg-white px-3 py-3">
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Notes about cats (optional)
        <span className="font-normal text-muted">
          Paste what kennel staff or a previous foster said about this dog and cats. Leave out names
          and contact details. Notes are not saved.
        </span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="rounded-lg border border-line px-3 py-2 text-base font-normal"
        />
      </label>
      <button
        type="button"
        onClick={suggest}
        disabled={loading}
        aria-busy={loading}
        className="self-start rounded-xl border-2 border-accent px-4 py-2 text-sm font-semibold text-accent disabled:opacity-60"
      >
        {loading ? "Suggesting…" : "Suggest from notes"}
      </button>

      <div role="status" className="text-sm">
        {state.status === "suggested" && (
          <p>
            Suggested <strong>{state.suggestion.label}</strong>
            {state.suggestion.basedOn && <> · Based on: &ldquo;{state.suggestion.basedOn}&rdquo;</>}.
            Check it before you save.
          </p>
        )}
        {state.status === "failed" && <p className="text-no">{state.message}</p>}
      </div>
    </div>
  );
}

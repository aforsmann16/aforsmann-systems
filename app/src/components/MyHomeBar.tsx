// The "My home" bar above the list (mockup 3, S3-AC10): the foster's saved answers as chips.
import Link from "next/link";
import { chipText, QUESTIONS } from "@/lib/questions";
import type { HomeAnswers } from "@/lib/types";

export function MyHomeBar({ answers }: { answers: HomeAnswers | null }) {
  return (
    <section aria-labelledby="my-home-heading" className="border-b border-line bg-soft px-4 py-3">
      <div className="flex items-center justify-between">
        <h2 id="my-home-heading" className="text-xs font-bold uppercase tracking-wide text-muted">
          My home
        </h2>
        {answers && (
          <Link href="/questions" className="text-sm font-semibold text-accent">
            Edit
          </Link>
        )}
      </div>

      {answers ? (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {QUESTIONS.map((q) => {
            const value = answers[q.key];
            const skipped = value === "Skipped";
            return (
              <li key={q.id}>
                {/* Nielsen #3 fix (decision.md): a chip opens just its own question. */}
                <Link
                  href={`/questions?only=${q.id}`}
                  aria-label={`Change answer: ${chipText(q.key, value)}`}
                  className={`inline-block rounded-full border px-2.5 py-1 text-sm hover:border-accent ${
                    skipped ? "border-dashed border-line text-muted" : "border-line bg-white"
                  }`}
                >
                  {chipText(q.key, value)}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        // An empty bar: tapping it starts the questions from question 1 (flow.md).
        <Link href="/questions" className="mt-2 block text-sm font-semibold text-accent">
          Tell us about your home to see which dogs fit →
        </Link>
      )}
    </section>
  );
}

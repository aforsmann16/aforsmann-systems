"use client";
// The home questions (mockup 2): one per screen, each with a reason for asking (S3-AC9),
// Skip on every question (S3-AC8), and Back on every question after the first.
import { useState } from "react";
import { ALL_SKIPPED, QUESTIONS, type QuestionId } from "@/lib/questions";
import type { HomeAnswers } from "@/lib/types";

type Props = {
  /** Answers to show as already selected, e.g. when editing saved answers. */
  initial: HomeAnswers | null;
  /** Ask just this one question (tapping a "My home" chip). Otherwise all of them in order. */
  only?: QuestionId;
  onDone: (answers: HomeAnswers) => void;
  /** Where "Back" goes from the first (or only) question. Hidden if not given. */
  onCancel?: () => void;
};

export function HomeQuestions({ initial, only, onDone, onCancel }: Props) {
  const questions = only ? QUESTIONS.filter((q) => q.id === only) : QUESTIONS;
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<HomeAnswers>(initial ?? ALL_SKIPPED);
  const question = questions[step];
  // "Skipped" matches no button, so a skipped or unanswered question shows nothing selected.
  const selected = draft[question.key];

  function answer(value: string) {
    const next = { ...draft, [question.key]: value } as HomeAnswers;
    setDraft(next);
    if (step === questions.length - 1) onDone(next);
    else setStep(step + 1);
  }

  const showBack = step > 0 || onCancel;

  return (
    <section aria-labelledby="question-title" className="px-4 py-6">
      {showBack && (
        <button
          type="button"
          onClick={() => (step > 0 ? setStep(step - 1) : onCancel?.())}
          className="mb-4 text-sm font-semibold text-accent"
        >
          ← Back
        </button>
      )}
      {only ? (
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-accent">Change one answer</p>
      ) : (
        <>
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-accent">
            Question {step + 1} of {questions.length}
          </p>
          <div
            role="progressbar"
            aria-label="Progress"
            aria-valuemin={1}
            aria-valuemax={questions.length}
            aria-valuenow={step + 1}
            className="mb-6 h-1.5 rounded-full bg-soft"
          >
            <div className="h-full rounded-full bg-accent" style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
          </div>
        </>
      )}

      <h2 id="question-title" className="mb-2 text-2xl">{question.title}</h2>
      <p className="mb-5 text-muted">{question.why}</p>

      <div className="flex flex-col gap-2.5">
        {question.options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected === option.value}
            onClick={() => answer(option.value)}
            className="rounded-xl border-2 border-line px-4 py-3.5 text-left hover:border-accent aria-pressed:border-accent aria-pressed:bg-soft"
          >
            <span className="block">{option.label}</span>
            {option.hint && <span className="mt-0.5 block text-sm text-muted">{option.hint}</span>}
          </button>
        ))}
      </div>

      <button type="button" onClick={() => answer("Skipped")} className="mt-4 text-sm text-muted underline">
        Skip this question
      </button>
    </section>
  );
}

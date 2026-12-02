"use client";
// The main screen (mockup 3). Which state it shows is decided by pickListState, following
// design/flow.md: load error -> no dogs -> first-visit questions -> no matches -> list.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use, useCallback, useState } from "react";
import { browser } from "react-dom";
import { clearAnswers, HOME_KEY, parseAnswers, saveAnswers } from "@/lib/homeStore";
import { pickListState, type DogsLoad } from "@/lib/listState";
import { useProfile } from "@/lib/profile";
import { useStoredText } from "@/lib/storage";
import type { HomeAnswers } from "@/lib/types";
import { useDogs } from "@/lib/useDogs";
import { DogRow } from "./DogRow";
import { HiddenDogs } from "./HiddenDogs";
import { HomeQuestions } from "./HomeQuestions";
import { LoadError } from "./LoadError";
import { MyHomeBar } from "./MyHomeBar";
import { SignInPrompt } from "./SignInPrompt";
import { UndoToast } from "./UndoToast";

export function DogListScreen() {
  // Home answers live in this browser's localStorage, and the sign-in session does too, so the
  // server can't see them. This renders the screen only in the browser; the server sends the
  // <Suspense> fallback instead.
  use(browser("Home answers and the sign-in session are saved in this browser."));

  // Dogs come from Supabase (only the ones RLS lets this user see). Answers are still in the
  // browser, always the latest saved, even after visiting another page (AC10).
  const dogs = useDogs();
  const answers = parseAnswers(useStoredText(HOME_KEY));
  const staff = useProfile().profile?.role === "staff"; // S1-AC4: add controls only for staff

  // ?fail=1 makes the first load fail on purpose, to show the error state (S3-AC12).
  const [failOnPurpose, setFailOnPurpose] = useState(useSearchParams().get("fail") === "1");

  const load: DogsLoad = failOnPurpose ? { status: "error" } : dogs.load;
  // After Clear: show every dog (not the questions) and offer Undo for a few seconds.
  const [justCleared, setJustCleared] = useState(false);
  const [undoable, setUndoable] = useState<HomeAnswers | null>(null);
  const hideUndo = useCallback(() => setUndoable(null), []);

  // Nobody signed in: no state to pick, the screen shows the sign-in prompt instead.
  const state = dogs.signedOut ? null : pickListState(load, answers, { justCleared });

  // S3-AC6: clearing forgets the answers and shows every dog again.
  function clear() {
    if (!answers) return;
    setUndoable(answers);
    setJustCleared(true);
    clearAnswers();
  }

  // S3-AC14: Undo puts the same answers back (the list re-filters because storage changed).
  function undo() {
    if (undoable) saveAnswers(undoable);
    setUndoable(null);
  }

  function retry() {
    setFailOnPurpose(false);
    dogs.retry();
  }

  return (
    <>
      <header className="flex items-start justify-between gap-3 bg-accent px-4 pb-3.5 pt-4 text-white">
        <div>
          <h1 className="text-lg font-bold">Dogs that fit your home</h1>
          <p className="text-sm opacity-85">Pine Hollow Animal Shelter</p>
        </div>
        {staff && (
          <Link
            href="/staff/dogs/new"
            className="flex-none rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-accent"
          >
            + Add a dog
          </Link>
        )}
      </header>
      <main className="flex-1">
        {dogs.signedOut && <SignInPrompt />}
        {state?.kind === "loading" && <p className="p-4 text-muted">Loading dogs…</p>}
        {state?.kind === "error" && <LoadError onRetry={retry} />}
        {state?.kind === "noDogs" && <NoDogs />}
        {state?.kind === "questions" && <HomeQuestions initial={null} onDone={saveAnswers} />}
        {(state?.kind === "list" || state?.kind === "noMatches") && (
          <>
            <MyHomeBar answers={answers} onClear={clear} />
            {state.kind === "list" ? (
              <>
                <p className="px-4 pb-1 pt-3 text-sm text-muted">
                  <strong className="text-ink">
                    {state.result.fits.length} of {state.total} dogs fit.
                  </strong>{" "}
                  Newest updates first.
                </p>
                <ul aria-label="Dogs">
                  {state.result.fits.map(({ dog, labels }) => (
                    <DogRow key={dog.id} dog={dog} labels={labels} />
                  ))}
                </ul>
              </>
            ) : (
              // S3-AC5: a message instead of an empty list. Different from "no dogs" (AC13).
              <p role="status" className="px-4 py-8 text-center">
                No dogs match your home right now. Try changing your answers.
              </p>
            )}
            {/* AC11. Opened automatically when nothing matches, since it's the useful part then. */}
            <HiddenDogs hidden={state.result.hidden} open={state.kind === "noMatches"} />
          </>
        )}
      </main>
      {undoable && <UndoToast onUndo={undo} onTimeout={hideUndo} />}
    </>
  );
}

// S3-AC13: different from "No dogs match your home" on purpose. Changing answers won't help here.
function NoDogs() {
  return (
    <p role="status" className="px-4 py-10 text-center">
      No dogs need a foster right now. Check back soon.
    </p>
  );
}

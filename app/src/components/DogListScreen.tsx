"use client";
// The main screen (mockup 3). Which state it shows is decided by pickListState, following
// design/flow.md: load error -> no dogs -> first-visit questions -> no matches -> list.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use, useCallback, useState } from "react";
import { browser } from "react-dom";
import { clearAnswers, saveAnswers, useHomeAnswers } from "@/lib/homeStore";
import { pickListState, type DogsLoad } from "@/lib/listState";
import { useProfile } from "@/lib/profile";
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
  // The sign-in session lives in this browser, so the server can't see who's asking. This renders
  // the screen only in the browser; the server sends the <Suspense> fallback instead.
  use(browser("The sign-in session is saved in this browser."));

  // Dogs and home answers both come from Supabase (only the rows RLS lets this user see).
  // Answers are always the latest saved, even after visiting another page (AC10).
  const dogs = useDogs();
  const home = useHomeAnswers();
  const answers = home.answers;
  const staff = useProfile().profile?.role === "staff"; // S1-AC4: add controls only for staff

  // ?fail=1 makes the first load fail on purpose, to show the error state (S3-AC12).
  const [failOnPurpose, setFailOnPurpose] = useState(useSearchParams().get("fail") === "1");

  let load: DogsLoad = failOnPurpose ? { status: "error" } : dogs.load;
  // The list needs the answers too: wait for them, and treat a failed load like the dogs failing.
  if (load.status === "loaded" && home.status !== "loaded") {
    load = home.status === "error" ? { status: "error" } : { status: "loading" };
  }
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

  // S3-AC14: Undo puts the same answers back (the list re-filters because the answers changed).
  function undo() {
    if (undoable) saveAnswers(undoable);
    setUndoable(null);
  }

  function retry() {
    setFailOnPurpose(false);
    dogs.retry();
    if (home.status === "error") home.retry();
  }

  return (
    <>
      <header className="flex items-start justify-between gap-3 bg-accent px-4 pb-3.5 pt-4 text-white">
        <div>
          <h1 className="text-lg font-bold">Dogs that fit your home</h1>
          <p className="text-sm">Find a foster dog that fits your life.</p>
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
        {home.saveFailed && (
          <p role="alert" className="mx-4 mt-4 rounded-xl bg-[#fdecec] px-4 py-3 text-sm text-no">
            We couldn&apos;t save your answers. Check your connection and try again.
          </p>
        )}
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
      {/* If Clear didn't reach the database, the answers are back, so don't offer Undo. */}
      {undoable && !home.saveFailed && <UndoToast onUndo={undo} onTimeout={hideUndo} />}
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

// Decides which main-screen state to show, in the order design/flow.md draws it:
// did the dogs load? -> are there any dogs? -> are answers saved? -> any matches?
import { loadDogs } from "./dogStore";
import { matchDogs, newestFirst, type MatchResult } from "./match";
import type { Dog, HomeAnswers } from "./types";

export type DogsLoad =
  | { status: "loading" }
  | { status: "error" }
  | { status: "loaded"; dogs: Dog[] };

export type ListState =
  | { kind: "loading" }
  | { kind: "error" } // AC12
  | { kind: "noDogs" } // AC13
  | { kind: "questions" } // AC9
  | { kind: "noMatches"; result: MatchResult; total: number } // AC5 (+ AC11 hidden list)
  | { kind: "list"; result: MatchResult; total: number }; // AC1-4, AC7, AC10, AC11

/** Loads the dogs and reports the outcome instead of throwing, for the screens to show. */
export function tryLoadDogs(simulateFailure = false): DogsLoad {
  try {
    return { status: "loaded", dogs: loadDogs({ simulateFailure }) };
  } catch {
    return { status: "error" };
  }
}

type Options = {
  /**
   * True right after the foster taps Clear. flow.md then shows every dog with an empty
   * "My home" bar, not the questions, even though no answers are saved (AC6).
   */
  justCleared?: boolean;
};

export function pickListState(
  load: DogsLoad,
  answers: HomeAnswers | null,
  { justCleared = false }: Options = {},
): ListState {
  if (load.status === "loading") return { kind: "loading" };
  // Loading problems come first, so a foster is never asked about their home for nothing.
  if (load.status === "error") return { kind: "error" };
  if (load.dogs.length === 0) return { kind: "noDogs" };
  if (answers === null && !justCleared) return { kind: "questions" };

  const result = matchDogs(newestFirst(load.dogs), answers);
  const total = load.dogs.length;
  return result.fits.length === 0
    ? { kind: "noMatches", result, total }
    : { kind: "list", result, total };
}

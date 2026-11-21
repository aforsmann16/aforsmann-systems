// S3's matching rules: which dogs fit a foster's home, which are hidden, and why.
// Each rule cites its acceptance criterion (AC numbers from design/flow.md).
import { ENERGY_LEVELS, type Dog, type EnergyLevel, type HomeAnswers } from "./types";

export type FitLabel = "Cat compatibility unknown" | "Child compatibility unknown" | "Space needs unknown";

/** Why a dog was hidden: the dog's detail, and the foster's answer it clashed with. */
export type HideReason = { detail: string; answer: string };

export type FittingDog = { dog: Dog; labels: FitLabel[] };
export type HiddenDog = { dog: Dog; reasons: HideReason[] };
export type MatchResult = { fits: FittingDog[]; hidden: HiddenDog[] };

/**
 * Splits dogs into those that fit the foster's answers and those that are hidden.
 * With no answers (null), every dog fits and nothing is labelled (AC6: cleared answers).
 * Dogs keep the order they were given in.
 */
export function matchDogs(dogs: Dog[], answers: HomeAnswers | null): MatchResult {
  const fits: FittingDog[] = [];
  const hidden: HiddenDog[] = [];

  for (const dog of dogs) {
    const reasons: HideReason[] = [];
    const labels: FitLabel[] = [];

    // Skipped (or "No") answers never filter or label anything (AC8).
    if (answers?.hasCats === "Yes") {
      if (dog.catCompatibility === "Not good with cats") {
        reasons.push({ detail: "Not good with cats", answer: "you have cats" }); // AC1
      } else if (dog.catCompatibility === "Unknown") {
        labels.push("Cat compatibility unknown"); // AC2
      }
    }

    // Added after usability test 1: the same rules as cats.
    if (answers?.hasChildren === "Yes") {
      if (dog.childCompatibility === "Not good with children") {
        reasons.push({ detail: "Not good with children", answer: "you have children" });
      } else if (dog.childCompatibility === "Unknown") {
        labels.push("Child compatibility unknown");
      }
    }

    if (answers?.livesInApartment === "Yes") {
      if (dog.spaceNeeds === "Needs a house or yard") {
        reasons.push({ detail: "Needs a house or yard", answer: "you live in an apartment" }); // AC3
      } else if (dog.spaceNeeds === "Unknown") {
        labels.push("Space needs unknown"); // AC7
      }
    }

    if (answers && answers.maxExercise !== "Skipped") {
      if (energyRank(dog.energyLevel) > energyRank(answers.maxExercise)) {
        reasons.push({
          detail: `${dog.energyLevel} energy`,
          answer: `you can give ${answers.maxExercise} exercise`,
        }); // AC4
      }
    }

    if (reasons.length > 0) hidden.push({ dog, reasons }); // AC11
    else fits.push({ dog, labels });
  }

  return { fits, hidden };
}

/** Low = 0, Medium = 1, High = 2, so energy levels can be compared. */
function energyRank(level: EnergyLevel): number {
  return ENERGY_LEVELS.indexOf(level);
}

/** Newest "Last updated" first, as in mockup 3. Ties are broken by name. Doesn't change the input. */
export function newestFirst(dogs: Dog[]): Dog[] {
  return [...dogs].sort(
    (a, b) => b.lastUpdated.localeCompare(a.lastUpdated) || a.name.localeCompare(b.name),
  );
}

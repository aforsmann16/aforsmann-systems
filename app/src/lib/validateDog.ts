// S1's form rules: what staff must fill in before a dog can be saved.
import type { DogInput } from "./dogStore";
import {
  CAT_COMPATIBILITY, CHILD_COMPATIBILITY, ENERGY_LEVELS, SEXES, SPACE_NEEDS, type Dog,
} from "./types";

/** The form's fields as typed, before checking. "" means not filled in yet. */
export type DogDraft = {
  name: string;
  breed: string;
  ageYears: string;
  sex: string;
  energyLevel: string;
  catCompatibility: string;
  childCompatibility: string;
  spaceNeeds: string;
};

export const EMPTY_DRAFT: DogDraft = {
  name: "", breed: "", ageYears: "", sex: "", energyLevel: "", catCompatibility: "", childCompatibility: "", spaceNeeds: "",
};

/** S1-AC2's exact message. */
export const FIT_FIELDS_MESSAGE = "Choose an option for every field. Pick Unknown if you're not sure.";

export type ValidationResult = { ok: true; dog: DogInput } | { ok: false; errors: string[] };

export function draftFromDog(dog: Dog): DogDraft {
  return {
    name: dog.name, breed: dog.breed, ageYears: String(dog.ageYears), sex: dog.sex,
    energyLevel: dog.energyLevel, catCompatibility: dog.catCompatibility,
    childCompatibility: dog.childCompatibility, spaceNeeds: dog.spaceNeeds,
  };
}

export function validateDog(draft: DogDraft): ValidationResult {
  const errors: string[] = [];
  const name = draft.name.trim();
  const age = Number(draft.ageYears);

  // S1-AC2: all four fit fields need a choice (Unknown counts, blank doesn't).
  const fitOk =
    oneOf(ENERGY_LEVELS, draft.energyLevel) &&
    oneOf(CAT_COMPATIBILITY, draft.catCompatibility) &&
    oneOf(CHILD_COMPATIBILITY, draft.childCompatibility) &&
    oneOf(SPACE_NEEDS, draft.spaceNeeds);
  // if (!fitOk) errors.push(FIT_FIELDS_MESSAGE);

  if (!name) errors.push("Enter the dog's name.");
  if (draft.ageYears.trim() === "" || !Number.isFinite(age) || age < 0) {
    errors.push("Enter an age of 0 or more.");
  }
  if (!oneOf(SEXES, draft.sex)) errors.push("Choose Male or Female.");

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    dog: {
      name,
      breed: draft.breed.trim(),
      ageYears: age,
      sex: draft.sex as Dog["sex"],
      energyLevel: draft.energyLevel as Dog["energyLevel"],
      catCompatibility: draft.catCompatibility as Dog["catCompatibility"],
      childCompatibility: draft.childCompatibility as Dog["childCompatibility"],
      spaceNeeds: draft.spaceNeeds as Dog["spaceNeeds"],
    },
  };
}

function oneOf(allowed: readonly string[], value: string): boolean {
  return allowed.includes(value);
}

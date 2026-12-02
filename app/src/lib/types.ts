// Data shapes for Foster Match v1. Source: the "Data" section of specs/v1-spec.md.
// Each list of allowed values is written once here and reused by the types, forms, and tests.

export const ENERGY_LEVELS = ["Low", "Medium", "High"] as const;
export const CAT_COMPATIBILITY = ["Good with cats", "Not good with cats", "Unknown"] as const;
export const CHILD_COMPATIBILITY = ["Good with children", "Not good with children", "Unknown"] as const;
export const SPACE_NEEDS = ["Fine in an apartment", "Needs a house or yard", "Unknown"] as const;
export const SEXES = ["Male", "Female"] as const;

export type EnergyLevel = (typeof ENERGY_LEVELS)[number];
export type CatCompatibility = (typeof CAT_COMPATIBILITY)[number];
export type ChildCompatibility = (typeof CHILD_COMPATIBILITY)[number];
export type SpaceNeeds = (typeof SPACE_NEEDS)[number];
export type Sex = (typeof SEXES)[number];

/** One shelter dog (S1, S2, S3). energyLevel has no Unknown option: S1 requires a choice. */
export type Dog = {
  id: string;
  name: string;
  breed: string;
  ageYears: number;
  sex: Sex;
  energyLevel: EnergyLevel;
  catCompatibility: CatCompatibility;
  /** Added after usability test 1 (an assumption; see user-stories.md decisions). */
  childCompatibility: ChildCompatibility;
  spaceNeeds: SpaceNeeds;
  /** Date of the last save, as "YYYY-MM-DD". Set by the system, never typed by staff. */
  lastUpdated: string;
};

export const YES_NO_SKIPPED = ["Yes", "No", "Skipped"] as const;
export const MAX_EXERCISE = ["Low", "Medium", "High", "Skipped"] as const;

export type YesNoSkipped = (typeof YES_NO_SKIPPED)[number];
export type MaxExercise = (typeof MAX_EXERCISE)[number];

/** A foster's answers about their home (S3). One set per user, saved in Supabase (home_answers). */
export type HomeAnswers = {
  hasCats: YesNoSkipped;
  hasChildren: YesNoSkipped;
  livesInApartment: YesNoSkipped;
  maxExercise: MaxExercise;
};

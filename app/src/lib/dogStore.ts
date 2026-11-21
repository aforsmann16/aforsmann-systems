// Reads and writes dogs in the browser's localStorage (v1 has no database; see v1-spec.md "Data").
// Screens call these functions instead of touching localStorage, so Lab 6 can swap in Supabase here.
import { SAMPLE_DOGS } from "./sampleDogs";
import { readStored, STORAGE_UNAVAILABLE, writeStored } from "./storage";
import {
  CAT_COMPATIBILITY, CHILD_COMPATIBILITY, ENERGY_LEVELS, SEXES, SPACE_NEEDS, type Dog,
} from "./types";

export const DOGS_KEY = "fosterMatch.dogs";

/** Thrown when the dog list can't be loaded. Screens show the S3-AC12 error state for it. */
export class DogLoadError extends Error {
  constructor(message = "The dog list could not be loaded.") {
    super(message);
    this.name = "DogLoadError";
  }
}

/** A dog as staff type it in: everything except the fields the system sets. */
export type DogInput = Omit<Dog, "id" | "lastUpdated"> & { id?: string };

type LoadOptions = {
  /** Fails on purpose, so the error state can be seen in the running app (`?fail=1`). */
  simulateFailure?: boolean;
};

/**
 * Loads every dog. Throws DogLoadError if storage can't be read or holds damaged data.
 */
export function loadDogs({ simulateFailure = false }: LoadOptions = {}): Dog[] {
  if (simulateFailure) throw new DogLoadError("Simulated load failure (?fail=1).");
  return parseDogs(readStored(DOGS_KEY));
}

/**
 * Turns the saved text into dogs. Nothing saved yet (a brand-new browser) means the sample dogs;
 * they're stored for real the first time staff save a dog. Doesn't write anything itself.
 */
export function parseDogs(raw: string | null): Dog[] {
  // For example, the browser blocks storage for this site.
  if (raw === STORAGE_UNAVAILABLE) throw new DogLoadError();
  if (raw === null) return [...SAMPLE_DOGS];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new DogLoadError("Saved dog data is damaged.");
  }
  if (!Array.isArray(parsed)) throw new DogLoadError("Saved dog data is damaged.");
  const dogs = parsed.map(withChildDefault);
  if (!dogs.every(isDog)) throw new DogLoadError("Saved dog data is damaged.");
  return dogs;
}

/** Finds one dog by id, or returns undefined if there's no such dog. */
export function getDog(id: string, options?: LoadOptions): Dog | undefined {
  return loadDogs(options).find((dog) => dog.id === id);
}

/**
 * Saves a new dog (no id) or replaces an existing one (same id).
 * Sets lastUpdated to today on every save (S1-AC3) and returns the saved dog.
 */
export function saveDog(input: DogInput, today: Date = new Date()): Dog {
  const dogs = loadDogs();
  const dog: Dog = {
    ...input,
    id: input.id ?? crypto.randomUUID(),
    lastUpdated: toISODate(today),
  };
  const index = dogs.findIndex((d) => d.id === dog.id);
  if (index === -1) dogs.push(dog);
  else dogs[index] = dog;
  writeDogs(dogs);
  return dog;
}

/** Formats a date as "YYYY-MM-DD" using the browser's local calendar day, not UTC. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function writeDogs(dogs: Dog[]) {
  writeStored(DOGS_KEY, JSON.stringify(dogs));
}

/**
 * Dogs saved before the children question existed have no childCompatibility. Nobody has recorded
 * it yet, so it's Unknown (they stay in the list with a label, per S3).
 */
function withChildDefault(value: unknown): unknown {
  if (typeof value !== "object" || value === null || "childCompatibility" in value) return value;
  return { ...value, childCompatibility: "Unknown" };
}

function isDog(value: unknown): value is Dog {
  if (typeof value !== "object" || value === null) return false;
  const d = value as Record<string, unknown>;
  return (
    typeof d.id === "string" &&
    typeof d.name === "string" &&
    typeof d.breed === "string" &&
    typeof d.ageYears === "number" &&
    typeof d.lastUpdated === "string" &&
    (SEXES as readonly unknown[]).includes(d.sex) &&
    (ENERGY_LEVELS as readonly unknown[]).includes(d.energyLevel) &&
    (CAT_COMPATIBILITY as readonly unknown[]).includes(d.catCompatibility) &&
    (CHILD_COMPATIBILITY as readonly unknown[]).includes(d.childCompatibility) &&
    (SPACE_NEEDS as readonly unknown[]).includes(d.spaceNeeds)
  );
}

// Dog data helpers that don't talk to the network: errors, the shape of a dog as staff type it,
// and converting between a database row (snake_case) and the app's Dog (camelCase).
// The Supabase calls themselves are in db.ts.
import {
  CAT_COMPATIBILITY, CHILD_COMPATIBILITY, ENERGY_LEVELS, SEXES, SPACE_NEEDS, type Dog,
} from "./types";

/** Thrown when the dog list can't be loaded. Screens show the S3-AC12 error state for it. */
export class DogLoadError extends Error {
  constructor(message = "The dog list could not be loaded.") {
    super(message);
    this.name = "DogLoadError";
  }
}

/** Thrown when a dog can't be saved (no connection, or RLS didn't allow it). */
export class DogSaveError extends Error {
  constructor(message = "The dog could not be saved.") {
    super(message);
    this.name = "DogSaveError";
  }
}

/** A dog as staff type it in: everything except the fields the system sets. */
export type DogInput = Omit<Dog, "id" | "lastUpdated"> & { id?: string };

/** One row of the dogs table, as Supabase returns it (see architecture/schema.sql). */
export type DogRow = {
  id: string;
  user_id: string;
  shelter_id: string;
  name: string;
  breed: string | null;
  age_years: number;
  sex: string;
  energy_level: string;
  cat_compatibility: string;
  child_compatibility: string;
  space_needs: string;
  last_updated: string; // a timestamp, e.g. "2026-11-17T00:00:00+00:00"
  created_at: string;
};

/** Turns a database row into a Dog. Throws DogLoadError if a value isn't one the spec allows. */
export function dogFromRow(row: DogRow): Dog {
  const dog = {
    id: row.id,
    name: row.name,
    breed: row.breed ?? "",
    ageYears: row.age_years,
    sex: row.sex,
    energyLevel: row.energy_level,
    catCompatibility: row.cat_compatibility,
    childCompatibility: row.child_compatibility,
    spaceNeeds: row.space_needs,
    // The database stores the exact moment of the save. The app shows the day it was in the
    // browser's own time zone, so a 5pm save in Spokane isn't shown as tomorrow (UTC).
    lastUpdated: toISODate(new Date(row.last_updated)),
  };
  if (!isDog(dog)) throw new DogLoadError("A dog in the database has a value the app doesn't know.");
  return dog;
}

/**
 * The columns staff can set, ready to send to Supabase. The database fills in id, created_at and
 * last_updated itself (schema.sql's default and trigger), so S1-AC3's date is always the server's.
 */
export function dogToRow(input: DogInput) {
  return {
    name: input.name,
    breed: input.breed.trim() === "" ? null : input.breed,
    age_years: input.ageYears,
    sex: input.sex,
    energy_level: input.energyLevel,
    cat_compatibility: input.catCompatibility,
    child_compatibility: input.childCompatibility,
    space_needs: input.spaceNeeds,
  };
}

/** Formats a date as "YYYY-MM-DD" using the browser's local calendar day, not UTC. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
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
    !d.lastUpdated.includes("NaN") &&
    (SEXES as readonly unknown[]).includes(d.sex) &&
    (ENERGY_LEVELS as readonly unknown[]).includes(d.energyLevel) &&
    (CAT_COMPATIBILITY as readonly unknown[]).includes(d.catCompatibility) &&
    (CHILD_COMPATIBILITY as readonly unknown[]).includes(d.childCompatibility) &&
    (SPACE_NEEDS as readonly unknown[]).includes(d.spaceNeeds)
  );
}

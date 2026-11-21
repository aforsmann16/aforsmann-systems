import { describe, expect, it } from "vitest";
import { SAMPLE_DOGS } from "./sampleDogs";
import { CAT_COMPATIBILITY, CHILD_COMPATIBILITY, ENERGY_LEVELS, SEXES, SPACE_NEEDS } from "./types";

// v1-spec.md, "Sample data": the eight dogs together cover every Good, Not good, and Unknown
// value, so every S3 rule can be seen working.
describe("sample dogs", () => {
  it("has the eight dogs from the mockups", () => {
    expect(SAMPLE_DOGS.map((d) => d.name)).toEqual([
      "Daisy", "Moose", "Toby", "Biscuit", "Olive", "Juniper", "Pepper", "Rocket",
    ]);
  });

  it("gives every dog a unique id", () => {
    const ids = SAMPLE_DOGS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each([
    ["energyLevel", ENERGY_LEVELS],
    ["catCompatibility", CAT_COMPATIBILITY],
    ["childCompatibility", CHILD_COMPATIBILITY],
    ["spaceNeeds", SPACE_NEEDS],
    ["sex", SEXES],
  ] as const)("uses every allowed %s value at least once", (field, allowed) => {
    const used = new Set(SAMPLE_DOGS.map((d) => d[field]));
    expect([...used].sort()).toEqual([...allowed].sort());
  });

  it("has a name, an age of 0 or more, and a YYYY-MM-DD date for every dog", () => {
    for (const dog of SAMPLE_DOGS) {
      expect(dog.name.length).toBeGreaterThan(0);
      expect(dog.ageYears).toBeGreaterThanOrEqual(0);
      expect(dog.lastUpdated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

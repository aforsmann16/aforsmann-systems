import { describe, expect, it } from "vitest";
import { DogLoadError, dogFromRow, dogToRow, toISODate, type DogInput, type DogRow } from "./dogStore";

const row: DogRow = {
  id: "abc", user_id: "u1", shelter_id: "s1", name: "Daisy", breed: "Chihuahua mix", age_years: 9,
  sex: "Female", energy_level: "Low", cat_compatibility: "Unknown",
  child_compatibility: "Not good with children", space_needs: "Fine in an apartment",
  last_updated: new Date(2026, 10, 17, 9, 30).toISOString(), created_at: "2026-11-01T00:00:00Z",
};

const input: DogInput = {
  name: "Waffles", breed: "Poodle mix", ageYears: 4, sex: "Female",
  energyLevel: "Medium", catCompatibility: "Unknown", childCompatibility: "Unknown", spaceNeeds: "Fine in an apartment",
};

describe("dogFromRow", () => {
  it("turns a database row into the app's Dog", () => {
    expect(dogFromRow(row)).toEqual({
      id: "abc", name: "Daisy", breed: "Chihuahua mix", ageYears: 9, sex: "Female",
      energyLevel: "Low", catCompatibility: "Unknown", childCompatibility: "Not good with children",
      spaceNeeds: "Fine in an apartment", lastUpdated: "2026-11-17",
    });
  });

  // S1-AC3: Last updated is the day of the save in the browser's own time zone.
  it("shows Last updated as the local calendar day, not the UTC one", () => {
    const lateEvening = new Date(2026, 11, 1, 23, 30); // 1 Dec, 11:30pm local
    expect(dogFromRow({ ...row, last_updated: lateEvening.toISOString() }).lastUpdated).toBe("2026-12-01");
  });

  it("shows a missing breed as blank", () => {
    expect(dogFromRow({ ...row, breed: null }).breed).toBe("");
  });

  // S3-AC12: a value the spec doesn't allow means the list can't be shown safely.
  it("fails when a row has a value the spec doesn't allow", () => {
    expect(() => dogFromRow({ ...row, cat_compatibility: "Maybe" })).toThrow(DogLoadError);
  });
});

describe("dogToRow", () => {
  it("sends only the columns staff set, in the database's column names", () => {
    expect(dogToRow(input)).toEqual({
      name: "Waffles", breed: "Poodle mix", age_years: 4, sex: "Female", energy_level: "Medium",
      cat_compatibility: "Unknown", child_compatibility: "Unknown", space_needs: "Fine in an apartment",
    });
  });

  it("saves a blank breed as null (breed is optional)", () => {
    expect(dogToRow({ ...input, breed: "" }).breed).toBeNull();
  });
});

describe("toISODate", () => {
  it("uses the local calendar day with zero-padded month and day", () => {
    expect(toISODate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

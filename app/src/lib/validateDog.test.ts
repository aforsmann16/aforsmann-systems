import { describe, expect, it } from "vitest";
import { SAMPLE_DOGS } from "./sampleDogs";
import { draftFromDog, EMPTY_DRAFT, FIT_FIELDS_MESSAGE, validateDog, type DogDraft } from "./validateDog";

const complete: DogDraft = {
  name: " Waffles ", breed: "Poodle mix", ageYears: "4", sex: "Female",
  energyLevel: "Medium", catCompatibility: "Unknown", childCompatibility: "Unknown", spaceNeeds: "Fine in an apartment",
};

describe("validateDog", () => {
  // S1-AC1: all four fit fields filled (Unknown is a valid choice) -> can be saved.
  it("accepts a complete dog and tidies the text", () => {
    expect(validateDog(complete)).toEqual({
      ok: true,
      dog: {
        name: "Waffles", breed: "Poodle mix", ageYears: 4, sex: "Female",
        energyLevel: "Medium", catCompatibility: "Unknown", childCompatibility: "Unknown", spaceNeeds: "Fine in an apartment",
      },
    });
  });

  // S1-AC2
  it.each(["energyLevel", "catCompatibility", "childCompatibility", "spaceNeeds"] as const)(
    "refuses to save when %s is blank, with S1's message",
    (field) => {
      const result = validateDog({ ...complete, [field]: "" });
      expect(result).toEqual({ ok: false, errors: [FIT_FIELDS_MESSAGE] });
    },
  );

  it("shows S1's message only once when all four are blank", () => {
    const result = validateDog({ ...complete, energyLevel: "", catCompatibility: "", childCompatibility: "", spaceNeeds: "" });
    expect(result.ok === false && result.errors.filter((e) => e === FIT_FIELDS_MESSAGE)).toHaveLength(1);
  });

  it("requires a name, an age of 0 or more, and a sex", () => {
    const result = validateDog({ ...complete, name: "  ", ageYears: "-1", sex: "" });
    expect(result).toEqual({
      ok: false,
      errors: ["Enter the dog's name.", "Enter an age of 0 or more.", "Choose Male or Female."],
    });
    expect(validateDog({ ...complete, ageYears: "" }).ok).toBe(false);
    expect(validateDog({ ...complete, ageYears: "0" }).ok).toBe(true);
  });

  it("accepts a blank breed", () => {
    expect(validateDog({ ...complete, breed: "" }).ok).toBe(true);
  });

  it("starts empty, with no fit choice made for staff", () => {
    const result = validateDog(EMPTY_DRAFT);
    expect(result.ok === false && result.errors[0]).toBe(FIT_FIELDS_MESSAGE);
  });

  it("round-trips an existing dog for editing", () => {
    const daisy = SAMPLE_DOGS[0];
    const result = validateDog(draftFromDog(daisy));
    expect(result.ok && result.dog).toMatchObject({ name: "Daisy", catCompatibility: "Unknown" });
  });
});

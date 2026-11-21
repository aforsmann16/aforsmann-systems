import { describe, expect, it, vi } from "vitest";
import { DOGS_KEY, DogLoadError, getDog, loadDogs, saveDog, toISODate, type DogInput } from "./dogStore";
import { SAMPLE_DOGS } from "./sampleDogs";

const newDog: DogInput = {
  name: "Waffles", breed: "Poodle mix", ageYears: 4, sex: "Female",
  energyLevel: "Medium", catCompatibility: "Unknown", childCompatibility: "Unknown", spaceNeeds: "Fine in an apartment",
};

describe("loadDogs", () => {
  it("starts a brand-new browser with the eight sample dogs, without writing anything", () => {
    expect(loadDogs()).toEqual(SAMPLE_DOGS);
    expect(localStorage.getItem(DOGS_KEY)).toBeNull();
  });

  it("returns an empty list when the shelter has no dogs (not an error)", () => {
    localStorage.setItem(DOGS_KEY, "[]");
    expect(loadDogs()).toEqual([]);
  });

  // S3-AC12: these are the "fails to load" cases the error state is for.
  it("fails when the saved data is damaged", () => {
    localStorage.setItem(DOGS_KEY, "{not json");
    expect(() => loadDogs()).toThrow(DogLoadError);
  });

  it("fails when a saved dog has a value the spec doesn't allow", () => {
    localStorage.setItem(DOGS_KEY, JSON.stringify([{ ...SAMPLE_DOGS[0], catCompatibility: "Maybe" }]));
    expect(() => loadDogs()).toThrow(DogLoadError);
  });

  it("fails when the browser blocks storage", () => {
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(() => loadDogs()).toThrow(DogLoadError);
    spy.mockRestore();
  });

  it("fails on purpose when asked to (the ?fail=1 demo)", () => {
    expect(() => loadDogs({ simulateFailure: true })).toThrow(DogLoadError);
  });
});

describe("saveDog", () => {
  const today = new Date(2026, 10, 19); // 19 Nov 2026 (months count from 0)

  // S1-AC1: the saved dog is stored with the others, so it shows in the dog list.
  it("adds a new dog with a new id, keeping the sample dogs", () => {
    const saved = saveDog(newDog, today);
    expect(JSON.parse(localStorage.getItem(DOGS_KEY)!)).toHaveLength(SAMPLE_DOGS.length + 1);
    expect(saved.id).toBeTruthy();
    expect(loadDogs()).toHaveLength(SAMPLE_DOGS.length + 1);
    expect(getDog(saved.id)).toEqual(saved);
  });

  // S1-AC3: every save records today's date as Last updated.
  it("sets Last updated to today on a new dog", () => {
    expect(saveDog(newDog, today).lastUpdated).toBe("2026-11-19");
  });

  it("replaces an existing dog's details and moves Last updated to today", () => {
    const daisy = getDog("daisy")!;
    expect(daisy.lastUpdated).toBe("2026-11-17");
    saveDog({ ...daisy, catCompatibility: "Good with cats" }, today);

    const updated = getDog("daisy")!;
    expect(updated.catCompatibility).toBe("Good with cats");
    expect(updated.lastUpdated).toBe("2026-11-19");
    expect(loadDogs()).toHaveLength(SAMPLE_DOGS.length);
  });
});

describe("toISODate", () => {
  it("uses the local calendar day with zero-padded month and day", () => {
    expect(toISODate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("treats dogs saved before the children field existed as Unknown, instead of failing", () => {
    const oldDaisy: Record<string, unknown> = { ...SAMPLE_DOGS[0] };
    delete oldDaisy.childCompatibility;
    localStorage.setItem(DOGS_KEY, JSON.stringify([oldDaisy]));
    expect(loadDogs()).toEqual([{ ...SAMPLE_DOGS[0], childCompatibility: "Unknown" }]);
  });
});

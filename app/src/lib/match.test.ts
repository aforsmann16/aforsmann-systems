import { describe, expect, it } from "vitest";
import { matchDogs, newestFirst } from "./match";
import { SAMPLE_DOGS } from "./sampleDogs";
import type { HomeAnswers } from "./types";

const skippedAll: HomeAnswers = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" };
const names = (list: { dog: { name: string } }[]) => list.map((x) => x.dog.name).sort();
const fitOf = (answers: HomeAnswers | null, name: string) =>
  matchDogs(SAMPLE_DOGS, answers).fits.find((f) => f.dog.name === name);
const hiddenOf = (answers: HomeAnswers | null, name: string) =>
  matchDogs(SAMPLE_DOGS, answers).hidden.find((h) => h.dog.name === name);

describe("matchDogs", () => {
  it("reproduces mockup 3: has cats + apartment + Medium gives 4 of 8", () => {
    const result = matchDogs(SAMPLE_DOGS, { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" });
    expect(names(result.fits)).toEqual(["Biscuit", "Daisy", "Moose", "Toby"]);
    expect(names(result.hidden)).toEqual(["Juniper", "Olive", "Pepper", "Rocket"]);
  });

  // AC1
  it("hides dogs marked Not good with cats when the foster has cats", () => {
    const result = matchDogs(SAMPLE_DOGS, { ...skippedAll, hasCats: "Yes" });
    expect(names(result.hidden)).toEqual(["Olive", "Pepper", "Rocket"]);
  });

  // AC2
  it("keeps Unknown-with-cats dogs when the foster has cats, labelled", () => {
    expect(fitOf({ ...skippedAll, hasCats: "Yes" }, "Daisy")?.labels).toEqual(["Cat compatibility unknown"]);
  });

  it("doesn't add the cat label when the foster has no cats", () => {
    expect(fitOf({ ...skippedAll, hasCats: "No" }, "Daisy")?.labels).toEqual([]);
  });

  // AC3
  it("hides dogs that need a house or yard when the foster lives in an apartment", () => {
    const result = matchDogs(SAMPLE_DOGS, { ...skippedAll, livesInApartment: "Yes" });
    expect(names(result.hidden)).toEqual(["Juniper", "Pepper", "Rocket"]);
  });

  // AC7
  it("keeps Unknown-space dogs when the foster lives in an apartment, labelled", () => {
    expect(fitOf({ ...skippedAll, livesInApartment: "Yes" }, "Toby")?.labels).toEqual(["Space needs unknown"]);
  });

  // AC4
  it.each([
    ["Low", ["Biscuit", "Juniper", "Pepper", "Rocket", "Toby"]],
    ["Medium", ["Juniper", "Pepper", "Rocket"]],
    ["High", []],
  ] as const)("with %s exercise, hides only dogs with a higher energy level", (level, expectedHidden) => {
    const result = matchDogs(SAMPLE_DOGS, { ...skippedAll, maxExercise: level });
    expect(names(result.hidden)).toEqual(expectedHidden);
  });

  // AC8
  it("filters nothing when every question is skipped", () => {
    const result = matchDogs(SAMPLE_DOGS, skippedAll);
    expect(result.fits).toHaveLength(8);
    expect(result.fits.every((f) => f.labels.length === 0)).toBe(true);
  });

  it("filters only on the questions that were answered", () => {
    const result = matchDogs(SAMPLE_DOGS, { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Skipped" });
    expect(names(result.hidden)).toEqual(["Juniper", "Pepper", "Rocket"]);
  });

  // AC6: cleared answers
  it("shows every dog with no labels when there are no answers", () => {
    const result = matchDogs(SAMPLE_DOGS, null);
    expect(result.fits).toHaveLength(8);
    expect(result.hidden).toHaveLength(0);
  });

  // AC11
  it("gives each hidden dog every answer that hid it", () => {
    const pepper = hiddenOf({ hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" }, "Pepper");
    expect(pepper?.reasons).toEqual([
      { detail: "Not good with cats", answer: "you have cats" },
      { detail: "Needs a house or yard", answer: "you live in an apartment" },
      { detail: "High energy", answer: "you can give Medium exercise" },
    ]);
  });

  it("hides every dog when the answers rule them all out (feeds AC5)", () => {
    const result = matchDogs(SAMPLE_DOGS, { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Low" });
    expect(names(result.fits)).toEqual(["Daisy", "Moose"]);
    const none = matchDogs(SAMPLE_DOGS.filter((d) => d.energyLevel === "High"), {
      ...skippedAll, maxExercise: "Low",
    });
    expect(none.fits).toHaveLength(0);
  });
});

describe("newestFirst", () => {
  it("orders by Last updated, newest first, as in mockup 3", () => {
    expect(newestFirst(SAMPLE_DOGS).slice(0, 4).map((d) => d.name)).toEqual(["Daisy", "Moose", "Toby", "Biscuit"]);
  });

  // Added after usability test 1 (user-stories.md S3).
  it("hides dogs marked Not good with children when the foster has children", () => {
    const result = matchDogs(SAMPLE_DOGS, { ...skippedAll, hasChildren: "Yes" });
    expect(result.hidden.map((h) => h.dog.name)).toEqual(["Daisy"]);
    expect(result.hidden[0].reasons).toEqual([{ detail: "Not good with children", answer: "you have children" }]);
  });

  it("keeps dogs with Unknown child compatibility and labels them", () => {
    expect(fitOf({ ...skippedAll, hasChildren: "Yes" }, "Toby")?.labels).toEqual(["Child compatibility unknown"]);
    expect(fitOf({ ...skippedAll, hasChildren: "No" }, "Toby")?.labels).toEqual([]);
    expect(fitOf({ ...skippedAll, hasChildren: "No" }, "Daisy")).toBeDefined();
  });

  it("combines children with the other answers", () => {
    const result = matchDogs(SAMPLE_DOGS, { hasCats: "Yes", hasChildren: "Yes", livesInApartment: "Yes", maxExercise: "Medium" });
    expect(result.fits.map((f) => f.dog.name)).toEqual(["Moose", "Toby", "Biscuit"]);
    expect(fitOf({ hasCats: "Yes", hasChildren: "Yes", livesInApartment: "Yes", maxExercise: "Medium" }, "Toby")?.labels)
      .toEqual(["Child compatibility unknown", "Space needs unknown"]);
  });
});

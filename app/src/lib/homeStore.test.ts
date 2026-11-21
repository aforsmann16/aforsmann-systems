import { describe, expect, it } from "vitest";
import { clearAnswers, HOME_KEY, loadAnswers, saveAnswers } from "./homeStore";
import type { HomeAnswers } from "./types";

const answers: HomeAnswers = { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" };

describe("home answers store", () => {
  it("has no answers in a brand-new browser", () => {
    expect(loadAnswers()).toBeNull();
  });

  // AC10: remembered on the next visit (localStorage outlives the page).
  it("remembers saved answers", () => {
    saveAnswers(answers);
    expect(loadAnswers()).toEqual(answers);
  });

  it("counts all-skipped answers as answered", () => {
    const skipped: HomeAnswers = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" };
    saveAnswers(skipped);
    expect(loadAnswers()).toEqual(skipped);
  });

  // AC6
  it("forgets the answers when cleared", () => {
    saveAnswers(answers);
    clearAnswers();
    expect(loadAnswers()).toBeNull();
  });

  it("treats damaged saved answers as no answers", () => {
    localStorage.setItem(HOME_KEY, '{"hasCats":"Sometimes"}');
    expect(loadAnswers()).toBeNull();
    localStorage.setItem(HOME_KEY, "not json");
    expect(loadAnswers()).toBeNull();
  });

  it("keeps answers saved before the children question existed, with children as Skipped", () => {
    localStorage.setItem(HOME_KEY, JSON.stringify({ hasCats: "Yes", livesInApartment: "Yes", maxExercise: "Medium" }));
    expect(loadAnswers()).toEqual({ hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" });
  });
});

import { describe, expect, it } from "vitest";
import { pickListState } from "./listState";
import { SAMPLE_DOGS } from "./sampleDogs";
import type { HomeAnswers } from "./types";

const loaded = { status: "loaded" as const, dogs: SAMPLE_DOGS };
const catsFlatMedium: HomeAnswers = { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" };

// One test per row of flow.md's "Every state the foster can end up in" table.
describe("pickListState", () => {
  it("shows loading while the dogs load", () => {
    expect(pickListState({ status: "loading" }, null).kind).toBe("loading");
  });

  // AC12
  it("shows the error state when loading fails, even with saved answers", () => {
    expect(pickListState({ status: "error" }, catsFlatMedium).kind).toBe("error");
  });

  // AC13
  it("shows 'no dogs' when the shelter has no dogs, not the no-matches state", () => {
    const empty = { status: "loaded" as const, dogs: [] };
    expect(pickListState(empty, catsFlatMedium).kind).toBe("noDogs");
    expect(pickListState(empty, null).kind).toBe("noDogs");
  });

  // AC9
  it("shows the questions on a first visit (dogs loaded, no saved answers)", () => {
    expect(pickListState(loaded, null).kind).toBe("questions");
  });

  // AC10
  it("shows the list with saved answers", () => {
    const state = pickListState(loaded, catsFlatMedium);
    expect(state.kind).toBe("list");
    if (state.kind === "list") {
      expect(state.result.fits).toHaveLength(4);
      expect(state.total).toBe(8);
      // Newest updates first, as in mockup 3
      expect(state.result.fits.map((f) => f.dog.name)).toEqual(["Daisy", "Moose", "Toby", "Biscuit"]);
    }
  });

  // AC5
  it("shows 'no matches' (with the hidden dogs) when the answers rule out every dog", () => {
    const highOnly = { status: "loaded" as const, dogs: SAMPLE_DOGS.filter((d) => d.energyLevel === "High") };
    const state = pickListState(highOnly, { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Low" });
    expect(state.kind).toBe("noMatches");
    if (state.kind === "noMatches") expect(state.result.hidden).toHaveLength(3);
  });

  // AC6
  it("shows every dog right after Clear, not the questions", () => {
    const state = pickListState(loaded, null, { justCleared: true });
    expect(state.kind).toBe("list");
    if (state.kind === "list") expect(state.result.fits).toHaveLength(8);
  });

  it("goes straight to the list when every question was skipped", () => {
    const skipped: HomeAnswers = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" };
    expect(pickListState(loaded, skipped).kind).toBe("list");
  });
});

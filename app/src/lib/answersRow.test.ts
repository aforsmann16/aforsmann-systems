import { describe, expect, it } from "vitest";
import { answersFromRow, answersToRow } from "./answersRow";

const row = { has_cats: "Yes", has_children: "Skipped", lives_in_apartment: "Yes", max_exercise: "Medium" };
const answers = { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" } as const;

describe("home answers rows", () => {
  it("turns a home_answers row into the app's answers", () => {
    expect(answersFromRow(row)).toEqual(answers);
  });

  it("turns answers back into the table's column names", () => {
    expect(answersToRow(answers)).toEqual(row);
  });

  it("fails on a value the spec doesn't allow", () => {
    expect(() => answersFromRow({ ...row, has_cats: "Sometimes" })).toThrow();
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HOME_KEY, loadAnswers, saveAnswers } from "@/lib/homeStore";
import { nav, setSearch } from "@/test/navigation";
import { HomeQuestions } from "./HomeQuestions";
import { QuestionsScreen } from "./QuestionsScreen";

const click = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

describe("S3: home questions", () => {
  // AC9
  it("shows the three questions one at a time, each with a reason for asking", async () => {
    render(<HomeQuestions initial={null} onDone={vi.fn()} />);

    expect(screen.getByText("Question 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Do you have cats at home?" })).toBeInTheDocument();
    expect(screen.getByText(/Some dogs chase or stress cats/)).toBeInTheDocument();
    expect(screen.queryByText("Do you live in an apartment?")).not.toBeInTheDocument();

    await click("Yes, I have cats");
    expect(screen.getByText("Question 2 of 3")).toBeInTheDocument();
    expect(screen.getByText(/need a house or a yard/)).toBeInTheDocument();

    await click("Yes, an apartment");
    expect(screen.getByText("Question 3 of 3")).toBeInTheDocument();
    expect(screen.getByText(/most common mismatch/)).toBeInTheDocument();
  });

  it("finishes with all three answers", async () => {
    const onDone = vi.fn();
    render(<HomeQuestions initial={null} onDone={onDone} />);
    await click("Yes, I have cats");
    await click("Yes, an apartment");
    await click(/^Medium/);
    expect(onDone).toHaveBeenCalledWith({ hasCats: "Yes", livesInApartment: "Yes", maxExercise: "Medium" });
  });

  // AC8 (the skip half; matchDogs tests show skipped answers don't filter)
  it("records a skipped question as Skipped", async () => {
    const onDone = vi.fn();
    render(<HomeQuestions initial={null} onDone={onDone} />);
    await click("Skip this question");
    await click("No, a house");
    await click("Skip this question");
    expect(onDone).toHaveBeenCalledWith({ hasCats: "Skipped", livesInApartment: "No", maxExercise: "Skipped" });
  });

  it("has Back on questions 2 and 3 but not on question 1, and keeps earlier answers", async () => {
    const onDone = vi.fn();
    render(<HomeQuestions initial={null} onDone={onDone} />);
    expect(screen.queryByRole("button", { name: "← Back" })).not.toBeInTheDocument();

    await click("No cats");
    await click("← Back");
    expect(screen.getByText("Question 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "No cats" })).toHaveAttribute("aria-pressed", "true");

    await click("Yes, I have cats"); // change the answer
    await click("Yes, an apartment");
    await click(/^High/);
    expect(onDone).toHaveBeenCalledWith({ hasCats: "Yes", livesInApartment: "Yes", maxExercise: "High" });
  });

  it("shows saved answers as selected when editing", () => {
    render(<HomeQuestions initial={{ hasCats: "No", livesInApartment: "Yes", maxExercise: "Low" }} onDone={vi.fn()} />);
    expect(screen.getByRole("button", { name: "No cats" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Yes, I have cats" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("/questions screen", () => {
  it("saves the answers in this browser and goes to the dog list", async () => {
    render(<QuestionsScreen />);
    await click("Yes, I have cats");
    await click("Yes, an apartment");
    await click(/^Medium/);
    expect(JSON.parse(localStorage.getItem(HOME_KEY)!)).toEqual({
      hasCats: "Yes", livesInApartment: "Yes", maxExercise: "Medium",
    });
    expect(nav.push).toHaveBeenCalledWith("/");
  });
});

describe("Change one answer (Nielsen #3 fix)", () => {
  it("opens only the chosen question, with the saved answer selected", () => {
    saveAnswers({ hasCats: "Yes", livesInApartment: "Yes", maxExercise: "Medium" });
    setSearch("only=apartment");
    render(<QuestionsScreen />);
    expect(screen.getByText("Change one answer")).toBeInTheDocument();
    expect(screen.queryByText(/Question \d of 3/)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Do you live in an apartment?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yes, an apartment" })).toHaveAttribute("aria-pressed", "true");
  });

  it("changes only that answer and goes back to the list", async () => {
    saveAnswers({ hasCats: "Yes", livesInApartment: "Yes", maxExercise: "Medium" });
    setSearch("only=apartment");
    render(<QuestionsScreen />);
    await click("No, a house");
    expect(loadAnswers()).toEqual({ hasCats: "Yes", livesInApartment: "No", maxExercise: "Medium" });
    expect(nav.push).toHaveBeenCalledWith("/");
  });

  it("goes back to the list without changes when the foster taps Back", async () => {
    saveAnswers({ hasCats: "Yes", livesInApartment: "Yes", maxExercise: "Medium" });
    setSearch("only=cats");
    render(<QuestionsScreen />);
    await click("← Back");
    expect(nav.push).toHaveBeenCalledWith("/");
    expect(loadAnswers()?.hasCats).toBe("Yes");
  });

  it("starts from question 1 for an unknown ?only value", () => {
    setSearch("only=garden");
    render(<QuestionsScreen />);
    expect(screen.getByText("Question 1 of 3")).toBeInTheDocument();
  });
});

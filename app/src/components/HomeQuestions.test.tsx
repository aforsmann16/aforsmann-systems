import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { backend } from "@/test/fakeBackend";
import { nav, setSearch } from "@/test/navigation";
import { HomeQuestions } from "./HomeQuestions";
import { QuestionsScreen } from "./QuestionsScreen";

const click = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

describe("S3: home questions", () => {
  // AC9
  it("shows the four questions one at a time, each with a reason for asking", async () => {
    render(<HomeQuestions initial={null} onDone={vi.fn()} />);

    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Do you have cats at home?" })).toBeInTheDocument();
    expect(screen.getByText(/Some dogs chase or stress cats/)).toBeInTheDocument();
    expect(screen.queryByText("Do you live in an apartment?")).not.toBeInTheDocument();

    await click("Yes, I have cats");
    expect(screen.getByText("Question 2 of 4")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Do you have children at home?" })).toBeInTheDocument();
    expect(screen.getByText(/nervous or rough around kids/)).toBeInTheDocument();

    await click("Yes, I have children");
    expect(screen.getByText("Question 3 of 4")).toBeInTheDocument();
    expect(screen.getByText(/need a house or a yard/)).toBeInTheDocument();

    await click("Yes, an apartment");
    expect(screen.getByText("Question 4 of 4")).toBeInTheDocument();
    expect(screen.getByText(/most common mismatch/)).toBeInTheDocument();
  });

  it("finishes with all four answers", async () => {
    const onDone = vi.fn();
    render(<HomeQuestions initial={null} onDone={onDone} />);
    await click("Yes, I have cats");
    await click("Yes, I have children");
    await click("Yes, an apartment");
    await click(/^Medium/);
    expect(onDone).toHaveBeenCalledWith({ hasCats: "Yes", hasChildren: "Yes", livesInApartment: "Yes", maxExercise: "Medium" });
  });

  // AC8 (the skip half; matchDogs tests show skipped answers don't filter)
  it("records a skipped question as Skipped", async () => {
    const onDone = vi.fn();
    render(<HomeQuestions initial={null} onDone={onDone} />);
    await click("Skip this question");
    await click("Skip this question");
    await click("No, a house");
    await click("Skip this question");
    expect(onDone).toHaveBeenCalledWith({ hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "No", maxExercise: "Skipped" });
  });

  it("has Back on every question but the first, and keeps earlier answers", async () => {
    const onDone = vi.fn();
    render(<HomeQuestions initial={null} onDone={onDone} />);
    expect(screen.queryByRole("button", { name: "← Back" })).not.toBeInTheDocument();

    await click("No cats");
    await click("← Back");
    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "No cats" })).toHaveAttribute("aria-pressed", "true");

    await click("Yes, I have cats"); // change the answer
    await click("No children");
    await click("Yes, an apartment");
    await click(/^High/);
    expect(onDone).toHaveBeenCalledWith({ hasCats: "Yes", hasChildren: "No", livesInApartment: "Yes", maxExercise: "High" });
  });

  it("shows saved answers as selected when editing", () => {
    render(<HomeQuestions initial={{ hasCats: "No", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Low" }} onDone={vi.fn()} />);
    expect(screen.getByRole("button", { name: "No cats" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Yes, I have cats" })).toHaveAttribute("aria-pressed", "false");
  });
});

describe("Children question (added after usability test 1)", () => {
  it("opens only the children question from its chip, and saves just that answer", async () => {
    backend.answers = { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" };
    setSearch("only=children");
    render(<QuestionsScreen />);
    await screen.findByText(/Question \d of 4|Change one answer/); // answers load first
    expect(screen.getByRole("heading", { name: "Do you have children at home?" })).toBeInTheDocument();
    await click("Yes, I have children");
    expect(backend.answers).toEqual({ hasCats: "Yes", hasChildren: "Yes", livesInApartment: "Yes", maxExercise: "Medium" });
  });
});

describe("/questions screen", () => {
  it("saves the answers to the account and goes to the dog list", async () => {
    render(<QuestionsScreen />);
    await screen.findByText(/Question \d of 4|Change one answer/); // answers load first
    await click("Yes, I have cats");
    await click("No children");
    await click("Yes, an apartment");
    await click(/^Medium/);
    expect(backend.answers).toEqual({
      hasCats: "Yes", hasChildren: "No", livesInApartment: "Yes", maxExercise: "Medium",
    });
    expect(nav.push).toHaveBeenCalledWith("/");
  });
});

describe("Change one answer (Nielsen #3 fix)", () => {
  it("opens only the chosen question, with the saved answer selected", async () => {
    backend.answers = { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" };
    setSearch("only=apartment");
    render(<QuestionsScreen />);
    await screen.findByText(/Question \d of 4|Change one answer/); // answers load first
    expect(screen.getByText("Change one answer")).toBeInTheDocument();
    expect(screen.queryByText(/Question \d of 4/)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Do you live in an apartment?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yes, an apartment" })).toHaveAttribute("aria-pressed", "true");
  });

  it("changes only that answer and goes back to the list", async () => {
    backend.answers = { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" };
    setSearch("only=apartment");
    render(<QuestionsScreen />);
    await screen.findByText(/Question \d of 4|Change one answer/); // answers load first
    await click("No, a house");
    expect(backend.answers).toEqual({ hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "No", maxExercise: "Medium" });
    expect(nav.push).toHaveBeenCalledWith("/");
  });

  it("goes back to the list without changes when the foster taps Back", async () => {
    backend.answers = { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" };
    setSearch("only=cats");
    render(<QuestionsScreen />);
    await screen.findByText(/Question \d of 4|Change one answer/); // answers load first
    await click("← Back");
    expect(nav.push).toHaveBeenCalledWith("/");
    expect(backend.answers?.hasCats).toBe("Yes");
  });

  it("starts from question 1 for an unknown ?only value", async () => {
    setSearch("only=garden");
    render(<QuestionsScreen />);
    await screen.findByText(/Question \d of 4|Change one answer/); // answers load first
    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
  });
});

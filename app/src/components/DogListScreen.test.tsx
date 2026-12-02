import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { saveAnswers } from "@/lib/homeStore";
import type { HomeAnswers } from "@/lib/types";
import { backend } from "@/test/fakeBackend";
import { setSearch } from "@/test/navigation";
import { DogListScreen } from "./DogListScreen";

const catsFlatMedium: HomeAnswers = { hasCats: "Yes", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Medium" };
const skippedAll: HomeAnswers = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" };

const dogNames = () =>
  within(screen.getByRole("list", { name: "Dogs" }))
    .getAllByRole("link")
    .map((a) => a.querySelector("span span")?.textContent);

describe("S3: main dog list, loading states", () => {
  // AC12
  it("shows an error message and a Try again button when the list fails to load", async () => {
    setSearch("fail=1");
    render(<DogListScreen />);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't load the dogs. Check your connection and try again.");
    expect(within(alert).getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Dogs" })).not.toBeInTheDocument();
  });

  it("loads the dogs when the foster taps Try again", async () => {
    backend.answers = skippedAll;
    setSearch("fail=1");
    render(<DogListScreen />);
    await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("list", { name: "Dogs" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the error state when the database can't be reached", async () => {
    backend.failLoad = true;
    render(<DogListScreen />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  // AC13
  it("shows 'No dogs need a foster right now' when the shelter has no dogs", async () => {
    backend.dogs = [];
    render(<DogListScreen />);
    expect(await screen.findByText("No dogs need a foster right now. Check back soon.")).toBeInTheDocument();
    expect(screen.queryByText(/No dogs match your home/)).not.toBeInTheDocument();
  });

  it("lists dogs newest update first, each linking to its profile", async () => {
    backend.answers = skippedAll;
    render(<DogListScreen />);
    await screen.findByRole("list", { name: "Dogs" });
    expect(dogNames().slice(0, 4)).toEqual(["Daisy", "Moose", "Toby", "Biscuit"]);
    expect(screen.getByRole("link", { name: /Daisy/ })).toHaveAttribute("href", "/dogs/daisy");
  });
});

describe("S3: first visit and saved answers", () => {
  // AC9
  it("asks the four questions first when this browser has no saved answers", async () => {
    render(<DogListScreen />);
    expect(await screen.findByText("Question 1 of 4")).toBeInTheDocument();
    expect(screen.getByText(/Some dogs chase or stress cats/)).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Dogs" })).not.toBeInTheDocument();
  });

  it("doesn't ask the questions when loading failed, even on a first visit", async () => {
    setSearch("fail=1");
    render(<DogListScreen />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("Question 1 of 4")).not.toBeInTheDocument();
  });

  it("saves the answers and shows the matching dogs after the last question", async () => {
    render(<DogListScreen />);
    await userEvent.click(await screen.findByRole("button", { name: "Yes, I have cats" }));
    await userEvent.click(screen.getByRole("button", { name: "Skip this question" }));
    await userEvent.click(screen.getByRole("button", { name: "Yes, an apartment" }));
    await userEvent.click(screen.getByRole("button", { name: /^Medium/ }));
    expect(backend.answers).toEqual(catsFlatMedium);
    expect(dogNames()).toEqual(["Daisy", "Moose", "Toby", "Biscuit"]);
  });

  // AC10
  it("goes straight to the list on the next visit, using the saved answers", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    expect(await screen.findByRole("list", { name: "Dogs" })).toBeInTheDocument();
    expect(screen.queryByText("Question 1 of 4")).not.toBeInTheDocument();
    expect(dogNames()).toEqual(["Daisy", "Moose", "Toby", "Biscuit"]);
  });

  it("goes straight to the list when every question was skipped", async () => {
    backend.answers = skippedAll;
    render(<DogListScreen />);
    expect(await screen.findByRole("list", { name: "Dogs" })).toBeInTheDocument();
    expect(dogNames()).toHaveLength(8);
  });
});

describe("S3: filtered list", () => {
  const rowFor = (name: string) => screen.getByRole("link", { name: new RegExp(`^${name}`) });

  // AC10
  it("shows the saved answers in a 'My home' bar above the list", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    const bar = await screen.findByRole("region", { name: "My home" });
    expect(bar).toHaveTextContent("🐈 Has cats");
    expect(bar).toHaveTextContent("🏢 Apartment");
    expect(bar).toHaveTextContent("🚶 Medium exercise");
    expect(bar.compareDocumentPosition(screen.getByRole("list", { name: "Dogs" })))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("shows how many dogs fit out of all dogs", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    expect(await screen.findByText("4 of 8 dogs fit.")).toBeInTheDocument();
  });

  // AC1, AC3, AC4 together
  it("leaves out dogs the answers rule out", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    const list = await screen.findByRole("list", { name: "Dogs" });
    for (const name of ["Olive", "Juniper", "Pepper", "Rocket"]) {
      expect(within(list).queryByRole("link", { name: new RegExp(`^${name}`) })).not.toBeInTheDocument();
    }
  });

  // AC2, AC7
  it("labels kept dogs whose cat or space details are Unknown", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    await screen.findByRole("list", { name: "Dogs" });
    expect(rowFor("Daisy")).toHaveTextContent("Cat compatibility unknown");
    expect(rowFor("Toby")).toHaveTextContent("Space needs unknown");
    expect(rowFor("Moose")).not.toHaveTextContent("unknown");
  });

  // AC8
  it("shows skipped answers as not answered and doesn't filter on them", async () => {
    backend.answers = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Yes", maxExercise: "Skipped" };
    render(<DogListScreen />);
    const bar = await screen.findByRole("region", { name: "My home" });
    expect(bar).toHaveTextContent("Cats: not answered");
    expect(screen.getByText("5 of 8 dogs fit.")).toBeInTheDocument();
    expect(rowFor("Olive")).toBeInTheDocument(); // not good with cats, but cats was skipped
  });

  // AC5
  it("shows the no-matches message, not an empty list, when nothing fits", async () => {
    backend.dogs = [
      { id: "r", name: "Rocket", breed: "Husky", ageYears: 4, sex: "Male", energyLevel: "High",
        catCompatibility: "Not good with cats", childCompatibility: "Unknown", spaceNeeds: "Needs a house or yard", lastUpdated: "2026-11-04" },
    ];
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    expect(await screen.findByText("No dogs match your home right now. Try changing your answers."))
      .toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Dogs" })).not.toBeInTheDocument();
    expect(screen.queryByText(/No dogs need a foster/)).not.toBeInTheDocument();
  });
});

describe("S3: why dogs are hidden", () => {
  // AC11
  it("lists each hidden dog with the answer or answers that hid it", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    expect(await screen.findByText("Why 4 dogs are hidden")).toBeInTheDocument();
    const hidden = screen.getByRole("list", { name: "Hidden dogs" });
    const pepper = within(hidden).getByRole("link", { name: "Pepper" }).closest("li")!;
    expect(pepper).toHaveTextContent("Not good with cats (you have cats)");
    expect(pepper).toHaveTextContent("Needs a house or yard (you live in an apartment)");
    expect(pepper).toHaveTextContent("High energy (you can give Medium exercise)");
    const olive = within(hidden).getByRole("link", { name: "Olive" }).closest("li")!;
    expect(olive).toHaveTextContent("Not good with cats (you have cats)");
    expect(olive).not.toHaveTextContent("energy");
  });

  it("is shown, already open, with the no-matches message", async () => {
    backend.answers = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Low" };
    backend.dogs = [
      { id: "r", name: "Rocket", breed: "Husky", ageYears: 4, sex: "Male", energyLevel: "High",
        catCompatibility: "Not good with cats", childCompatibility: "Unknown", spaceNeeds: "Needs a house or yard", lastUpdated: "2026-11-04" },
    ];
    render(<DogListScreen />);
    const summary = await screen.findByText("Why 1 dog is hidden");
    expect(summary.closest("details")).toHaveAttribute("open");
  });

  it("isn't shown when no dogs are hidden", async () => {
    backend.answers = skippedAll;
    render(<DogListScreen />);
    await screen.findByRole("list", { name: "Dogs" });
    expect(screen.queryByText(/hidden/)).not.toBeInTheDocument();
  });
});

describe("My home chips", () => {
  it("links each chip to just its own question", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    expect(await screen.findByRole("link", { name: "Change answer: 🏢 Apartment" }))
      .toHaveAttribute("href", "/questions?only=apartment");
    expect(screen.getByRole("link", { name: "Change answer: 🐈 Has cats" }))
      .toHaveAttribute("href", "/questions?only=cats");
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/questions");
  });
});

describe("staying in sync with saved data", () => {
  // Next.js keeps the list alive (hidden) while the foster is on /questions. When they come back,
  // the list must show the answers they just saved, not the ones it started with.
  it("updates the bar and the list when the answers change elsewhere", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    expect(await screen.findByText("🏢 Apartment")).toBeInTheDocument();

    act(() => saveAnswers({ ...catsFlatMedium, livesInApartment: "No", maxExercise: "High" }));

    expect(screen.getByText("🏠 House")).toBeInTheDocument();
    expect(screen.getByText("5 of 8 dogs fit.")).toBeInTheDocument(); // Juniper now fits
  });
});

describe("saving answers to the account", () => {
  it("puts the old answers back and says so when a save doesn't reach the database", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    expect(await screen.findByText("4 of 8 dogs fit.")).toBeInTheDocument();

    backend.failAnswersSave = true;
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(await screen.findByText(/couldn't save your answers/)).toBeInTheDocument();
    expect(screen.getByText("4 of 8 dogs fit.")).toBeInTheDocument(); // still filtered
    expect(backend.answers).toEqual(catsFlatMedium);
    expect(screen.queryByText("Answers cleared.")).not.toBeInTheDocument();
  });
});

describe("S3: Clear and Undo", () => {
  // Design fix: Clear is its own button, separate from Edit.
  it("has Clear as its own button next to the Edit link", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    expect(await screen.findByRole("button", { name: "Clear" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit" })).toBeInTheDocument();
  });

  // AC6
  it("shows every dog again and empties the My home bar when the foster clears", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    await userEvent.click(await screen.findByRole("button", { name: "Clear" }));
    expect(screen.getByText("8 of 8 dogs fit.")).toBeInTheDocument();
    expect(dogNames()).toHaveLength(8);
    expect(screen.queryByText("🐈 Has cats")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Tell us about your home/ })).toHaveAttribute("href", "/questions");
    expect(screen.queryByText("Question 1 of 4")).not.toBeInTheDocument();
    expect(backend.answers).toBeNull();
  });

  // AC14
  it("shows 'Answers cleared. Undo', and Undo restores the answers and the filter", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    await userEvent.click(await screen.findByRole("button", { name: "Clear" }));
    const toast = screen.getByRole("status");
    expect(toast).toHaveTextContent("Answers cleared.");

    await userEvent.click(within(toast).getByRole("button", { name: "Undo" }));
    expect(backend.answers).toEqual(catsFlatMedium);
    expect(screen.getByText("🐈 Has cats")).toBeInTheDocument();
    expect(screen.getByText("4 of 8 dogs fit.")).toBeInTheDocument();
    expect(screen.queryByText("Answers cleared.")).not.toBeInTheDocument();
  });

  it("hides the Undo message after a few seconds", async () => {
    backend.answers = catsFlatMedium;
    render(<DogListScreen />);
    await screen.findByRole("button", { name: "Clear" }); // dogs load before the clock is faked
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("Answers cleared.")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(4900));
    expect(screen.getByText("Answers cleared.")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByText("Answers cleared.")).not.toBeInTheDocument();
    expect(backend.answers).toBeNull(); // still cleared
  });
});

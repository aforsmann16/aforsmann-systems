import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { getDog, loadDogs, toISODate } from "@/lib/dogStore";
import { saveAnswers } from "@/lib/homeStore";
import { SAMPLE_DOGS } from "@/lib/sampleDogs";
import { setStaffMode } from "@/lib/staffMode";
import { nav } from "@/test/navigation";
import { DogEditor } from "./DogEditor";
import { DogListScreen } from "./DogListScreen";

const MESSAGE = "Choose an option for every field. Pick Unknown if you're not sure.";
const user = () => userEvent.setup();

async function fillBasics(u: ReturnType<typeof userEvent.setup>) {
  await u.type(screen.getByLabelText("Name"), "Waffles");
  await u.type(screen.getByLabelText(/Breed/), "Poodle mix");
  await u.type(screen.getByLabelText("Age in years"), "4");
  await u.click(screen.getByRole("radio", { name: "Female" }));
}
const pick = (u: ReturnType<typeof userEvent.setup>, group: string, option: string) =>
  u.click(screen.getByRole("group", { name: group }).querySelector(`input[value="${option}"]`)!);

describe("S1: add and edit a dog", () => {
  it("won't show the form unless Staff mode is on (S1-AC4)", () => {
    render(<DogEditor />);
    expect(screen.getByText(/Only shelter staff can add or edit dogs/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add dog" })).not.toBeInTheDocument();
  });

  it("starts with no fit option chosen", () => {
    setStaffMode(true);
    render(<DogEditor />);
    for (const group of ["Energy level", "Cat compatibility", "Child compatibility", "Space needs"]) {
      const radios = screen.getByRole("group", { name: group }).querySelectorAll("input:checked");
      expect(radios).toHaveLength(0);
    }
  });

  // S1-AC2
  it.each(["Energy level", "Cat compatibility", "Child compatibility", "Space needs"])(
    "doesn't save and shows S1's message when %s is left blank",
    async (blank) => {
      setStaffMode(true);
      const u = user();
      render(<DogEditor />);
      await fillBasics(u);
      if (blank !== "Energy level") await pick(u, "Energy level", "Medium");
      if (blank !== "Cat compatibility") await pick(u, "Cat compatibility", "Unknown");
      if (blank !== "Child compatibility") await pick(u, "Child compatibility", "Unknown");
      if (blank !== "Space needs") await pick(u, "Space needs", "Fine in an apartment");
      await u.click(screen.getByRole("button", { name: "Add dog" }));

      expect(screen.getByRole("alert")).toHaveTextContent(MESSAGE);
      expect(loadDogs()).toHaveLength(SAMPLE_DOGS.length);
      expect(nav.push).not.toHaveBeenCalled();
    },
  );

  // S1-AC1 (+ AC3 for a new dog)
  it("saves a dog with all four fit fields and shows it in the dog list", async () => {
    setStaffMode(true);
    const u = user();
    render(<DogEditor />);
    await fillBasics(u);
    await pick(u, "Energy level", "Medium");
    await pick(u, "Cat compatibility", "Unknown");
    await pick(u, "Child compatibility", "Good with children");
    await pick(u, "Space needs", "Fine in an apartment");
    await u.click(screen.getByRole("button", { name: "Add dog" }));

    const waffles = loadDogs().find((d) => d.name === "Waffles");
    expect(waffles).toMatchObject({ breed: "Poodle mix", ageYears: 4, catCompatibility: "Unknown", childCompatibility: "Good with children" });
    expect(waffles?.lastUpdated).toBe(toISODate(new Date()));
    expect(nav.push).toHaveBeenCalledWith("/");

    // ...and the dog list now shows it.
    saveAnswers({ hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" });
    render(<DogListScreen />);
    expect(screen.getByRole("link", { name: /^Waffles/ })).toBeInTheDocument();
    expect(screen.getByText("9 of 9 dogs fit.")).toBeInTheDocument();
  });

  // S1-AC3
  it("records today's date as Last updated when staff change a dog's details", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 20, 9, 0));
    setStaffMode(true);
    const u = user();
    render(<DogEditor id="daisy" />);
    expect(screen.getByRole("heading", { name: "Edit Daisy" })).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("Daisy");

    await pick(u, "Cat compatibility", "Good with cats");
    await u.click(screen.getByRole("button", { name: "Save changes" }));

    expect(getDog("daisy")).toMatchObject({ catCompatibility: "Good with cats", lastUpdated: "2026-11-20" });
    expect(loadDogs()).toHaveLength(SAMPLE_DOGS.length);
    expect(nav.push).toHaveBeenCalledWith("/dogs/daisy");
  });

  it("says so when editing a dog that doesn't exist", () => {
    setStaffMode(true);
    render(<DogEditor id="nobody" />);
    expect(screen.getByText(/couldn't find that dog/)).toBeInTheDocument();
  });

  it("goes back without saving on Cancel", async () => {
    setStaffMode(true);
    const u = user();
    render(<DogEditor id="daisy" />);
    await u.clear(screen.getByLabelText("Name"));
    await u.click(screen.getByRole("button", { name: "Cancel" }));
    expect(getDog("daisy")?.name).toBe("Daisy");
    expect(nav.push).toHaveBeenCalledWith("/dogs/daisy");
  });
});

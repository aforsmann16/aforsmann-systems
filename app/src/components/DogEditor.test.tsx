import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { toISODate } from "@/lib/dogStore";
import { saveAnswers } from "@/lib/homeStore";
import { SAMPLE_DOGS } from "@/lib/sampleDogs";
import { backend, signInAsStaff } from "@/test/fakeBackend";
import { nav } from "@/test/navigation";
import { DogEditor } from "./DogEditor";
import { DogListScreen } from "./DogListScreen";

const MESSAGE = "Choose an option for every field. Pick Unknown if you're not sure.";
const user = () => userEvent.setup();
const savedDog = (id: string) => backend.dogs.find((d) => d.id === id);

async function fillBasics(u: ReturnType<typeof userEvent.setup>) {
  await u.type(await screen.findByLabelText("Name"), "Waffles");
  await u.type(screen.getByLabelText(/Breed/), "Poodle mix");
  await u.type(screen.getByLabelText("Age in years"), "4");
  await u.click(screen.getByRole("radio", { name: "Female" }));
}
const pick = (u: ReturnType<typeof userEvent.setup>, group: string, option: string) =>
  u.click(screen.getByRole("group", { name: group }).querySelector(`input[value="${option}"]`)!);

describe("S1: add and edit a dog", () => {
  it("won't show the form to a user who isn't staff (S1-AC4)", async () => {
    render(<DogEditor />);
    expect(await screen.findByText(/Only shelter staff can add or edit dogs/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add dog" })).not.toBeInTheDocument();
  });

  it("starts with no fit option chosen", async () => {
    signInAsStaff();
    render(<DogEditor />);
    await screen.findByRole("button", { name: "Add dog" });
    for (const group of ["Energy level", "Cat compatibility", "Child compatibility", "Space needs"]) {
      const radios = screen.getByRole("group", { name: group }).querySelectorAll("input:checked");
      expect(radios).toHaveLength(0);
    }
  });

  // S1-AC2
  it.each(["Energy level", "Cat compatibility", "Child compatibility", "Space needs"])(
    "doesn't save and shows S1's message when %s is left blank",
    async (blank) => {
      signInAsStaff();
      const u = user();
      render(<DogEditor />);
      await fillBasics(u);
      if (blank !== "Energy level") await pick(u, "Energy level", "Medium");
      if (blank !== "Cat compatibility") await pick(u, "Cat compatibility", "Unknown");
      if (blank !== "Child compatibility") await pick(u, "Child compatibility", "Unknown");
      if (blank !== "Space needs") await pick(u, "Space needs", "Fine in an apartment");
      await u.click(screen.getByRole("button", { name: "Add dog" }));

      expect(screen.getByRole("alert")).toHaveTextContent(MESSAGE);
      expect(backend.dogs).toHaveLength(SAMPLE_DOGS.length);
      expect(nav.push).not.toHaveBeenCalled();
    },
  );

  // S1-AC1 (+ AC3 for a new dog)
  it("saves a dog with all four fit fields and shows it in the dog list", async () => {
    signInAsStaff();
    const u = user();
    render(<DogEditor />);
    await fillBasics(u);
    await pick(u, "Energy level", "Medium");
    await pick(u, "Cat compatibility", "Unknown");
    await pick(u, "Child compatibility", "Good with children");
    await pick(u, "Space needs", "Fine in an apartment");
    await u.click(screen.getByRole("button", { name: "Add dog" }));

    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/"));
    const waffles = backend.dogs.find((d) => d.name === "Waffles");
    expect(waffles).toMatchObject({ breed: "Poodle mix", ageYears: 4, catCompatibility: "Unknown", childCompatibility: "Good with children" });
    expect(waffles?.lastUpdated).toBe(toISODate(new Date()));

    // ...and the dog list now shows it.
    saveAnswers({ hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" });
    render(<DogListScreen />);
    expect(await screen.findByRole("link", { name: /^Waffles/ })).toBeInTheDocument();
    expect(screen.getByText("9 of 9 dogs fit.")).toBeInTheDocument();
  });

  // S1-AC3
  it("records today's date as Last updated when staff change a dog's details", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 20, 9, 0));
    signInAsStaff();
    const u = user();
    render(<DogEditor id="daisy" />);
    expect(await screen.findByRole("heading", { name: "Edit Daisy" })).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("Daisy");

    await pick(u, "Cat compatibility", "Good with cats");
    await u.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/dogs/daisy"));
    expect(savedDog("daisy")).toMatchObject({ catCompatibility: "Good with cats", lastUpdated: "2026-11-20" });
    expect(backend.dogs).toHaveLength(SAMPLE_DOGS.length);
  });

  it("shows a message and stays on the form when the save fails", async () => {
    signInAsStaff();
    backend.failSave = true;
    const u = user();
    render(<DogEditor id="daisy" />);
    await screen.findByRole("heading", { name: "Edit Daisy" });
    await u.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't save the dog.");
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("says so when editing a dog that doesn't exist", async () => {
    signInAsStaff();
    render(<DogEditor id="nobody" />);
    expect(await screen.findByText(/couldn't find that dog/)).toBeInTheDocument();
  });

  it("goes back without saving on Cancel", async () => {
    signInAsStaff();
    const u = user();
    render(<DogEditor id="daisy" />);
    await u.clear(await screen.findByLabelText("Name"));
    await u.click(screen.getByRole("button", { name: "Cancel" }));
    expect(savedDog("daisy")?.name).toBe("Daisy");
    expect(nav.push).toHaveBeenCalledWith("/dogs/daisy");
  });
});

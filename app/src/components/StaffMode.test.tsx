import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { saveAnswers } from "@/lib/homeStore";
import { setStaffMode, STAFF_KEY } from "@/lib/staffMode";
import { DogListScreen } from "./DogListScreen";
import { DogProfile } from "./DogProfile";
import { StaffToggle } from "./StaffToggle";

const skippedAll = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" } as const;

describe("S1-AC4: staff-only controls", () => {
  it("hides the Add control on the list when Staff mode is off", async () => {
    saveAnswers(skippedAll);
    render(<DogListScreen />);
    await screen.findByRole("list", { name: "Dogs" });
    expect(screen.queryByRole("link", { name: "+ Add a dog" })).not.toBeInTheDocument();
  });

  it("hides the Edit control on a profile when Staff mode is off", async () => {
    render(<DogProfile id="daisy" />);
    await screen.findByRole("heading", { name: "Daisy" });
    expect(screen.queryByRole("link", { name: "Edit dog" })).not.toBeInTheDocument();
  });

  it("shows Add and Edit when Staff mode is on", async () => {
    setStaffMode(true);
    saveAnswers(skippedAll);
    render(<DogListScreen />);
    expect(await screen.findByRole("link", { name: "+ Add a dog" })).toHaveAttribute("href", "/staff/dogs/new");
    render(<DogProfile id="daisy" />);
    expect(screen.getByRole("link", { name: "Edit dog" })).toHaveAttribute("href", "/staff/dogs/daisy/edit");
  });

  it("lets anyone switch Staff mode on and off, remembered in this browser", async () => {
    saveAnswers(skippedAll);
    render(<><DogListScreen /><StaffToggle /></>);
    const toggle = screen.getByRole("switch", { name: "Staff mode" });
    expect(toggle).not.toBeChecked();
    expect(screen.getByText(/Demo only, not secure/)).toBeInTheDocument();

    await userEvent.click(toggle);
    expect(localStorage.getItem(STAFF_KEY)).toBe("on");
    expect(screen.getByRole("link", { name: "+ Add a dog" })).toBeInTheDocument();

    await userEvent.click(toggle);
    expect(localStorage.getItem(STAFF_KEY)).toBeNull();
    expect(screen.queryByRole("link", { name: "+ Add a dog" })).not.toBeInTheDocument();
  });
});

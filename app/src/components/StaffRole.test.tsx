import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { saveAnswers } from "@/lib/homeStore";
import { signInAsStaff, signOutEveryone } from "@/test/fakeBackend";
import { DogEditor } from "./DogEditor";
import { DogListScreen } from "./DogListScreen";
import { DogProfile } from "./DogProfile";

const skippedAll = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" } as const;

// S1-AC4 (Lab 6): "signed in as staff" now means the signed-in user's profile has role 'staff'.
describe("S1-AC4: staff-only controls", () => {
  it("hides the Add control on the list for a foster", async () => {
    saveAnswers(skippedAll);
    render(<DogListScreen />);
    await screen.findByRole("list", { name: "Dogs" });
    expect(screen.queryByRole("link", { name: "+ Add a dog" })).not.toBeInTheDocument();
  });

  it("hides the Edit control on a profile for a foster", async () => {
    render(<DogProfile id="daisy" />);
    await screen.findByRole("heading", { name: "Daisy" });
    expect(screen.queryByRole("link", { name: "Edit dog" })).not.toBeInTheDocument();
  });

  it("shows Add and Edit to a staff member", async () => {
    signInAsStaff();
    saveAnswers(skippedAll);
    render(<DogListScreen />);
    expect(await screen.findByRole("link", { name: "+ Add a dog" })).toHaveAttribute("href", "/staff/dogs/new");
    render(<DogProfile id="daisy" />);
    expect(await screen.findByRole("link", { name: "Edit dog" })).toHaveAttribute("href", "/staff/dogs/daisy/edit");
  });

  it("asks a signed-out visitor to sign in instead of showing dogs or the form", async () => {
    signOutEveryone();
    render(<DogListScreen />);
    expect(await screen.findByText("Sign in to see the dogs.")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Dogs" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-in");
  });

  it("won't show the add form to a signed-out visitor", async () => {
    signOutEveryone();
    render(<DogEditor />);
    expect(await screen.findByText("Sign in to see the dogs.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add dog" })).not.toBeInTheDocument();
  });
});

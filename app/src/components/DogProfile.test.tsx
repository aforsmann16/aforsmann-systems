import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DOGS_KEY } from "@/lib/dogStore";
import { DogProfile } from "./DogProfile";

/** Returns the value shown next to a label in the facts list. */
async function factValue(label: string) {
  const term = await screen.findByText(label, { selector: "dt" });
  return term.nextElementSibling?.textContent;
}

describe("S2: dog profile", () => {
  // S2-AC1
  it("shows energy, cats, and space, each with its own label", async () => {
    render(<DogProfile id="biscuit" />);
    expect(await screen.findByRole("heading", { name: "Biscuit" })).toBeInTheDocument();
    expect(await factValue("Energy level")).toBe("Medium");
    expect(await factValue("Cats")).toBe("Good with cats");
    expect(await factValue("Space")).toBe("Fine in an apartment");
  });

  // S2-AC2
  it("shows 'Unknown, ask the shelter' for an Unknown detail, never a blank", async () => {
    render(<DogProfile id="daisy" />);
    expect(await factValue("Cats")).toBe("Unknown, ask the shelter");
  });

  it("shows 'Unknown, ask the shelter' for Unknown space needs too", async () => {
    render(<DogProfile id="toby" />);
    expect(await factValue("Space")).toBe("Unknown, ask the shelter");
  });

  // S2-AC3
  it("shows the Last updated date", async () => {
    render(<DogProfile id="daisy" />);
    expect(await screen.findByText("Last updated Nov 17, 2026")).toBeInTheDocument();
  });

  it("says so when the dog doesn't exist", async () => {
    render(<DogProfile id="nobody" />);
    expect(await screen.findByText(/couldn't find that dog/)).toBeInTheDocument();
  });

  it("shows the load error with Try again, and Try again reloads", async () => {
    localStorage.setItem(DOGS_KEY, "{damaged");
    render(<DogProfile id="daisy" />);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't load the dogs.");

    localStorage.removeItem(DOGS_KEY); // the problem goes away
    await userEvent.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Daisy" })).toBeInTheDocument();
  });

  it("links back to the dog list", async () => {
    render(<DogProfile id="daisy" />);
    expect(screen.getByRole("link", { name: "← All dogs" })).toHaveAttribute("href", "/");
  });
});

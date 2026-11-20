import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DOGS_KEY } from "@/lib/dogStore";
import { setSearch } from "@/test/navigation";
import { DogListScreen } from "./DogListScreen";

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
    setSearch("fail=1");
    render(<DogListScreen />);
    await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("list", { name: "Dogs" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the error state when saved data is damaged", async () => {
    localStorage.setItem(DOGS_KEY, "{damaged");
    render(<DogListScreen />);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  // AC13
  it("shows 'No dogs need a foster right now' when the shelter has no dogs", async () => {
    localStorage.setItem(DOGS_KEY, "[]");
    render(<DogListScreen />);
    expect(await screen.findByText("No dogs need a foster right now. Check back soon.")).toBeInTheDocument();
    expect(screen.queryByText(/No dogs match your home/)).not.toBeInTheDocument();
  });

  it("lists dogs newest update first, each linking to its profile", async () => {
    render(<DogListScreen />);
    await screen.findByRole("list", { name: "Dogs" });
    expect(dogNames().slice(0, 4)).toEqual(["Daisy", "Moose", "Toby", "Biscuit"]);
    expect(screen.getByRole("link", { name: /Daisy/ })).toHaveAttribute("href", "/dogs/daisy");
  });
});

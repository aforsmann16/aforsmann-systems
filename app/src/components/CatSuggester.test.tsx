// Lab 8: the "Suggest from notes" button on the add / edit dog form.
// Our route (/api/cat-suggestion) is replaced with a fake `fetch`, so no network or model is used.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { signInAsStaff } from "@/test/fakeBackend";
import { CatSuggester } from "./CatSuggester";
import { DogEditor } from "./DogEditor";

const NOTES = "Lunged at the office cat twice. Had to be kept in a separate room.";
const reply = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

async function askFor(notes = NOTES) {
  const u = userEvent.setup();
  if (notes) await u.type(screen.getByLabelText(/Notes about cats/), notes);
  await u.click(screen.getByRole("button", { name: "Suggest from notes" }));
}

describe("Lab 8: suggest cat compatibility from notes", () => {
  it("sends the notes and the sign-in token to our own route, not to the model", async () => {
    signInAsStaff();
    const fetch = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      () => reply({ label: "Not good with cats", basedOn: "Lunged at the office cat twice" }));
    vi.stubGlobal("fetch", fetch);
    render(<CatSuggester onSuggest={() => {}} />);

    await askFor();

    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("/api/cat-suggestion");
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer fake-token-staff-1");
    expect(JSON.parse(String(init?.body))).toEqual({ notes: NOTES });
  });

  it("pre-fills the cat field and shows what the suggestion is based on", async () => {
    signInAsStaff();
    vi.stubGlobal("fetch", vi.fn(() => reply({ label: "Not good with cats", basedOn: "Lunged at the office cat twice" })));
    render(<DogEditor />);
    await screen.findByRole("button", { name: "Add dog" });

    await askFor();

    expect(await screen.findByText(/Based on: “Lunged at the office cat twice”/)).toBeInTheDocument();
    expect(screen.getByText(/Check it before you save/)).toBeInTheDocument();
    const group = screen.getByRole("group", { name: "Cat compatibility" });
    expect(group.querySelector('input[value="Not good with cats"]')).toBeChecked();
  });

  it("shows a loading state while waiting", async () => {
    let answer!: (r: Response) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((resolve) => { answer = resolve; })));
    render(<CatSuggester onSuggest={() => {}} />);

    await askFor();

    const button = screen.getByRole("button", { name: "Suggesting…" });
    expect(button).toBeDisabled();
    answer(new Response(JSON.stringify({ label: "Unknown", basedOn: "" })));
    expect(await screen.findByRole("button", { name: "Suggest from notes" })).toBeEnabled();
  });

  it.each([
    ["no key on the server", 500, "not-set-up", "Suggestions aren't set up yet. Choose a value yourself."],
    ["the model API fails", 502, "down", "Couldn't suggest a value. Choose one yourself."],
    ["the output doesn't match the schema", 502, "unexpected", "Couldn't suggest a value. Choose one yourself."],
    ["the user isn't staff", 401, "not-staff", "Sign in with a staff account to get suggestions."],
  ])("when %s, shows a clear message and leaves the field alone", async (_name, status, error, message) => {
    vi.stubGlobal("fetch", vi.fn(() => reply({ error }, status)));
    const onSuggest = vi.fn();
    render(<CatSuggester onSuggest={onSuggest} />);

    await askFor();

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(onSuggest).not.toHaveBeenCalled();
  });

  it("shows the 'couldn't suggest' message when there's no connection", async () => {
    // setup.ts makes every fetch fail with "No network in tests".
    const onSuggest = vi.fn();
    render(<CatSuggester onSuggest={onSuggest} />);
    await askFor();
    expect(await screen.findByText("Couldn't suggest a value. Choose one yourself.")).toBeInTheDocument();
    expect(onSuggest).not.toHaveBeenCalled();
  });

  it("asks for notes without calling the route when the box is empty", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    render(<CatSuggester onSuggest={() => {}} />);
    await askFor("");
    expect(screen.getByText("Paste between 1 and 2,000 characters of notes.")).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});

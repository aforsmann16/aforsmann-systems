// @vitest-environment node
// The route runs on the server, so these tests run in Node. `fetch` is replaced with a pretend
// Groq, and the staff check is replaced too, so no network, key, or Groq quota is used.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isStaff } from "@/lib/requireStaff";
import { POST } from "./route";

vi.mock("@/lib/requireStaff", () => ({ isStaff: vi.fn() }));

const FAKE_KEY = "gsk_test_not_a_real_key";
const NOTES = "Lived with two cats at her last foster. Ignores them completely.";

const call = (body: unknown, token = "staff-token") =>
  POST(new Request("http://localhost/api/cat-suggestion", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));

/** A pretend Groq reply whose message content is `content` (a JSON string, like the real one). */
const groq = (content: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify({
    choices: [{ message: { role: "assistant", content: typeof content === "string" ? content : JSON.stringify(content) } }],
  }), { status }));

beforeEach(() => {
  vi.stubEnv("GROQ_API_KEY", FAKE_KEY);
  vi.stubEnv("GROQ_MODEL", "openai/gpt-oss-20b");
  vi.mocked(isStaff).mockResolvedValue(true);
  vi.spyOn(console, "error").mockImplementation(() => {}); // keep expected failure logs quiet
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("POST /api/cat-suggestion", () => {
  it("returns the model's label and the phrase it's based on", async () => {
    vi.stubGlobal("fetch", vi.fn(() => groq({ label: "Good with cats", basedOn: "Ignores them completely" })));

    const response = await call({ notes: NOTES });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ label: "Good with cats", basedOn: "Ignores them completely" });
  });

  it("calls Groq on the server with the key, the model, and strict schema output", async () => {
    const fetch = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      () => groq({ label: "Unknown", basedOn: "" }));
    vi.stubGlobal("fetch", fetch);

    await call({ notes: NOTES });

    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(new Headers(init?.headers).get("authorization")).toBe(`Bearer ${FAKE_KEY}`);
    const sent = JSON.parse(String(init?.body));
    expect(sent.model).toBe("openai/gpt-oss-20b");
    expect(sent.response_format.type).toBe("json_schema");
    expect(sent.response_format.json_schema.strict).toBe(true);
    expect(sent.messages[1].content).toContain(NOTES);
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it("never sends the key back to the browser", async () => {
    vi.stubGlobal("fetch", vi.fn(() => groq({ label: "Unknown", basedOn: "" })));
    const text = await (await call({ notes: NOTES })).text();
    expect(text).not.toContain(FAKE_KEY);
  });

  it("drops a 'based on' phrase that isn't really in the notes", async () => {
    vi.stubGlobal("fetch", vi.fn(() => groq({ label: "Good with cats", basedOn: "loves cats" })));
    expect(await (await call({ notes: NOTES })).json()).toEqual({ label: "Good with cats", basedOn: "" });
  });

  // Who can call it.
  it("answers 401 'not-staff' and doesn't call Groq when the caller isn't staff", async () => {
    vi.mocked(isStaff).mockResolvedValue(false);
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);

    const response = await call({ notes: NOTES }, "");

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "not-staff" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    ["empty notes", { notes: "   " }],
    ["notes over 2,000 characters", { notes: "a".repeat(2001) }],
    ["no notes field", { text: NOTES }],
    ["a body that isn't JSON", "not json"],
  ])("answers 400 'bad-notes' for %s", async (_name, body) => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const response = await call(body);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "bad-notes" });
    expect(fetch).not.toHaveBeenCalled();
  });

  // Error 1: no key.
  it.each(["GROQ_API_KEY", "GROQ_MODEL"])("answers 500 'not-set-up' when %s is missing", async (name) => {
    vi.stubEnv(name, "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const response = await call({ notes: NOTES });
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "not-set-up" });
    expect(fetch).not.toHaveBeenCalled();
  });

  // Error 2: the API fails.
  it("answers 502 'down' when Groq can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("fetch failed"))));
    const response = await call({ notes: NOTES });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "down" });
  });

  it.each([401, 429, 500])("answers 502 'down' when Groq answers %i", async (status) => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("{}", { status }))));
    expect(await (await call({ notes: NOTES })).json()).toEqual({ error: "down" });
  });

  it("answers 504 'slow' when Groq takes longer than 10 seconds", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new DOMException("timed out", "TimeoutError"))));
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const response = await call({ notes: NOTES });
    expect(response.status).toBe(504);
    expect(await response.json()).toEqual({ error: "slow" });
    expect(timeout).toHaveBeenCalledWith(10_000);
  });

  // Error 3: the output doesn't match the schema.
  it.each([
    ["a label that isn't one of the three", { label: "Probably fine", basedOn: "" }],
    ["a missing field", { label: "Unknown" }],
    ["an extra field", { label: "Unknown", basedOn: "", confidence: 0.9 }],
    ["text instead of JSON", "I think this dog is good with cats."],
  ])("answers 502 'unexpected' for %s", async (_name, content) => {
    vi.stubGlobal("fetch", vi.fn(() => groq(content)));
    const response = await call({ notes: NOTES });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "unexpected" });
  });

  it("answers 502 'unexpected' when Groq's reply has no message", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(JSON.stringify({ choices: [] })))));
    expect(await (await call({ notes: NOTES })).json()).toEqual({ error: "unexpected" });
  });
});

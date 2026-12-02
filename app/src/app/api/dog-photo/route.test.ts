// @vitest-environment node
// The route runs on the server, so these tests run in Node, not the simulated browser.
// `fetch` is replaced with a pretend Dog CEO, so no real network is used.
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const call = (query: string) => GET(new Request(`http://localhost/api/dog-photo?${query}`));
const dogCeo = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));
const image = (path: string) => ({ status: "success", message: `https://images.dog.ceo/breeds/${path}` });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GET /api/dog-photo", () => {
  it("returns only the image URL for the dog's breed", async () => {
    const fetch = vi.fn(() => dogCeo(image("collie-border/1.jpg")));
    vi.stubGlobal("fetch", fetch);

    const response = await call("breed=Border%20Collie%20mix");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      imageUrl: "https://images.dog.ceo/breeds/collie-border/1.jpg",
      exactBreed: true,
    });
    expect(fetch).toHaveBeenCalledWith("https://dog.ceo/api/breed/collie/border/images/random", expect.anything());
  });

  it("uses a random dog when Dog CEO doesn't know the breed", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockReturnValueOnce(dogCeo({ status: "error", message: "Breed not found" }, 404))
      .mockReturnValueOnce(dogCeo(image("pug/2.jpg"))));

    const response = await call("breed=Moonbeam%20mix");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ imageUrl: "https://images.dog.ceo/breeds/pug/2.jpg", exactBreed: false });
  });

  // Failure 1: the API is down.
  it("answers 502 'down' when Dog CEO can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("fetch failed"))));
    const response = await call("breed=Husky");
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "down" });
  });

  it("answers 502 'down' when Dog CEO answers with a server error", async () => {
    vi.stubGlobal("fetch", vi.fn(() => dogCeo({}, 500)));
    expect((await call("breed=Husky")).status).toBe(502);
  });

  // Failure 2: the API is slow (no answer within 5 seconds).
  it("answers 504 'slow' when Dog CEO times out", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new DOMException("timed out", "TimeoutError"))));
    const response = await call("breed=Husky");
    expect(response.status).toBe(504);
    expect(await response.json()).toEqual({ error: "slow" });
  });

  it("gives Dog CEO 5 seconds before giving up", async () => {
    const fetch = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(() => dogCeo(image("husky/3.jpg")));
    vi.stubGlobal("fetch", fetch);
    const timeout = vi.spyOn(AbortSignal, "timeout");
    await call("breed=Husky");
    expect(timeout).toHaveBeenCalledWith(5000);
    expect(fetch.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
  });

  // Failure 3: the API returns something unexpected.
  it.each([
    ["a list instead of an image", { status: "success", message: { husky: [] } }],
    ["an error status", { status: "error", message: "oops" }],
    ["an image from somewhere else", { status: "success", message: "https://example.com/x.jpg" }],
  ])("answers 502 'unexpected' for %s", async (_name, body) => {
    vi.stubGlobal("fetch", vi.fn(() => dogCeo(body)));
    const response = await call("breed=Husky");
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "unexpected" });
  });

  it("answers 502 'unexpected' when the answer isn't JSON", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("<html>not json</html>"))));
    expect(await (await call("breed=Husky")).json()).toEqual({ error: "unexpected" });
  });
});

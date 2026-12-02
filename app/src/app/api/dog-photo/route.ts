// GET /api/dog-photo?breed=Border%20Collie%20mix  (Lab 6, Part E)
//
// The browser calls this route; this route calls Dog CEO on the server and sends back only the
// fields the app needs. Three failures each get their own status code and message:
//   down       -> 502  (Dog CEO can't be reached, or answers with an error)
//   slow       -> 504  (no answer within 5 seconds)
//   unexpected -> 502  (an answer, but not in the shape we expect)
//
// For testing on your own computer only: add &simulate=down, slow or unexpected to point this
// route at a broken address (the lab's "change the URL to a wrong address"). It's ignored on the
// deployed site.
import { breedPath, imageUrlFrom, type DogPhotoProblem, type DogPhotoResponse } from "@/lib/dogPhoto";

const DOG_CEO = "https://dog.ceo/api";
const TIMEOUT_MS = 5000;

const SIMULATED_URLS: Record<DogPhotoProblem, string> = {
  down: "https://dog.ceo.invalid/api/breeds/image/random", // ".invalid" never exists, so this can't connect
  slow: "http://10.255.255.1/", // an address that never answers, so the 5-second timeout kicks in
  unexpected: `${DOG_CEO}/breeds/list/all`, // a real Dog CEO answer, but a list instead of an image
};

class PhotoError extends Error {
  constructor(readonly problem: DogPhotoProblem) {
    super(problem);
  }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const breed = params.get("breed") ?? "";
  const simulate = process.env.NODE_ENV !== "production" ? params.get("simulate") : null;

  try {
    let result: DogPhotoResponse;
    if (simulate === "down" || simulate === "slow" || simulate === "unexpected") {
      result = { imageUrl: await fetchImage(SIMULATED_URLS[simulate]), exactBreed: false };
    } else {
      result = await photoFor(breed);
    }
    return Response.json(result);
  } catch (error) {
    const problem = error instanceof PhotoError ? error.problem : "unexpected";
    return Response.json({ error: problem } satisfies DogPhotoResponse, {
      status: problem === "slow" ? 504 : 502,
    });
  }
}

/** A photo of this breed, or of a random dog if Dog CEO doesn't know the breed. */
async function photoFor(breed: string): Promise<DogPhotoResponse> {
  const path = breedPath(breed);
  if (path) {
    try {
      return { imageUrl: await fetchImage(`${DOG_CEO}/breed/${path}/images/random`), exactBreed: true };
    } catch (error) {
      // Dog CEO answers 404 for a breed it doesn't have. That's not a failure: use any dog.
      if (!(error instanceof NotFound)) throw error;
    }
  }
  return { imageUrl: await fetchImage(`${DOG_CEO}/breeds/image/random`), exactBreed: false };
}

class NotFound extends Error {}

/** Calls Dog CEO and returns the image URL, or throws a PhotoError saying what went wrong. */
async function fetchImage(url: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") throw new PhotoError("slow");
    throw new PhotoError("down"); // couldn't connect at all
  }
  if (response.status === 404) throw new NotFound();
  if (!response.ok) throw new PhotoError("down");

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new PhotoError("unexpected"); // not JSON
  }
  const imageUrl = imageUrlFrom(body);
  if (!imageUrl) throw new PhotoError("unexpected");
  return imageUrl;
}

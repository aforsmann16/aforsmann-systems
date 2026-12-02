// Helpers for the dog photo feature (Lab 6, Part E). The photos come from Dog CEO
// (https://dog.ceo/dog-api/), a free public API with no key. The browser never calls Dog CEO
// itself: it calls our own route, /api/dog-photo, which calls Dog CEO on the server.

/** What our route sends back to the browser: only the fields the app needs. */
export type DogPhotoResponse =
  | { imageUrl: string; exactBreed: boolean }
  | { error: DogPhotoProblem };

/** The three ways the photo can fail, each with its own message (Lab 6, Part E). */
export type DogPhotoProblem = "down" | "slow" | "unexpected";

export const PHOTO_PROBLEM_MESSAGES: Record<DogPhotoProblem, string> = {
  down: "The dog photo service isn't responding right now.",
  slow: "The dog photo service took too long to answer.",
  unexpected: "The dog photo service sent something we didn't expect.",
};

// Breed names that aren't simply "last word = breed, word before = sub-breed" in Dog CEO.
const SPECIAL_NAMES: Record<string, string> = {
  "pit bull": "pitbull",
};

/**
 * Turns the breed staff typed into Dog CEO's path, or null if there's nothing to look up.
 * "Border Collie mix" -> "collie/border", "Labrador mix" -> "labrador", "Pit bull mix" -> "pitbull".
 */
export function breedPath(breed: string): string | null {
  const words = breed
    .toLowerCase()
    .replace(/\bmix(ed)?\b/g, "")
    .replace(/[^a-z ]/g, " ")
    .split(" ")
    .filter(Boolean);
  if (words.length === 0) return null;
  const joined = words.join(" ");
  if (SPECIAL_NAMES[joined]) return SPECIAL_NAMES[joined];
  if (words.length === 1) return words[0];
  // Dog CEO lists sub-breeds under the main breed: "Golden Retriever" is retriever/golden.
  const main = words[words.length - 1];
  const sub = words[words.length - 2];
  return `${main}/${sub}`;
}

/**
 * Checks Dog CEO's answer is what we expect: { status: "success", message: "<image url>" }.
 * Returns the image URL, or null if the answer isn't in that shape.
 */
export function imageUrlFrom(body: unknown): string | null {
  if (typeof body !== "object" || body === null) return null;
  const { status, message } = body as Record<string, unknown>;
  if (status !== "success" || typeof message !== "string") return null;
  if (!message.startsWith("https://images.dog.ceo/")) return null;
  return message;
}

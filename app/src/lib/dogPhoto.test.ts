import { describe, expect, it } from "vitest";
import { breedPath, imageUrlFrom } from "./dogPhoto";

describe("breedPath", () => {
  it.each([
    ["Labrador mix", "labrador"],
    ["Border Collie mix", "collie/border"],
    ["Golden Retriever", "retriever/golden"],
    ["Pit bull mix", "pitbull"],
    ["Husky", "husky"],
    ["  Beagle-mix ", "beagle"],
  ])("turns %j into Dog CEO's %j", (breed, path) => {
    expect(breedPath(breed)).toBe(path);
  });

  it("has nothing to look up for a blank breed (breed is optional)", () => {
    expect(breedPath("")).toBeNull();
    expect(breedPath(" mix ")).toBeNull();
  });
});

describe("imageUrlFrom", () => {
  it("accepts Dog CEO's normal answer", () => {
    expect(imageUrlFrom({ status: "success", message: "https://images.dog.ceo/breeds/pug/1.jpg" }))
      .toBe("https://images.dog.ceo/breeds/pug/1.jpg");
  });

  it.each([null, "text", {}, { status: "success" }, { status: "success", message: 5 }])(
    "rejects an answer in the wrong shape: %j",
    (body) => {
      expect(imageUrlFrom(body)).toBeNull();
    },
  );
});

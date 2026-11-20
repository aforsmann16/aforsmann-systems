import { describe, expect, it } from "vitest";
import { describeDetail, formatAgeLong, formatAgeShort, formatDate, formatShortDate } from "./labels";

describe("labels", () => {
  // S2-AC2
  it("words Unknown as 'Unknown, ask the shelter' and leaves other values alone", () => {
    expect(describeDetail("Unknown")).toBe("Unknown, ask the shelter");
    expect(describeDetail("Good with cats")).toBe("Good with cats");
  });

  it("formats dates without time-zone shifts", () => {
    expect(formatDate("2026-11-17")).toBe("Nov 17, 2026");
    expect(formatDate("2026-01-01")).toBe("Jan 1, 2026");
    expect(formatShortDate("2026-11-04")).toBe("Nov 4");
  });

  it("formats ages", () => {
    expect([0, 1, 9].map(formatAgeShort)).toEqual(["Under 1 yr", "1 yr", "9 yrs"]);
    expect([0, 1, 9].map(formatAgeLong)).toEqual(["Under 1 year", "1 year", "9 years"]);
  });
});

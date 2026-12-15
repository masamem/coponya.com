import { describe, expect, it } from "vitest";
import { endsIn, isRecent, timeAgo } from "./couponTime";

const now = Date.parse("2026-12-15T17:00:00Z"); // 20:00 in Riyadh

describe("timeAgo", () => {
  it("counts minutes, hours and days in Arabic", () => {
    expect(timeAgo("2026-12-15T16:59:40Z", now)).toBe("الآن");
    expect(timeAgo("2026-12-15T16:59:00Z", now)).toBe("قبل دقيقة");
    expect(timeAgo("2026-12-15T16:45:00Z", now)).toBe("قبل 15 دقيقة");
    expect(timeAgo("2026-12-15T15:00:00Z", now)).toBe("قبل ساعتين");
    expect(timeAgo("2026-12-15T14:00:00Z", now)).toBe("قبل 3 ساعات");
    expect(timeAgo("2026-12-14T17:00:00Z", now)).toBe("قبل يوم");
    expect(timeAgo("2026-12-03T17:00:00Z", now)).toBe("قبل 12 يوماً");
  });
  it("returns nothing for missing, bad or old dates", () => {
    expect(timeAgo(null, now)).toBe("");
    expect(timeAgo("not a date", now)).toBe("");
    expect(timeAgo("2026-10-01T00:00:00Z", now)).toBe("");
  });
});

describe("endsIn", () => {
  it("counts whole Riyadh calendar days", () => {
    expect(endsIn("2026-12-15", now)).toBe("ينتهي اليوم");
    expect(endsIn("2026-12-16", now)).toBe("ينتهي غداً");
    expect(endsIn("2026-12-17", now)).toBe("ينتهي خلال يومين");
    expect(endsIn("2026-12-24", now)).toBe("ينتهي خلال 9 أيام");
    expect(endsIn("2026-12-31", now)).toBe("ينتهي خلال 16 يوماً");
    expect(endsIn("2026-12-14", now)).toBe("انتهى");
    expect(endsIn(null, now)).toBe("");
  });
  it("rolls to the next day after midnight in Riyadh", () => {
    expect(endsIn("2026-12-16", Date.parse("2026-12-15T21:30:00Z"))).toBe("ينتهي اليوم");
  });
});

describe("isRecent", () => {
  it("checks the window", () => {
    expect(isRecent("2026-12-14T18:00:00Z", 1, now)).toBe(true);
    expect(isRecent("2026-12-13T18:00:00Z", 1, now)).toBe(false);
    expect(isRecent(undefined, 7, now)).toBe(false);
  });
});

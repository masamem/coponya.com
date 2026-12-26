import { describe, expect, it } from "vitest";
import { matchesSearch, searchItems, searchRank } from "./catalog";

describe("catalog search", () => {
  it("does not find a short word inside another word", () => {
    expect(matchesSearch("الفنون", "نون")).toBe(false);
    expect(matchesSearch("noon - نون", "نون")).toBe(true);
    expect(matchesSearch("الفنون", "فنون")).toBe(true);
  });
  it("accepts the start of a word, spelling variants and longer partial words", () => {
    expect(searchRank("Meraiah - ميرايا", "mer")).toBe(2);
    expect(searchRank("iHerb - اي هيرب", "herb")).toBe(1);
    expect(matchesSearch("متجر أريج", "اريج")).toBe(true);
    expect(matchesSearch("anything", "  ")).toBe(true);
  });
  it("ignores filler words such as كود خصم when a name is typed too", () => {
    expect(matchesSearch("noon - نون", "كود خصم نون")).toBe(true);
    expect(matchesSearch("متجر أريج", "كود خصم نون")).toBe(false);
  });
  it("puts exact matches on the main text first", () => {
    const items = [{ n: "نونة", x: "" }, { n: "متجر", x: "هدية من نون" }, { n: "noon - نون", x: "" }];
    expect(searchItems(items, "نون", i => i.n, i => i.x).map(i => i.n)).toEqual(["noon - نون", "نونة", "متجر"]);
  });
});

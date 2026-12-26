import { describe, expect, it } from "vitest";
import { footerStoreLinks } from "./footerStores";

describe("footer store links", () => {
  it("lists live stores in the chosen order and links to their pages", () => {
    expect(footerStoreLinks([{ store: "noon - نون", code: "A" }, { store: "Areej - متجر أريج", code: "B" }])).toEqual([
      { href: "/stores/areej", label: "كود خصم متجر أريج" },
      { href: "/stores/noon", label: "كود خصم نون" },
    ]);
  });
  it("skips stores with no code, stores outside the list, and lists each store once", () => {
    expect(footerStoreLinks([{ store: "noon - نون", code: "" }, { store: "shein", code: "X" }])).toEqual([]);
    expect(footerStoreLinks([{ store: "noon - نون", code: "A" }, { store: "noon - نون", code: "B" }])).toHaveLength(1);
  });
});

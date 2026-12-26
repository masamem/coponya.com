import { describe, expect, it } from "vitest";
import { storeHeading } from "./StoreProfile";

const now = Date.UTC(2026, 11, 26);

describe("store page heading", () => {
  it("names the store in Arabic, then the year and the category", () => {
    expect(storeHeading({ name: "Areej - متجر أريج" }, { code: "ABC", category: "الهدايا" }, now)).toBe("كود خصم متجر أريج 2026 - الهدايا");
    expect(storeHeading({ name: "shein" }, { code: "ABC", category: "" }, now)).toBe("كود خصم shein 2026");
  });
  it("turns the year over at midnight in Saudi Arabia", () => {
    expect(storeHeading({ name: "noon - نون" }, { code: "ABC", category: "أزياء" }, Date.UTC(2026, 11, 31, 21))).toBe("كود خصم نون 2027 - أزياء");
  });
  it("does not promise a code when there is none", () => {
    expect(storeHeading({ name: "X - لمسة" }, { code: "", category: "السفر" }, now)).toBe("عروض لمسة 2026 - السفر");
    expect(storeHeading({ name: "X - لمسة" })).toBe("دليل متجر لمسة");
  });
});

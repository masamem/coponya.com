import { describe, expect, it } from "vitest";
import { storeHeading } from "./StoreProfile";

const now = Date.UTC(2026, 11, 26);

describe("store page heading", () => {
  it("names the store in Arabic, then the year and the category", () => {
    expect(storeHeading({ name: "Areej - متجر أريج" }, { code: "ABC", category: "الهدايا" }, now)).toBe("كود خصم أريج 2027 - الهدايا");
    expect(storeHeading({ name: "shein" }, { code: "ABC", category: "" }, now)).toBe("كود خصم shein 2027");
  });
  it("shows the coming year from December", () => {
    expect(storeHeading({ name: "noon - نون" }, { code: "ABC", category: "أزياء" }, Date.UTC(2026, 10, 30, 12))).toBe("كود خصم نون 2026 - أزياء");
  });
  it("does not promise a code when there is none", () => {
    expect(storeHeading({ name: "X - لمسة" }, { code: "", category: "السفر" }, now)).toBe("عروض لمسة 2027 - السفر");
    expect(storeHeading({ name: "X - لمسة" })).toBe("دليل متجر لمسة");
  });
});

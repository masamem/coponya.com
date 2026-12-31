import { describe, expect, it } from "vitest";
import { normalizeNewsletterEmail, subscribersCsv } from "./newsletter";

describe("newsletter", () => {
  it("normalizes and validates addresses", () => {
    expect(normalizeNewsletterEmail("  Sara@Example.COM ")).toBe("sara@example.com");
    expect(normalizeNewsletterEmail("ali٢@mail.com")).toBe("ali2@mail.com");
    expect(normalizeNewsletterEmail("not-an-email")).toBeNull();
    expect(normalizeNewsletterEmail("")).toBeNull();
    expect(normalizeNewsletterEmail(`${"a".repeat(120)}@x.com`)).toBeNull();
  });
  it("exports a spreadsheet-safe CSV", () => {
    const csv = subscribersCsv([
      { email: "a@b.com", status: "active", source: "footer", created_at: "2026-12-19T06:00:00Z" },
      { email: "=cmd@x.com", status: "active", source: "footer", created_at: "2026-12-19T06:00:00Z" },
    ]);
    expect(csv.split("\n")).toEqual(["email,status,source,subscribed_on", "a@b.com,active,footer,2026-12-19", "'=cmd@x.com,active,footer,2026-12-19"]);
  });
});

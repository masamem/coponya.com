import { describe, expect, it } from "vitest";
import { isRamadanOffer, showRamadanLink } from "./season";

const offer = (title: string, description = "") => ({ title, description });
describe("Ramadan offers", () => {
  it("finds Ramadan in the title or the description, with or without diacritics", () => {
    expect(isRamadanOffer(offer("خصم رمضان 20%"))).toBe(true);
    expect(isRamadanOffer(offer("خصم 20%", "ضمن العروض الرمضانية"))).toBe(true);
    expect(isRamadanOffer(offer("عروض رَمَضان"))).toBe(true);
    expect(isRamadanOffer(offer("خصم العيد"))).toBe(false);
  });
  it("shows the menu link from five Ramadan offers", () => {
    const four = Array.from({ length: 4 }, () => offer("خصم رمضان"));
    expect(showRamadanLink([...four, offer("خصم آخر")])).toBe(false);
    expect(showRamadanLink([...four, offer("كود رمضان")])).toBe(true);
  });
});

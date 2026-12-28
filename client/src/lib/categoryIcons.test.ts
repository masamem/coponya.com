import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORY_ICONS } from "./categoryIcons";

const dir = "public/brand/categories";

describe("category icons", () => {
  it("has a file for every category and no unused files", () => {
    const files = Object.values(CATEGORY_ICONS);
    expect(files.filter(file => !existsSync(`${dir}/${file}.svg`))).toEqual([]);
    expect(readdirSync(dir).sort()).toEqual(files.map(file => `${file}.svg`).sort());
    expect(new Set(files).size).toBe(files.length);
  });
});

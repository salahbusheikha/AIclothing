import { describe, expect, it } from "vitest";
import { buildSeedItems, buildSeedOutfits } from "./seed";

describe("demo seed", () => {
  it("has unique ids and outfits that only reference existing items", () => {
    const items = buildSeedItems();
    const ids = new Set(items.map((i) => i.id));
    expect(ids.size).toBe(items.length);
    for (const outfit of buildSeedOutfits(items)) {
      expect(outfit.pieces.length).toBeGreaterThan(2);
      for (const p of outfit.pieces) expect(ids.has(p.itemId)).toBe(true);
    }
  });
});

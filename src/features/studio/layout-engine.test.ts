import { describe, expect, it } from "vitest";
import { CATEGORIES, CANVAS_ASPECT } from "@/lib/domain/types";
import { arrange, heightFraction, placeNew } from "./layout-engine";

describe("arrange", () => {
  it("keeps every piece inside the canvas", () => {
    const entries = CATEGORIES.flatMap((category, i) => [
      { itemId: `${category}-1`, category, aspect: 0.5 + i * 0.3 },
      { itemId: `${category}-2`, category, aspect: 1.2 },
    ]);
    for (const p of arrange(entries)) {
      const aspect = entries.find((e) => e.itemId === p.itemId)!.aspect;
      const h = heightFraction(p.width, aspect);
      expect(p.x - p.width / 2).toBeGreaterThanOrEqual(-1e-6);
      expect(p.x + p.width / 2).toBeLessThanOrEqual(1 + 1e-6);
      expect(p.y - h / 2).toBeGreaterThanOrEqual(-1e-6);
      expect(p.y + h / 2).toBeLessThanOrEqual(1 + 1e-6);
    }
  });

  it("layers outerwear beneath tops and puts shoes low", () => {
    const [coat, top, shoes] = arrange([
      { itemId: "coat", category: "outerwear", aspect: 0.7 },
      { itemId: "top", category: "top", aspect: 1 },
      { itemId: "shoes", category: "shoes", aspect: 2.2 },
    ]);
    expect(coat.z).toBeLessThan(top.z);
    expect(shoes.y).toBeGreaterThan(0.75);
  });

  it("limits tall pieces to the category's maximum height", () => {
    const [coat] = arrange([{ itemId: "coat", category: "outerwear", aspect: 0.3 }]);
    expect(heightFraction(coat.width, 0.3)).toBeLessThanOrEqual(0.54 + 1e-6);
    expect(CANVAS_ASPECT).toBe(0.8);
  });
});

describe("placeNew", () => {
  it("places a new piece above existing ones", () => {
    const existing = [
      { piece: { itemId: "a", x: 0.5, y: 0.5, width: 0.3, rotation: 0, z: 7 }, category: "top" as const },
    ];
    expect(placeNew({ itemId: "b", category: "bottom", aspect: 0.6 }, existing).z).toBe(8);
  });
});

import { describe, expect, it } from "vitest";
import type { OutfitPiece } from "@/lib/domain/types";
import { initialStudioState, studioReducer, type StudioAction, type StudioState } from "./studio-state";

const piece = (itemId: string, z = 1): OutfitPiece => ({ itemId, x: 0.5, y: 0.5, width: 0.3, rotation: 0, z });
const run = (actions: StudioAction[], state: StudioState = initialStudioState) => actions.reduce(studioReducer, state);

describe("studioReducer", () => {
  it("adds pieces on top and selects them", () => {
    const s = run([
      { type: "add", piece: piece("a") },
      { type: "add", piece: piece("b") },
    ]);
    expect(s.pieces.map((p) => p.itemId)).toEqual(["a", "b"]);
    expect(s.pieces[1].z).toBeGreaterThan(s.pieces[0].z);
    expect(s.selectedId).toBe("b");
  });

  it("does not add the same item twice", () => {
    const s = run([
      { type: "add", piece: piece("a") },
      { type: "add", piece: piece("a") },
    ]);
    expect(s.pieces).toHaveLength(1);
  });

  it("records a whole gesture as one undo step", () => {
    let s = run([{ type: "add", piece: piece("a") }]);
    s = run(
      [
        { type: "gesture-start" },
        { type: "update", itemId: "a", patch: { x: 0.6 } },
        { type: "update", itemId: "a", patch: { x: 0.7 } },
        { type: "update", itemId: "a", patch: { x: 0.8 } },
        { type: "gesture-end" },
      ],
      s,
    );
    expect(s.pieces[0].x).toBeCloseTo(0.8);
    s = studioReducer(s, { type: "undo" });
    expect(s.pieces[0].x).toBeCloseTo(0.5);
    s = studioReducer(s, { type: "redo" });
    expect(s.pieces[0].x).toBeCloseTo(0.8);
  });

  it("ignores empty gestures (a click without movement)", () => {
    const s = run([{ type: "add", piece: piece("a") }, { type: "gesture-start" }, { type: "gesture-end" }]);
    expect(s.past).toHaveLength(1);
  });

  it("clamps width and normalises rotation", () => {
    const s = run([
      { type: "add", piece: piece("a") },
      { type: "update", itemId: "a", patch: { width: 5, rotation: 270 } },
    ]);
    expect(s.pieces[0].width).toBe(1.1);
    expect(s.pieces[0].rotation).toBe(-90);
  });

  it("reorders layers", () => {
    let s = run([
      { type: "add", piece: piece("a") },
      { type: "add", piece: piece("b") },
    ]);
    s = studioReducer(s, { type: "bring-forward", itemId: "a" });
    const z = Object.fromEntries(s.pieces.map((p) => [p.itemId, p.z]));
    expect(z.a).toBeGreaterThan(z.b);
  });

  it("clears selection when the selected piece is removed", () => {
    const s = run([
      { type: "add", piece: piece("a") },
      { type: "remove", itemId: "a" },
    ]);
    expect(s.selectedId).toBeNull();
    expect(s.pieces).toHaveLength(0);
  });

  it("load resets history and dirty flag", () => {
    const s = run([
      { type: "add", piece: piece("a") },
      { type: "load", pieces: [piece("b")] },
    ]);
    expect(s.past).toHaveLength(0);
    expect(s.dirty).toBe(false);
  });
});

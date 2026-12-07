import { CANVAS_ASPECT, type Category, type OutfitPiece } from "@/lib/domain/types";

/**
 * Category-aware "flat-lay" layout.
 * Places pieces the way a stylist would lay them out for an editorial shot:
 * outer layers upper-left, tops upper-right, bottoms below, shoes in the lower corner,
 * bag and accessories at the edges. All values are normalised canvas units.
 */

export interface LayoutEntry {
  itemId: string;
  category: Category;
  /** Natural width / height of the item's visual. */
  aspect: number;
}

interface Slot {
  x: number;
  y: number;
  w: number;
  rotation?: number;
}

/** Maximum height (fraction of canvas height) per category, so long coats don't swallow the frame. */
const MAX_HEIGHT: Record<Category, number> = {
  outerwear: 0.54,
  top: 0.4,
  dress: 0.6,
  bottom: 0.46,
  shoes: 0.16,
  bag: 0.26,
  accessory: 0.22,
};

const Z_BASE: Record<Category, number> = {
  outerwear: 10,
  top: 20,
  dress: 20,
  bottom: 30,
  bag: 40,
  shoes: 50,
  accessory: 60,
};

const ACCESSORY_SLOTS: Slot[] = [
  { x: 0.83, y: 0.14, w: 0.24, rotation: 6 },
  { x: 0.17, y: 0.86, w: 0.26, rotation: -4 },
  { x: 0.16, y: 0.13, w: 0.22, rotation: -6 },
  { x: 0.5, y: 0.93, w: 0.3, rotation: 0 },
];

function slotFor(category: Category, index: number, has: Set<Category>): Slot {
  const layered = has.has("top") || has.has("dress");
  switch (category) {
    case "outerwear":
      return layered ? { x: 0.31, y: 0.35, w: 0.46 } : { x: 0.4, y: 0.32, w: 0.5 };
    case "top":
      return has.has("outerwear") ? { x: 0.66, y: 0.27, w: 0.4 } : { x: 0.42, y: 0.26, w: 0.46 };
    case "dress":
      return has.has("outerwear") ? { x: 0.63, y: 0.41, w: 0.4 } : { x: 0.44, y: 0.41, w: 0.46 };
    case "bottom":
      return { x: has.has("outerwear") ? 0.5 : 0.42, y: 0.69, w: 0.36 };
    case "shoes":
      return { x: 0.78, y: 0.87, w: 0.3, rotation: -6 };
    case "bag":
      return { x: 0.82, y: 0.6, w: 0.3, rotation: 3 };
    case "accessory":
      return ACCESSORY_SLOTS[index % ACCESSORY_SLOTS.length];
  }
}

export function heightFraction(width: number, aspect: number): number {
  return (width * CANVAS_ASPECT) / aspect;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

/** Size and position a piece in a slot, respecting the category's maximum height and the canvas edges. */
function fit(entry: LayoutEntry, slot: Slot, offset: number, z: number): OutfitPiece {
  let w = slot.w * (offset ? 0.9 : 1);
  let h = heightFraction(w, entry.aspect);
  const maxH = MAX_HEIGHT[entry.category];
  if (h > maxH) {
    w = (maxH * entry.aspect) / CANVAS_ASPECT;
    h = maxH;
  }
  return {
    itemId: entry.itemId,
    x: round(clamp(slot.x + offset * 0.07, w / 2, 1 - w / 2)),
    y: round(clamp(slot.y + offset * 0.05, h / 2, 1 - h / 2)),
    width: round(w),
    rotation: (slot.rotation ?? 0) + offset * 4,
    z,
  };
}

export function arrange(entries: LayoutEntry[]): OutfitPiece[] {
  const has = new Set(entries.map((e) => e.category));
  const seen = new Map<Category, number>();

  return entries.map((entry) => {
    const index = seen.get(entry.category) ?? 0;
    seen.set(entry.category, index + 1);
    // Additional pieces of the same (non-accessory) category fan out from the first.
    const offset = entry.category === "accessory" ? 0 : index;
    return fit(entry, slotFor(entry.category, index, has), offset, Z_BASE[entry.category] + index);
  });
}

/** Where to put a newly added piece: its natural slot given what is already on the canvas, on top. */
export function placeNew(entry: LayoutEntry, existing: { piece: OutfitPiece; category: Category }[]): OutfitPiece {
  const has = new Set([...existing.map((e) => e.category), entry.category]);
  const index = existing.filter((e) => e.category === entry.category).length;
  const offset = entry.category === "accessory" ? 0 : index;
  const maxZ = existing.reduce((m, e) => Math.max(m, e.piece.z), 0);
  return fit(entry, slotFor(entry.category, index, has), offset, maxZ + 1);
}

function round(v: number) {
  return Math.round(v * 10000) / 10000;
}

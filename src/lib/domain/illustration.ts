import type { Category, GarmentKind, ItemImage } from "./types";
import { DEFAULT_GARMENT, colorHex } from "./catalog";

/** Illustration shapes a user can choose for each category when an item has no photo. */
export const GARMENTS_BY_CATEGORY: Record<Category, GarmentKind[]> = {
  top: ["tee", "shirt", "knit"],
  bottom: ["trousers", "jeans", "skirt", "shorts"],
  dress: ["dress"],
  outerwear: ["coat", "blazer"],
  shoes: ["loafer", "sneaker", "boot"],
  bag: ["tote", "crossbody"],
  accessory: ["scarf", "belt", "sunglasses"],
};

export const GARMENT_LABELS: Record<GarmentKind, string> = {
  tee: "T-shirt",
  shirt: "Shirt",
  knit: "Knit",
  blazer: "Blazer",
  coat: "Coat",
  trousers: "Trousers",
  jeans: "Jeans",
  skirt: "Skirt",
  shorts: "Shorts",
  dress: "Dress",
  sneaker: "Sneaker",
  loafer: "Loafer",
  boot: "Boot",
  tote: "Tote",
  crossbody: "Crossbody",
  scarf: "Scarf",
  belt: "Belt",
  sunglasses: "Sunglasses",
};

/** The illustration shown for an item without a photo. */
export function illustrationFor(
  category: Category,
  colors: string[],
  garment?: GarmentKind | null,
): Extract<ItemImage, { type: "illustration" }> {
  const kind = garment && GARMENTS_BY_CATEGORY[category].includes(garment) ? garment : DEFAULT_GARMENT[category];
  const detail = colors[1] === "gold" || colors[1] === "silver" ? colorHex(colors[1]) : undefined;
  return { type: "illustration", garment: kind, color: colorHex(colors[0]), detail };
}

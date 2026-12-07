import type { Category, GarmentKind, Occasion, Season } from "./types";

export const CATEGORY_LABELS: Record<Category, { one: string; many: string }> = {
  top: { one: "Top", many: "Tops" },
  bottom: { one: "Bottom", many: "Bottoms" },
  dress: { one: "Dress", many: "Dresses" },
  outerwear: { one: "Outerwear", many: "Outerwear" },
  shoes: { one: "Shoes", many: "Shoes" },
  bag: { one: "Bag", many: "Bags" },
  accessory: { one: "Accessory", many: "Accessories" },
};

export const SEASON_LABELS: Record<Season, string> = {
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
};

export const OCCASION_LABELS: Record<Occasion, string> = {
  everyday: "Everyday",
  work: "Work",
  weekend: "Weekend",
  evening: "Evening",
  travel: "Travel",
  event: "Event",
};

/** Default illustration for an item without a photo. */
export const DEFAULT_GARMENT: Record<Category, GarmentKind> = {
  top: "tee",
  bottom: "trousers",
  dress: "dress",
  outerwear: "coat",
  shoes: "loafer",
  bag: "tote",
  accessory: "scarf",
};

export interface PaletteColor {
  key: string;
  label: string;
  hex: string;
}

/**
 * The named colours a user can tag an item with.
 * Named colours (rather than free hex) make filtering and future colour-harmony rules tractable.
 */
export const PALETTE: PaletteColor[] = [
  { key: "black", label: "Black", hex: "#1d1c1a" },
  { key: "charcoal", label: "Charcoal", hex: "#45433f" },
  { key: "grey", label: "Grey", hex: "#9a9893" },
  { key: "white", label: "White", hex: "#fbfaf7" },
  { key: "ivory", label: "Ivory", hex: "#eee6d6" },
  { key: "beige", label: "Beige", hex: "#d6c4a5" },
  { key: "camel", label: "Camel", hex: "#b88a58" },
  { key: "brown", label: "Brown", hex: "#6a4a33" },
  { key: "navy", label: "Navy", hex: "#232f45" },
  { key: "blue", label: "Blue", hex: "#5a7fa8" },
  { key: "denim", label: "Denim", hex: "#4a6386" },
  { key: "olive", label: "Olive", hex: "#6b6a44" },
  { key: "green", label: "Green", hex: "#3f5e4b" },
  { key: "burgundy", label: "Burgundy", hex: "#6b2430" },
  { key: "red", label: "Red", hex: "#b23a2e" },
  { key: "rust", label: "Rust", hex: "#a5532e" },
  { key: "pink", label: "Pink", hex: "#e2b4ac" },
  { key: "yellow", label: "Yellow", hex: "#dcb655" },
  { key: "lilac", label: "Lilac", hex: "#b6a6c6" },
  { key: "silver", label: "Silver", hex: "#c3c4c4" },
  { key: "gold", label: "Gold", hex: "#bf9b50" },
];

const PALETTE_BY_KEY = new Map(PALETTE.map((c) => [c.key, c]));

export function paletteColor(key: string): PaletteColor | undefined {
  return PALETTE_BY_KEY.get(key);
}

export function colorHex(key: string | undefined, fallback = "#b9b2a7"): string {
  return (key && PALETTE_BY_KEY.get(key)?.hex) || fallback;
}

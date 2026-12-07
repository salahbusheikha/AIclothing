/**
 * FitCheck domain model.
 * These types are shared by every layer: UI, data repositories and the Supabase mapping.
 */

export const CATEGORIES = ["top", "bottom", "dress", "outerwear", "shoes", "bag", "accessory"] as const;
export type Category = (typeof CATEGORIES)[number];

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;
export type Season = (typeof SEASONS)[number];

export const OCCASIONS = ["everyday", "work", "weekend", "evening", "travel", "event"] as const;
export type Occasion = (typeof OCCASIONS)[number];

/** Illustrated garment shapes. Used for demo data and for items without a photo. */
export const GARMENT_KINDS = [
  "tee",
  "shirt",
  "knit",
  "blazer",
  "coat",
  "trousers",
  "jeans",
  "skirt",
  "shorts",
  "dress",
  "sneaker",
  "loafer",
  "boot",
  "tote",
  "crossbody",
  "scarf",
  "belt",
  "sunglasses",
] as const;
export type GarmentKind = (typeof GARMENT_KINDS)[number];

export type ItemImage =
  /** A photo. `src` is a display-size URL (thumbnail), `fullSrc` the original. */
  | { type: "photo"; src: string; fullSrc: string; aspect: number }
  /** A vector illustration rendered in the item's colour. */
  | { type: "illustration"; garment: GarmentKind; color: string; detail?: string };

export interface Item {
  id: string;
  name: string;
  category: Category;
  subcategory: string | null;
  colors: string[];
  brand: string | null;
  priceCents: number | null;
  currency: string;
  purchasedOn: string | null;
  seasons: Season[];
  tags: string[];
  notes: string | null;
  /** Illustration shape used when the item has no photo. Null means the category default. */
  garment: GarmentKind | null;
  image: ItemImage;
  isFavorite: boolean;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Fields a user can edit. The image is handled separately (see ItemImageInput). */
export type ItemFields = Pick<
  Item,
  | "name"
  | "category"
  | "subcategory"
  | "colors"
  | "brand"
  | "priceCents"
  | "currency"
  | "purchasedOn"
  | "seasons"
  | "tags"
  | "notes"
  | "garment"
  | "isFavorite"
  | "archivedAt"
>;

/** A processed photo ready to be stored. Produced by `lib/images/compress.ts`. */
export interface PreparedPhoto {
  original: Blob;
  thumbnail: Blob;
  aspect: number;
}

export type ItemImageInput = { type: "keep" } | { type: "photo"; photo: PreparedPhoto } | { type: "remove" };

/**
 * One item placed on the outfit canvas.
 * Coordinates are normalised so a layout renders identically at any size:
 * x, y: centre of the piece as a fraction of canvas width / height.
 * width: fraction of canvas width. rotation: degrees. z: stacking order.
 */
export interface OutfitPiece {
  itemId: string;
  x: number;
  y: number;
  width: number;
  rotation: number;
  z: number;
}

export interface Outfit {
  id: string;
  name: string;
  occasion: Occasion | null;
  seasons: Season[];
  notes: string | null;
  pieces: OutfitPiece[];
  createdAt: string;
  updatedAt: string;
}

export type OutfitDraft = Pick<Outfit, "name" | "occasion" | "seasons" | "notes" | "pieces">;

/** Canvas aspect ratio (width / height). 4:5 portrait, the editorial standard. */
export const CANVAS_ASPECT = 4 / 5;

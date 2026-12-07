import type { Item, ItemFields, ItemImageInput, Outfit, OutfitDraft } from "@/lib/domain/types";

/**
 * The boundary between the UI and storage.
 * Screens never talk to Supabase or browser storage directly; they go through a Repository.
 *
 * - DemoRepository:     browser-only, seeded demo wardrobe (localStorage + IndexedDB)
 * - SupabaseRepository: production, per-user data protected by Row Level Security
 */
export type DataMode = "demo" | "cloud";

export interface Snapshot {
  items: Item[];
  outfits: Outfit[];
}

export interface Repository {
  readonly mode: DataMode;
  load(): Promise<Snapshot>;
  createItem(fields: ItemFields, image: ItemImageInput): Promise<Item>;
  updateItem(id: string, fields: Partial<ItemFields>, image?: ItemImageInput): Promise<Item>;
  /** Deletes the item and removes it from any outfits. */
  deleteItem(id: string): Promise<void>;
  /** Creates (id = null) or updates an outfit and its layout atomically. */
  saveOutfit(id: string | null, draft: OutfitDraft): Promise<Outfit>;
  deleteOutfit(id: string): Promise<void>;
  /** Everything the user owns, as plain JSON, for data portability. */
  exportData(): Promise<unknown>;
}

export const emptyItemFields: ItemFields = {
  name: "",
  category: "top",
  subcategory: null,
  colors: [],
  brand: null,
  priceCents: null,
  currency: "USD",
  purchasedOn: null,
  seasons: [],
  tags: [],
  notes: null,
  garment: null,
  isFavorite: false,
  archivedAt: null,
};

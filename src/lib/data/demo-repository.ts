import type { Item, ItemFields, ItemImage, ItemImageInput, Outfit, OutfitDraft } from "@/lib/domain/types";
import { illustrationFor } from "@/lib/domain/illustration";
import { createId, nowIso } from "@/lib/domain/format";
import { buildSeedItems, buildSeedOutfits } from "@/lib/demo/seed";
import { blobStore } from "./blob-store";
import type { Repository, Snapshot } from "./repository";

/**
 * DEMO MODE storage. Everything lives in this browser only:
 * item/outfit records in localStorage, uploaded photos in IndexedDB.
 * Nothing is sent to a server.
 */
const STORAGE_KEY = "fitcheck.demo.v1";

type StoredItem = Omit<Item, "image"> & { photo: { key: string; aspect: number } | null };

interface StoredState {
  version: 1;
  items: StoredItem[];
  outfits: Outfit[];
}

function toStored(item: Item): StoredItem {
  const { image: _image, ...rest } = item;
  return { ...rest, photo: null };
}

export class DemoRepository implements Repository {
  readonly mode = "demo" as const;
  private objectUrls = new Map<string, string>();

  private read(): StoredState {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as StoredState;
        if (parsed.version === 1) return parsed;
      } catch {
        // Corrupt demo data: fall through and reseed.
      }
    }
    const items = buildSeedItems();
    const seeded: StoredState = { version: 1, items: items.map(toStored), outfits: buildSeedOutfits(items) };
    this.write(seeded);
    return seeded;
  }

  private write(state: StoredState) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  private async resolveImage(item: StoredItem): Promise<ItemImage> {
    if (item.photo) {
      const original = await this.objectUrl(`${item.photo.key}:original`);
      const thumb = await this.objectUrl(`${item.photo.key}:thumb`);
      if (original) return { type: "photo", src: thumb ?? original, fullSrc: original, aspect: item.photo.aspect };
    }
    return illustrationFor(item.category, item.colors, item.garment);
  }

  private async objectUrl(key: string): Promise<string | null> {
    const cached = this.objectUrls.get(key);
    if (cached) return cached;
    const blob = await blobStore.get(key).catch(() => undefined);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    this.objectUrls.set(key, url);
    return url;
  }

  private async hydrate(item: StoredItem): Promise<Item> {
    const { photo: _photo, ...rest } = item;
    return { ...rest, image: await this.resolveImage(item) };
  }

  private async applyImage(stored: StoredItem, image: ItemImageInput): Promise<StoredItem> {
    if (image.type === "keep") return stored;
    if (stored.photo) await this.removePhoto(stored.photo.key);
    if (image.type === "remove") return { ...stored, photo: null };
    const key = `${stored.id}:${createId()}`;
    await blobStore.put(`${key}:original`, image.photo.original);
    await blobStore.put(`${key}:thumb`, image.photo.thumbnail);
    return { ...stored, photo: { key, aspect: image.photo.aspect } };
  }

  private async removePhoto(key: string) {
    for (const suffix of [":original", ":thumb"]) {
      const url = this.objectUrls.get(key + suffix);
      if (url) URL.revokeObjectURL(url);
      this.objectUrls.delete(key + suffix);
      await blobStore.delete(key + suffix).catch(() => undefined);
    }
  }

  async load(): Promise<Snapshot> {
    const state = this.read();
    return { items: await Promise.all(state.items.map((i) => this.hydrate(i))), outfits: state.outfits };
  }

  async createItem(fields: ItemFields, image: ItemImageInput): Promise<Item> {
    const state = this.read();
    const now = nowIso();
    let stored: StoredItem = { ...fields, id: createId(), createdAt: now, updatedAt: now, photo: null };
    stored = await this.applyImage(stored, image);
    this.write({ ...state, items: [stored, ...state.items] });
    return this.hydrate(stored);
  }

  async updateItem(id: string, fields: Partial<ItemFields>, image: ItemImageInput = { type: "keep" }): Promise<Item> {
    const state = this.read();
    const existing = state.items.find((i) => i.id === id);
    if (!existing) throw new Error("This piece no longer exists.");
    let stored: StoredItem = { ...existing, ...fields, updatedAt: nowIso() };
    stored = await this.applyImage(stored, image);
    this.write({ ...state, items: state.items.map((i) => (i.id === id ? stored : i)) });
    return this.hydrate(stored);
  }

  async deleteItem(id: string): Promise<void> {
    const state = this.read();
    const existing = state.items.find((i) => i.id === id);
    if (existing?.photo) await this.removePhoto(existing.photo.key);
    this.write({
      ...state,
      items: state.items.filter((i) => i.id !== id),
      outfits: state.outfits.map((o) => ({ ...o, pieces: o.pieces.filter((p) => p.itemId !== id) })),
    });
  }

  async saveOutfit(id: string | null, draft: OutfitDraft): Promise<Outfit> {
    const state = this.read();
    const now = nowIso();
    const existing = id ? state.outfits.find((o) => o.id === id) : undefined;
    const outfit: Outfit = existing
      ? { ...existing, ...draft, updatedAt: now }
      : { ...draft, id: createId(), createdAt: now, updatedAt: now };
    this.write({
      ...state,
      outfits: existing ? state.outfits.map((o) => (o.id === outfit.id ? outfit : o)) : [outfit, ...state.outfits],
    });
    return outfit;
  }

  async deleteOutfit(id: string): Promise<void> {
    const state = this.read();
    this.write({ ...state, outfits: state.outfits.filter((o) => o.id !== id) });
  }

  async exportData(): Promise<unknown> {
    const state = this.read();
    return { exportedAt: nowIso(), mode: "demo", items: state.items, outfits: state.outfits };
  }

  /** Restore the original demo wardrobe. */
  async reset(): Promise<void> {
    for (const url of this.objectUrls.values()) URL.revokeObjectURL(url);
    this.objectUrls.clear();
    localStorage.removeItem(STORAGE_KEY);
    await blobStore.clear().catch(() => undefined);
  }
}

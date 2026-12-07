import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Category,
  GarmentKind,
  Item,
  ItemFields,
  ItemImageInput,
  Occasion,
  Outfit,
  OutfitDraft,
  OutfitPiece,
  Season,
} from "@/lib/domain/types";
import { illustrationFor } from "@/lib/domain/illustration";
import { createId, nowIso } from "@/lib/domain/format";
import { WARDROBE_BUCKET } from "@/lib/supabase/env";
import type { Repository, Snapshot } from "./repository";

/**
 * PRODUCTION storage backed by Supabase.
 * Security model: the browser uses the signed-in user's session; Postgres Row Level Security
 * and Storage policies (see supabase/migrations) ensure users can only touch their own rows/files.
 */

const SIGNED_URL_TTL_SECONDS = 60 * 60 * 6;

interface ItemRow {
  id: string;
  user_id: string;
  name: string;
  category: Category;
  subcategory: string | null;
  colors: string[];
  brand: string | null;
  price_cents: number | null;
  currency: string;
  purchased_on: string | null;
  seasons: Season[];
  tags: string[];
  notes: string | null;
  garment: GarmentKind | null;
  image_path: string | null;
  image_aspect: number | null;
  is_favorite: boolean;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

interface OutfitRow {
  id: string;
  name: string;
  occasion: Occasion | null;
  seasons: Season[];
  notes: string | null;
  created_at: string;
  updated_at: string;
  outfit_items: { item_id: string; x: number; y: number; width: number; rotation: number; z: number }[];
}

const OUTFIT_SELECT =
  "id, name, occasion, seasons, notes, created_at, updated_at, outfit_items(item_id, x, y, width, rotation, z)";

const thumbPath = (path: string) => path.replace(/\.jpg$/, "-thumb.jpg");

function fieldsToRow(fields: Partial<ItemFields>): Partial<ItemRow> {
  const row: Partial<ItemRow> = {};
  if (fields.name !== undefined) row.name = fields.name;
  if (fields.category !== undefined) row.category = fields.category;
  if (fields.subcategory !== undefined) row.subcategory = fields.subcategory;
  if (fields.colors !== undefined) row.colors = fields.colors;
  if (fields.brand !== undefined) row.brand = fields.brand;
  if (fields.priceCents !== undefined) row.price_cents = fields.priceCents;
  if (fields.currency !== undefined) row.currency = fields.currency;
  if (fields.purchasedOn !== undefined) row.purchased_on = fields.purchasedOn;
  if (fields.seasons !== undefined) row.seasons = fields.seasons;
  if (fields.tags !== undefined) row.tags = fields.tags;
  if (fields.notes !== undefined) row.notes = fields.notes;
  if (fields.garment !== undefined) row.garment = fields.garment;
  if (fields.isFavorite !== undefined) row.is_favorite = fields.isFavorite;
  if (fields.archivedAt !== undefined) row.archived_at = fields.archivedAt;
  return row;
}

function rowToOutfit(row: OutfitRow): Outfit {
  return {
    id: row.id,
    name: row.name,
    occasion: row.occasion,
    seasons: row.seasons ?? [],
    notes: row.notes,
    pieces: (row.outfit_items ?? []).map((p): OutfitPiece => ({
      itemId: p.item_id,
      x: p.x,
      y: p.y,
      width: p.width,
      rotation: p.rotation,
      z: p.z,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SupabaseRepository implements Repository {
  readonly mode = "cloud" as const;

  constructor(
    private readonly supabase: SupabaseClient,
    private readonly userId: string,
  ) {}

  private async signedUrls(paths: string[]): Promise<Map<string, string>> {
    const map = new Map<string, string>();
    if (!paths.length) return map;
    const { data, error } = await this.supabase.storage
      .from(WARDROBE_BUCKET)
      .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
    if (error) throw error;
    for (const entry of data ?? []) {
      if (entry.path && entry.signedUrl) map.set(entry.path, entry.signedUrl);
    }
    return map;
  }

  private async rowsToItems(rows: ItemRow[]): Promise<Item[]> {
    const paths = rows.flatMap((r) => (r.image_path ? [r.image_path, thumbPath(r.image_path)] : []));
    const urls = await this.signedUrls(paths);
    return rows.map((r) => {
      const original = r.image_path ? urls.get(r.image_path) : undefined;
      const thumb = r.image_path ? urls.get(thumbPath(r.image_path)) : undefined;
      return {
        id: r.id,
        name: r.name,
        category: r.category,
        subcategory: r.subcategory,
        colors: r.colors ?? [],
        brand: r.brand,
        priceCents: r.price_cents,
        currency: r.currency,
        purchasedOn: r.purchased_on,
        seasons: r.seasons ?? [],
        tags: r.tags ?? [],
        notes: r.notes,
        garment: r.garment,
        image: original
          ? { type: "photo", src: thumb ?? original, fullSrc: original, aspect: r.image_aspect ?? 0.8 }
          : illustrationFor(r.category, r.colors ?? [], r.garment),
        isFavorite: r.is_favorite,
        archivedAt: r.archived_at,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    });
  }

  private async uploadPhoto(itemId: string, image: Extract<ItemImageInput, { type: "photo" }>) {
    const path = `${this.userId}/${itemId}/${createId()}.jpg`;
    const bucket = this.supabase.storage.from(WARDROBE_BUCKET);
    const opts = { contentType: "image/jpeg", cacheControl: "31536000", upsert: false };
    const original = await bucket.upload(path, image.photo.original, opts);
    if (original.error) throw original.error;
    const thumb = await bucket.upload(thumbPath(path), image.photo.thumbnail, opts);
    if (thumb.error) {
      await bucket.remove([path]);
      throw thumb.error;
    }
    return { image_path: path, image_aspect: image.photo.aspect };
  }

  private async removePhoto(path: string | null) {
    if (!path) return;
    await this.supabase.storage.from(WARDROBE_BUCKET).remove([path, thumbPath(path)]);
  }

  async load(): Promise<Snapshot> {
    const [items, outfits] = await Promise.all([
      this.supabase.from("items").select("*").order("created_at", { ascending: false }),
      this.supabase.from("outfits").select(OUTFIT_SELECT).order("created_at", { ascending: false }),
    ]);
    if (items.error) throw items.error;
    if (outfits.error) throw outfits.error;
    return {
      items: await this.rowsToItems(items.data as ItemRow[]),
      outfits: (outfits.data as unknown as OutfitRow[]).map(rowToOutfit),
    };
  }

  async createItem(fields: ItemFields, image: ItemImageInput): Promise<Item> {
    const id = createId();
    const photo = image.type === "photo" ? await this.uploadPhoto(id, image) : null;
    const { data, error } = await this.supabase
      .from("items")
      .insert({ ...fieldsToRow(fields), id, user_id: this.userId, ...photo })
      .select("*")
      .single();
    if (error) {
      await this.removePhoto(photo?.image_path ?? null);
      throw error;
    }
    const [item] = await this.rowsToItems([data as ItemRow]);
    return item;
  }

  async updateItem(id: string, fields: Partial<ItemFields>, image: ItemImageInput = { type: "keep" }): Promise<Item> {
    let photoPatch: Partial<ItemRow> = {};
    let previousPath: string | null = null;
    if (image.type !== "keep") {
      const current = await this.supabase.from("items").select("image_path").eq("id", id).single();
      if (current.error) throw current.error;
      previousPath = (current.data as { image_path: string | null }).image_path;
      photoPatch =
        image.type === "photo" ? await this.uploadPhoto(id, image) : { image_path: null, image_aspect: null };
    }
    const { data, error } = await this.supabase
      .from("items")
      .update({ ...fieldsToRow(fields), ...photoPatch })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    if (previousPath) await this.removePhoto(previousPath);
    const [item] = await this.rowsToItems([data as ItemRow]);
    return item;
  }

  async deleteItem(id: string): Promise<void> {
    const current = await this.supabase.from("items").select("image_path").eq("id", id).single();
    // outfit_items rows are removed by the foreign key's ON DELETE CASCADE.
    const { error } = await this.supabase.from("items").delete().eq("id", id);
    if (error) throw error;
    await this.removePhoto((current.data as { image_path: string | null } | null)?.image_path ?? null);
  }

  async saveOutfit(id: string | null, draft: OutfitDraft): Promise<Outfit> {
    const { data: savedId, error } = await this.supabase.rpc("save_outfit", {
      payload: {
        id,
        name: draft.name,
        occasion: draft.occasion,
        seasons: draft.seasons,
        notes: draft.notes,
        pieces: draft.pieces.map((p) => ({
          item_id: p.itemId,
          x: p.x,
          y: p.y,
          width: p.width,
          rotation: p.rotation,
          z: p.z,
        })),
      },
    });
    if (error) throw error;
    const { data, error: readError } = await this.supabase
      .from("outfits")
      .select(OUTFIT_SELECT)
      .eq("id", savedId as string)
      .single();
    if (readError) throw readError;
    return rowToOutfit(data as unknown as OutfitRow);
  }

  async deleteOutfit(id: string): Promise<void> {
    const { error } = await this.supabase.from("outfits").delete().eq("id", id);
    if (error) throw error;
  }

  async exportData(): Promise<unknown> {
    const [items, outfits] = await Promise.all([
      this.supabase.from("items").select("*"),
      this.supabase.from("outfits").select(OUTFIT_SELECT),
    ]);
    if (items.error) throw items.error;
    if (outfits.error) throw outfits.error;
    const rows = items.data as ItemRow[];
    // Long-lived links so the export stays useful for a week.
    const { data: links } = await this.supabase.storage.from(WARDROBE_BUCKET).createSignedUrls(
      rows.flatMap((r) => (r.image_path ? [r.image_path] : [])),
      60 * 60 * 24 * 7,
    );
    const linkByPath = new Map((links ?? []).map((l) => [l.path, l.signedUrl]));
    return {
      exportedAt: nowIso(),
      items: rows.map((r) => ({ ...r, image_url: r.image_path ? (linkByPath.get(r.image_path) ?? null) : null })),
      outfits: outfits.data,
    };
  }
}

/**
 * DEMO DATA — not real user content.
 * A realistic capsule wardrobe and five styled outfits, used by demo mode.
 * Brands are fictional. Items use built-in illustrations instead of photos.
 */
import type { Category, GarmentKind, Item, Occasion, Outfit, Season } from "@/lib/domain/types";
import { illustrationFor } from "@/lib/domain/illustration";
import { garmentAspect } from "@/components/garment/drawings";
import { arrange } from "@/features/studio/layout-engine";

interface SeedItem {
  id: string;
  name: string;
  category: Category;
  garment: GarmentKind;
  colors: string[];
  subcategory?: string;
  brand?: string;
  price?: number;
  purchased?: string;
  seasons?: Season[];
  tags?: string[];
  notes?: string;
  favorite?: boolean;
}

const ALL: Season[] = ["spring", "summer", "autumn", "winter"];
const COLD: Season[] = ["autumn", "winter"];
const WARM: Season[] = ["spring", "summer"];

const SEED_ITEMS: SeedItem[] = [
  {
    id: "demo-oxford",
    name: "Oxford shirt",
    category: "top",
    garment: "shirt",
    colors: ["white"],
    subcategory: "Button-down",
    brand: "Field & Loom",
    price: 8900,
    purchased: "2024-03-14",
    seasons: ALL,
    tags: ["classic", "work"],
    favorite: true,
    notes: "Size M. Iron on cotton setting.",
  },
  {
    id: "demo-tee-ivory",
    name: "Boxy cotton tee",
    category: "top",
    garment: "tee",
    colors: ["ivory"],
    brand: "Studio Ostra",
    price: 3500,
    purchased: "2025-05-02",
    seasons: ALL,
    tags: ["basic"],
  },
  {
    id: "demo-tee-black",
    name: "Heavyweight tee",
    category: "top",
    garment: "tee",
    colors: ["black"],
    brand: "Studio Ostra",
    price: 3800,
    purchased: "2025-05-02",
    seasons: ALL,
    tags: ["basic"],
  },
  {
    id: "demo-merino",
    name: "Merino crewneck",
    category: "top",
    garment: "knit",
    colors: ["navy"],
    brand: "Atelier Nord",
    price: 14500,
    purchased: "2023-10-21",
    seasons: COLD,
    tags: ["knitwear"],
    favorite: true,
  },
  {
    id: "demo-cashmere",
    name: "Cashmere sweater",
    category: "top",
    garment: "knit",
    colors: ["camel"],
    brand: "Maison Calder",
    price: 26000,
    purchased: "2024-11-29",
    seasons: COLD,
    tags: ["knitwear", "investment"],
    notes: "Hand wash cold. Dry flat.",
  },
  {
    id: "demo-linen-shirt",
    name: "Linen shirt",
    category: "top",
    garment: "shirt",
    colors: ["blue"],
    brand: "Field & Loom",
    price: 9500,
    purchased: "2025-04-18",
    seasons: WARM,
    tags: ["linen", "holiday"],
  },
  {
    id: "demo-silk-shirt",
    name: "Silk blouse",
    category: "top",
    garment: "shirt",
    colors: ["burgundy"],
    subcategory: "Blouse",
    brand: "Vintage",
    price: 4000,
    purchased: "2022-09-03",
    seasons: ALL,
    tags: ["evening", "silk"],
  },
  {
    id: "demo-blazer-charcoal",
    name: "Wool blazer",
    category: "outerwear",
    garment: "blazer",
    colors: ["charcoal"],
    brand: "Maison Calder",
    price: 42000,
    purchased: "2023-02-10",
    seasons: ["autumn", "winter", "spring"],
    tags: ["tailoring", "work"],
    favorite: true,
  },
  {
    id: "demo-blazer-navy",
    name: "Unstructured blazer",
    category: "outerwear",
    garment: "blazer",
    colors: ["navy"],
    brand: "Harbour & Co.",
    price: 29000,
    purchased: "2025-03-07",
    seasons: WARM,
    tags: ["tailoring"],
  },
  {
    id: "demo-overcoat",
    name: "Camel overcoat",
    category: "outerwear",
    garment: "coat",
    colors: ["camel"],
    brand: "Atelier Nord",
    price: 58000,
    purchased: "2022-11-12",
    seasons: ["winter"],
    tags: ["investment", "classic"],
    favorite: true,
    notes: "Wool-cashmere. Professional clean only.",
  },
  {
    id: "demo-trench",
    name: "Trench coat",
    category: "outerwear",
    garment: "coat",
    colors: ["beige"],
    brand: "Harbour & Co.",
    price: 34000,
    purchased: "2021-04-01",
    seasons: ["spring", "autumn"],
    tags: ["classic"],
  },
  {
    id: "demo-trousers-grey",
    name: "Pleated wool trousers",
    category: "bottom",
    garment: "trousers",
    colors: ["grey"],
    brand: "Maison Calder",
    price: 18000,
    purchased: "2023-02-10",
    seasons: ["autumn", "winter", "spring"],
    tags: ["tailoring", "work"],
  },
  {
    id: "demo-trousers-black",
    name: "Tailored trousers",
    category: "bottom",
    garment: "trousers",
    colors: ["black"],
    brand: "Studio Ostra",
    price: 16000,
    purchased: "2024-01-15",
    seasons: ALL,
    tags: ["tailoring"],
  },
  {
    id: "demo-jeans",
    name: "Straight-leg jeans",
    category: "bottom",
    garment: "jeans",
    colors: ["denim"],
    brand: "Indigo Works",
    price: 12800,
    purchased: "2023-06-20",
    seasons: ALL,
    tags: ["denim"],
    favorite: true,
  },
  {
    id: "demo-jeans-ecru",
    name: "Ecru jeans",
    category: "bottom",
    garment: "jeans",
    colors: ["ivory"],
    brand: "Indigo Works",
    price: 12800,
    purchased: "2025-04-02",
    seasons: WARM,
    tags: ["denim"],
  },
  {
    id: "demo-skirt",
    name: "Satin midi skirt",
    category: "bottom",
    garment: "skirt",
    colors: ["rust"],
    brand: "Vintage",
    price: 6500,
    purchased: "2024-08-24",
    seasons: ["summer", "autumn"],
    tags: ["evening"],
  },
  {
    id: "demo-shorts",
    name: "Linen shorts",
    category: "bottom",
    garment: "shorts",
    colors: ["beige"],
    brand: "Field & Loom",
    price: 7000,
    purchased: "2025-06-10",
    seasons: ["summer"],
    tags: ["linen", "holiday"],
  },
  {
    id: "demo-slip-dress",
    name: "Bias-cut slip dress",
    category: "dress",
    garment: "dress",
    colors: ["black"],
    brand: "Maison Calder",
    price: 19000,
    purchased: "2024-12-05",
    seasons: ALL,
    tags: ["evening"],
    favorite: true,
  },
  {
    id: "demo-linen-dress",
    name: "Linen midi dress",
    category: "dress",
    garment: "dress",
    colors: ["green"],
    brand: "Field & Loom",
    price: 15500,
    purchased: "2025-05-21",
    seasons: WARM,
    tags: ["linen", "holiday"],
  },
  {
    id: "demo-sneakers",
    name: "Leather sneakers",
    category: "shoes",
    garment: "sneaker",
    colors: ["white"],
    brand: "Pace Atelier",
    price: 13500,
    purchased: "2024-04-09",
    seasons: ALL,
    tags: ["everyday"],
    favorite: true,
  },
  {
    id: "demo-loafers-brown",
    name: "Penny loafers",
    category: "shoes",
    garment: "loafer",
    colors: ["brown"],
    brand: "Calder Shoemakers",
    price: 29000,
    purchased: "2022-10-01",
    seasons: ALL,
    tags: ["classic"],
  },
  {
    id: "demo-loafers-black",
    name: "Polished loafers",
    category: "shoes",
    garment: "loafer",
    colors: ["black"],
    brand: "Calder Shoemakers",
    price: 29000,
    purchased: "2024-02-18",
    seasons: ALL,
    tags: ["work"],
  },
  {
    id: "demo-boots",
    name: "Chelsea boots",
    category: "shoes",
    garment: "boot",
    colors: ["black"],
    brand: "Calder Shoemakers",
    price: 32000,
    purchased: "2023-11-03",
    seasons: COLD,
    tags: ["classic"],
  },
  {
    id: "demo-tote",
    name: "Leather tote",
    category: "bag",
    garment: "tote",
    colors: ["camel"],
    brand: "Atelier Nord",
    price: 38000,
    purchased: "2023-08-30",
    seasons: ALL,
    tags: ["work", "travel"],
    favorite: true,
  },
  {
    id: "demo-crossbody",
    name: "Small crossbody",
    category: "bag",
    garment: "crossbody",
    colors: ["black", "gold"],
    brand: "Maison Calder",
    price: 24000,
    purchased: "2024-12-05",
    seasons: ALL,
    tags: ["evening"],
  },
  {
    id: "demo-scarf-wool",
    name: "Wool scarf",
    category: "accessory",
    garment: "scarf",
    colors: ["burgundy"],
    brand: "Atelier Nord",
    price: 9500,
    purchased: "2023-12-01",
    seasons: COLD,
    tags: ["knitwear"],
  },
  {
    id: "demo-scarf-silk",
    name: "Silk square scarf",
    category: "accessory",
    garment: "scarf",
    colors: ["navy"],
    brand: "Vintage",
    price: 3000,
    purchased: "2021-07-14",
    seasons: ALL,
    tags: ["silk"],
  },
  {
    id: "demo-belt",
    name: "Leather belt",
    category: "accessory",
    garment: "belt",
    colors: ["black", "gold"],
    brand: "Calder Shoemakers",
    price: 8500,
    purchased: "2022-10-01",
    seasons: ALL,
    tags: ["classic"],
  },
  {
    id: "demo-sunglasses",
    name: "Tortoiseshell sunglasses",
    category: "accessory",
    garment: "sunglasses",
    colors: ["brown"],
    brand: "Lumen Optics",
    price: 17500,
    purchased: "2024-05-30",
    seasons: WARM,
    tags: ["holiday"],
  },
];

const SEED_OUTFITS: {
  id: string;
  name: string;
  occasion: Occasion;
  seasons: Season[];
  notes?: string;
  items: string[];
}[] = [
  {
    id: "demo-outfit-monday",
    name: "Monday, considered",
    occasion: "work",
    seasons: ["autumn", "spring"],
    notes: "Swap the crossbody for the tote on office days.",
    items: ["demo-blazer-charcoal", "demo-oxford", "demo-trousers-grey", "demo-loafers-black", "demo-crossbody"],
  },
  {
    id: "demo-outfit-market",
    name: "Saturday market",
    occasion: "weekend",
    seasons: WARM,
    items: ["demo-tee-ivory", "demo-jeans", "demo-sneakers", "demo-tote", "demo-sunglasses"],
  },
  {
    id: "demo-outfit-gallery",
    name: "Gallery opening",
    occasion: "evening",
    seasons: ["autumn", "winter"],
    items: ["demo-blazer-charcoal", "demo-slip-dress", "demo-boots", "demo-crossbody"],
  },
  {
    id: "demo-outfit-frost",
    name: "First frost",
    occasion: "everyday",
    seasons: ["winter"],
    items: ["demo-overcoat", "demo-merino", "demo-jeans", "demo-boots", "demo-scarf-wool"],
  },
  {
    id: "demo-outfit-coast",
    name: "Coastal weekend",
    occasion: "travel",
    seasons: ["summer"],
    notes: "Packs into one carry-on with the linen dress.",
    items: ["demo-linen-shirt", "demo-shorts", "demo-sneakers", "demo-tote", "demo-sunglasses"],
  },
];

const SEED_TIME = "2026-11-02T09:00:00.000Z";

export function buildSeedItems(): Item[] {
  return SEED_ITEMS.map((s, i) => {
    const created = new Date(Date.parse(SEED_TIME) - i * 3_600_000).toISOString();
    return {
      id: s.id,
      name: s.name,
      category: s.category,
      subcategory: s.subcategory ?? null,
      colors: s.colors,
      brand: s.brand ?? null,
      priceCents: s.price ?? null,
      currency: "USD",
      purchasedOn: s.purchased ?? null,
      seasons: s.seasons ?? [],
      tags: s.tags ?? [],
      notes: s.notes ?? null,
      garment: s.garment,
      image: illustrationFor(s.category, s.colors, s.garment),
      isFavorite: s.favorite ?? false,
      archivedAt: null,
      createdAt: created,
      updatedAt: created,
    };
  });
}

export function buildSeedOutfits(items: Item[] = buildSeedItems()): Outfit[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  return SEED_OUTFITS.map((o, index) => {
    const entries = o.items
      .map((id) => byId.get(id))
      .filter((i): i is Item => Boolean(i))
      .map((i) => ({
        itemId: i.id,
        category: i.category,
        aspect: i.image.type === "illustration" ? garmentAspect(i.image.garment) : i.image.aspect,
      }));
    const created = new Date(Date.parse(SEED_TIME) + (index + 1) * 86_400_000).toISOString();
    return {
      id: o.id,
      name: o.name,
      occasion: o.occasion,
      seasons: o.seasons,
      notes: o.notes ?? null,
      pieces: arrange(entries),
      createdAt: created,
      updatedAt: created,
    };
  });
}

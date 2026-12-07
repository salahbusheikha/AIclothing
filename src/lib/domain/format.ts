import type { Item } from "./types";
import { CATEGORY_LABELS } from "./catalog";

export function formatPrice(cents: number | null, currency = "USD"): string | null {
  if (cents == null) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatMonthYear(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(`${iso.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function pluralize(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** Text used by wardrobe search. */
export function itemSearchText(item: Item): string {
  return [
    item.name,
    item.brand,
    item.subcategory,
    CATEGORY_LABELS[item.category].one,
    ...item.colors,
    ...item.tags,
    ...item.seasons,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function createId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

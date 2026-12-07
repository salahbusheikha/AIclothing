"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, type Category, type Item } from "@/lib/domain/types";
import { CATEGORY_LABELS } from "@/lib/domain/catalog";
import { itemSearchText } from "@/lib/domain/format";
import { ItemVisual } from "@/components/garment/item-visual";
import { DRAG_MIME } from "./studio-canvas";

interface StudioDrawerProps {
  items: Item[];
  onCanvas: Set<string>;
  onToggle: (item: Item) => void;
}

/**
 * The wardrobe as a source of pieces. On phones: a horizontal strip under the canvas.
 * On desktop: a scrolling column beside it; pieces can also be dragged onto the canvas.
 */
export function StudioDrawer({ items, onCanvas, onToggle }: StudioDrawerProps) {
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");

  const available = useMemo(() => items.filter((i) => !i.archivedAt), [items]);
  const categories = useMemo(() => CATEGORIES.filter((c) => available.some((i) => i.category === c)), [available]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return available.filter(
      (i) => (category === "all" || i.category === category) && (!q || itemSearchText(i).includes(q)),
    );
  }, [available, category, query]);

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex items-center justify-between gap-4">
        <div className="flex scrollbar-none gap-5 overflow-x-auto">
          {(["all", ...categories] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`shrink-0 border-b py-1.5 text-[13px] transition-colors ${
                category === c ? "border-ink text-ink" : "text-muted hover:text-ink border-transparent"
              }`}
            >
              {c === "all" ? "All" : CATEGORY_LABELS[c].many}
            </button>
          ))}
        </div>
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search"
        aria-label="Search pieces"
        className="border-line placeholder:text-faint focus:border-ink mt-3 hidden h-9 w-full border-0 border-b bg-transparent px-0 text-[14px] focus:ring-0 focus:outline-none md:block"
      />

      {available.length === 0 ? (
        <p className="text-muted py-10 text-sm">Add pieces to your wardrobe to start styling.</p>
      ) : (
        <ul className="-mx-5 mt-4 flex scrollbar-none gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:min-h-0 md:flex-1 md:grid-cols-3 md:gap-3 md:overflow-y-auto md:px-0 md:pr-1">
          {visible.map((item) => {
            const placed = onCanvas.has(item.id);
            return (
              <li key={item.id} className="w-24 shrink-0 md:w-auto">
                <button
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(DRAG_MIME, item.id);
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => onToggle(item)}
                  aria-pressed={placed}
                  aria-label={`${item.name}${placed ? ", on canvas. Activate to remove." : ". Add to canvas."}`}
                  className="group block w-full text-left"
                >
                  <div
                    className={`bg-paper-deep relative aspect-[4/5] transition-shadow ${
                      placed
                        ? "ring-ink ring-1 ring-inset"
                        : "group-hover:ring-line group-hover:ring-1 group-hover:ring-inset"
                    }`}
                  >
                    <div className="absolute inset-[14%]">
                      <ItemVisual image={item.image} alt="" />
                    </div>
                    {placed && <span className="eyebrow text-ink absolute top-1.5 right-2 text-[9px]">Added</span>}
                  </div>
                  <p className="text-muted mt-1.5 truncate text-[11px]">{item.name}</p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

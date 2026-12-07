"use client";

import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";
import { CATEGORIES, type Category } from "@/lib/domain/types";
import { CATEGORY_LABELS } from "@/lib/domain/catalog";
import { itemSearchText, pluralize } from "@/lib/domain/format";
import { useData } from "@/lib/data/store";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button";
import { DataGate } from "@/components/layout/data-gate";
import { ItemTile } from "./item-tile";

type Filter = Category | "all" | "favorites" | "archived";

export function WardrobeView() {
  return (
    <DataGate>
      <Wardrobe />
    </DataGate>
  );
}

function Wardrobe() {
  const { items, mode } = useData();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const active = useMemo(() => items.filter((i) => !i.archivedAt), [items]);
  const archivedCount = items.length - active.length;

  const counts = useMemo(() => {
    const c = new Map<Filter, number>([["all", active.length]]);
    for (const i of active) c.set(i.category, (c.get(i.category) ?? 0) + 1);
    c.set("favorites", active.filter((i) => i.isFavorite).length);
    return c;
  }, [active]);

  const visible = useMemo(() => {
    const pool = filter === "archived" ? items.filter((i) => i.archivedAt) : active;
    return pool.filter((i) => {
      if (filter === "favorites" && !i.isFavorite) return false;
      if (filter !== "all" && filter !== "favorites" && filter !== "archived" && i.category !== filter) return false;
      return !deferredQuery || itemSearchText(i).includes(deferredQuery);
    });
  }, [items, active, filter, deferredQuery]);

  if (items.length === 0) return <EmptyWardrobe demo={mode === "demo"} />;

  const tabs: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    ...CATEGORIES.filter((c) => counts.get(c)).map((c) => ({ key: c as Filter, label: CATEGORY_LABELS[c].many })),
    ...(counts.get("favorites") ? [{ key: "favorites" as Filter, label: "Favourites" }] : []),
    ...(archivedCount ? [{ key: "archived" as Filter, label: "Archived" }] : []),
  ];

  return (
    <>
      <PageHeader
        eyebrow={pluralize(active.length, "piece")}
        title="Wardrobe"
        aside={<ButtonLink href="/wardrobe/new">Add a piece</ButtonLink>}
      />

      <div className="border-line/70 bg-paper/95 sticky top-12 z-30 -mx-5 mb-8 flex flex-col gap-3 border-b px-5 pt-2 pb-3 backdrop-blur md:top-16 md:-mx-10 md:flex-row md:items-center md:justify-between md:px-10 md:pt-3">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="-mx-5 flex scrollbar-none gap-6 overflow-x-auto px-5 md:mx-0 md:px-0"
        >
          {tabs.map((t) => {
            const selected = filter === t.key;
            const count = t.key === "archived" ? archivedCount : (counts.get(t.key) ?? 0);
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(t.key)}
                className={`relative shrink-0 py-1.5 text-[13px] transition-colors ${selected ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {t.label}
                <sup className="text-faint ml-0.5 text-[10px]">{count}</sup>
                {selected && (
                  <motion.span layoutId="wardrobe-tab" className="bg-ink absolute inset-x-0 bottom-0 h-px" />
                )}
              </button>
            );
          })}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search colour, brand, tag…"
          aria-label="Search your wardrobe"
          className="border-line placeholder:text-faint focus:border-ink h-9 w-full border-0 border-b bg-transparent px-0 text-[14px] focus:ring-0 focus:outline-none md:w-64"
        />
      </div>

      {visible.length === 0 ? (
        <p className="text-muted py-20 text-center font-serif text-2xl">Nothing matches “{query || "this filter"}”.</p>
      ) : (
        <motion.ul
          layout
          className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 md:gap-y-12 lg:grid-cols-4 xl:grid-cols-5"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((item, i) => (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.5, delay: Math.min(i, 12) * 0.03, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                <ItemTile item={item} priority={i < 4} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </>
  );
}

function EmptyWardrobe({ demo }: { demo: boolean }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start py-20 md:py-32">
      <p className="eyebrow text-muted">Your wardrobe</p>
      <h1 className="mt-4 font-serif text-5xl leading-[0.95] md:text-7xl">Begin with one piece you love.</h1>
      <p className="text-ink-soft mt-6 max-w-md text-[15px] leading-relaxed">
        Photograph it flat on a plain floor or hanging against a light wall, in daylight. Clean photos make the Studio
        sing.
      </p>
      <div className="mt-10 flex items-center gap-8">
        <ButtonLink href="/wardrobe/new">Add your first piece</ButtonLink>
        {demo && (
          <ButtonLink href="/account" variant="quiet">
            Restore demo wardrobe
          </ButtonLink>
        )}
      </div>
    </div>
  );
}

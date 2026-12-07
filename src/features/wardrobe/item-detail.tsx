"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { CATEGORY_LABELS, SEASON_LABELS, paletteColor } from "@/lib/domain/catalog";
import { formatMonthYear, formatPrice, pluralize } from "@/lib/domain/format";
import { useData, useDataStore, useItem, useItemMap } from "@/lib/data/store";
import { ItemVisual } from "@/components/garment/item-visual";
import { Button, ButtonLink } from "@/components/ui/button";
import { Swatch } from "@/components/ui/chip";
import { ConfirmSheet } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { DataGate } from "@/components/layout/data-gate";
import { OutfitCanvas } from "@/features/studio/outfit-canvas";

export function ItemDetailView({ itemId }: { itemId: string }) {
  return (
    <DataGate placeholder={<div className="bg-paper-deep mt-12 aspect-[4/5] max-w-xl animate-pulse" />}>
      <ItemDetail itemId={itemId} />
    </DataGate>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-line grid grid-cols-[7.5rem_1fr] gap-4 border-t py-3.5 text-[14px]">
      <dt className="eyebrow text-muted pt-0.5">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function ItemDetail({ itemId }: { itemId: string }) {
  const item = useItem(itemId);
  const { outfits } = useData();
  const itemMap = useItemMap();
  const store = useDataStore();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const usedIn = useMemo(() => outfits.filter((o) => o.pieces.some((p) => p.itemId === itemId)), [outfits, itemId]);

  if (!item) {
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-3xl">This piece isn’t in your wardrobe.</p>
        <ButtonLink href="/wardrobe" variant="quiet" className="mt-4">
          Back to wardrobe
        </ButtonLink>
      </div>
    );
  }

  const price = formatPrice(item.priceCents, item.currency);
  const purchased = formatMonthYear(item.purchasedOn);

  async function update(fields: Parameters<typeof store.updateItem>[1], message: string) {
    try {
      await store.updateItem(itemId, fields);
      toast(message);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update.", "error");
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await store.deleteItem(itemId);
      toast("Piece deleted");
      router.push("/wardrobe");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete.", "error");
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <article className="pt-6 md:pt-12">
      <Link href="/wardrobe" className="eyebrow text-muted hover:text-ink">
        ← Wardrobe
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="bg-paper-deep relative aspect-[4/5] md:sticky md:top-24 md:mx-auto md:w-full md:max-w-[calc((100dvh-8rem)*0.8)] md:self-start"
        >
          <div className="absolute inset-[9%]">
            <ItemVisual image={item.image} alt={item.name} size="full" />
          </div>
        </motion.div>

        <div>
          <p className="eyebrow text-muted">
            {CATEGORY_LABELS[item.category].one}
            {item.subcategory && ` · ${item.subcategory}`}
            {item.archivedAt && " · Archived"}
          </p>
          <h1 className="mt-3 font-serif text-5xl leading-[0.95] md:text-6xl">{item.name}</h1>
          {item.brand && <p className="text-ink-soft mt-3 text-[15px]">{item.brand}</p>}

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <ButtonLink href={`/studio?item=${item.id}`}>Style this piece</ButtonLink>
            <button
              type="button"
              onClick={() =>
                void update(
                  { isFavorite: !item.isFavorite },
                  item.isFavorite ? "Removed from favourites" : "Added to favourites",
                )
              }
              aria-pressed={item.isFavorite}
              className="text-sm underline-offset-4 hover:underline"
            >
              {item.isFavorite ? "In favourites" : "Add to favourites"}
            </button>
            <Link href={`/wardrobe/${item.id}/edit`} className="text-sm underline-offset-4 hover:underline">
              Edit
            </Link>
          </div>

          <dl className="border-line mt-10 border-b">
            {item.colors.length > 0 && (
              <Row label="Colour">
                <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  {item.colors.map((key) => {
                    const c = paletteColor(key);
                    return c ? (
                      <span key={key} className="inline-flex items-center gap-2">
                        <Swatch hex={c.hex} label={c.label} size="sm" />
                        {c.label}
                      </span>
                    ) : null;
                  })}
                </span>
              </Row>
            )}
            {item.seasons.length > 0 && (
              <Row label="Seasons">{item.seasons.map((s) => SEASON_LABELS[s]).join(", ")}</Row>
            )}
            {price && <Row label="Price">{price}</Row>}
            {purchased && <Row label="Purchased">{purchased}</Row>}
            {item.tags.length > 0 && <Row label="Tags">{item.tags.join(", ")}</Row>}
            {item.notes && <Row label="Notes">{item.notes}</Row>}
            <Row label="In outfits">{usedIn.length ? pluralize(usedIn.length, "outfit") : "Not styled yet"}</Row>
          </dl>

          {usedIn.length > 0 && (
            <section className="mt-12">
              <h2 className="eyebrow text-muted">Appears in</h2>
              <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {usedIn.map((o) => (
                  <li key={o.id}>
                    <Link href={`/outfits/${o.id}`} className="group block">
                      <OutfitCanvas pieces={o.pieces} items={itemMap} />
                      <p className="mt-2 truncate text-[13px] group-hover:underline">{o.name}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="border-line mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t pt-6">
            <Button
              variant="quiet"
              className="text-muted"
              onClick={() =>
                void update(
                  { archivedAt: item.archivedAt ? null : new Date().toISOString() },
                  item.archivedAt ? "Restored to wardrobe" : "Archived. Outfits keep this piece.",
                )
              }
            >
              {item.archivedAt ? "Restore from archive" : "Archive (sold, donated…)"}
            </Button>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Delete piece
            </Button>
          </div>
        </div>
      </div>

      <ConfirmSheet
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void remove()}
        busy={busy}
        destructive
        title="Delete this piece?"
        description={
          usedIn.length
            ? `It appears in ${pluralize(usedIn.length, "outfit")} and will be removed from them. Archiving keeps your outfits intact instead.`
            : "This can’t be undone."
        }
        confirmLabel="Delete"
      />
    </article>
  );
}

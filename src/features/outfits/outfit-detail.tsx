"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Item } from "@/lib/domain/types";
import { OCCASION_LABELS, SEASON_LABELS } from "@/lib/domain/catalog";
import { formatPrice } from "@/lib/domain/format";
import { useDataStore, useItemMap, useOutfit } from "@/lib/data/store";
import { ItemVisual } from "@/components/garment/item-visual";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmSheet } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { DataGate } from "@/components/layout/data-gate";
import { OutfitCanvas } from "@/features/studio/outfit-canvas";

export function OutfitDetailView({ outfitId }: { outfitId: string }) {
  return (
    <DataGate placeholder={<div className="bg-paper-deep mt-12 aspect-[4/5] max-w-xl animate-pulse" />}>
      <OutfitDetail outfitId={outfitId} />
    </DataGate>
  );
}

function OutfitDetail({ outfitId }: { outfitId: string }) {
  const outfit = useOutfit(outfitId);
  const items = useItemMap();
  const store = useDataStore();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!outfit) {
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-3xl">This look isn’t in your Lookbook.</p>
        <ButtonLink href="/outfits" variant="quiet" className="mt-4">
          Back to Lookbook
        </ButtonLink>
      </div>
    );
  }

  const pieces = [...outfit.pieces]
    .sort((a, b) => a.y - b.y)
    .map((p) => items.get(p.itemId))
    .filter((i): i is Item => Boolean(i));
  const total = pieces.reduce((sum, i) => sum + (i.priceCents ?? 0), 0);
  const meta = [outfit.occasion && OCCASION_LABELS[outfit.occasion], ...outfit.seasons.map((s) => SEASON_LABELS[s])]
    .filter(Boolean)
    .join(" · ");

  async function duplicate() {
    if (!outfit) return;
    setBusy(true);
    try {
      const copy = await store.saveOutfit(null, {
        name: `${outfit.name} (copy)`,
        occasion: outfit.occasion,
        seasons: outfit.seasons,
        notes: outfit.notes,
        pieces: outfit.pieces,
      });
      toast("Duplicated");
      router.push(`/studio/${copy.id}`);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not duplicate.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await store.deleteOutfit(outfitId);
      toast("Look deleted");
      router.push("/outfits");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete.", "error");
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <article className="pt-6 md:pt-12">
      <Link href="/outfits" className="eyebrow text-muted hover:text-ink">
        ← Lookbook
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="md:sticky md:top-24 md:mx-auto md:w-full md:max-w-[calc((100dvh-8rem)*0.8)] md:self-start"
        >
          <OutfitCanvas pieces={outfit.pieces} items={items} size="full" />
        </motion.div>

        <div>
          {meta && <p className="eyebrow text-muted">{meta}</p>}
          <h1 className="mt-3 font-serif text-5xl leading-[0.95] md:text-6xl">{outfit.name}</h1>
          {outfit.notes && <p className="text-ink-soft mt-5 max-w-md text-[15px] leading-relaxed">{outfit.notes}</p>}

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <ButtonLink href={`/studio/${outfit.id}`}>Edit in Studio</ButtonLink>
            <Button variant="quiet" onClick={() => void duplicate()} disabled={busy}>
              Duplicate
            </Button>
          </div>

          <section className="mt-12">
            <h2 className="eyebrow text-muted">The pieces</h2>
            <ul className="border-line mt-3 border-b">
              {pieces.map((item) => (
                <li key={item.id} className="border-line border-t">
                  <Link href={`/wardrobe/${item.id}`} className="group flex items-center gap-4 py-3">
                    <div className="bg-paper-deep relative h-16 w-13 shrink-0">
                      <div className="absolute inset-[12%]">
                        <ItemVisual image={item.image} alt="" />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] group-hover:underline">{item.name}</p>
                      {item.brand && <p className="text-muted truncate text-[12px]">{item.brand}</p>}
                    </div>
                    {item.priceCents != null && (
                      <span className="text-muted text-[13px]">{formatPrice(item.priceCents, item.currency)}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            {total > 0 && (
              <p className="text-muted mt-3 flex justify-between text-[13px]">
                <span>Value of this look</span>
                <span>{formatPrice(total)}</span>
              </p>
            )}
          </section>

          <div className="border-line mt-14 border-t pt-6">
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Delete look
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
        title="Delete this look?"
        description="The pieces stay in your wardrobe."
        confirmLabel="Delete"
      />
    </article>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { OCCASIONS, type Occasion } from "@/lib/domain/types";
import { OCCASION_LABELS } from "@/lib/domain/catalog";
import { pluralize } from "@/lib/domain/format";
import { useData, useItemMap } from "@/lib/data/store";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button";
import { DataGate } from "@/components/layout/data-gate";
import { OutfitCanvas } from "@/features/studio/outfit-canvas";

export function LookbookView() {
  return (
    <DataGate>
      <Lookbook />
    </DataGate>
  );
}

function Lookbook() {
  const { outfits } = useData();
  const items = useItemMap();
  const [occasion, setOccasion] = useState<Occasion | "all">("all");

  const occasions = useMemo(() => OCCASIONS.filter((o) => outfits.some((x) => x.occasion === o)), [outfits]);
  const visible = useMemo(
    () => (occasion === "all" ? outfits : outfits.filter((o) => o.occasion === occasion)),
    [outfits, occasion],
  );

  if (outfits.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-start py-20 md:py-32">
        <p className="eyebrow text-muted">Lookbook</p>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] md:text-7xl">Your first look starts in the Studio.</h1>
        <p className="text-ink-soft mt-6 max-w-md text-[15px] leading-relaxed">
          Lay pieces out on the canvas, arrange them, and save the combinations worth remembering.
        </p>
        <ButtonLink href="/studio" className="mt-10">
          Open the Studio
        </ButtonLink>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={pluralize(outfits.length, "look")}
        title="Lookbook"
        aside={<ButtonLink href="/studio">New look</ButtonLink>}
      />
      {occasions.length > 1 && (
        <div
          role="tablist"
          aria-label="Filter by occasion"
          className="border-line/70 mb-8 flex scrollbar-none gap-6 overflow-x-auto border-b pb-3"
        >
          {(["all", ...occasions] as const).map((o) => (
            <button
              key={o}
              role="tab"
              aria-selected={occasion === o}
              onClick={() => setOccasion(o)}
              className={`relative shrink-0 py-1.5 text-[13px] ${occasion === o ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              {o === "all" ? "All" : OCCASION_LABELS[o]}
              {occasion === o && (
                <motion.span layoutId="lookbook-tab" className="bg-ink absolute inset-x-0 bottom-0 h-px" />
              )}
            </button>
          ))}
        </div>
      )}
      <motion.ul layout className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((outfit, i) => (
            <motion.li
              key={outfit.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.6, delay: Math.min(i, 8) * 0.05, ease: [0.22, 1, 0.36, 1] },
              }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <Link href={`/outfits/${outfit.id}`} className="group block">
                <div className="overflow-hidden">
                  <OutfitCanvas
                    pieces={outfit.pieces}
                    items={items}
                    className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                  />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h2 className="truncate font-serif text-2xl leading-tight">{outfit.name}</h2>
                  {outfit.occasion && (
                    <span className="eyebrow text-muted shrink-0">{OCCASION_LABELS[outfit.occasion]}</span>
                  )}
                </div>
                <p className="text-muted mt-1 text-[13px]">{pluralize(outfit.pieces.length, "piece")}</p>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}

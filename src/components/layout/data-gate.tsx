"use client";

import type { ReactNode } from "react";
import { useData, useDataStore } from "@/lib/data/store";
import { Button } from "@/components/ui/button";

/**
 * Renders children once the wardrobe has loaded.
 * While loading, shows a paper-toned placeholder shaped like the page (no spinners).
 */
export function DataGate({ children, placeholder }: { children: ReactNode; placeholder?: ReactNode }) {
  const { status, error } = useData();
  const store = useDataStore();

  if (status === "loading") return <>{placeholder ?? <GridPlaceholder />}</>;
  if (status === "error") {
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-3xl">We couldn’t open your wardrobe.</p>
        <p className="text-muted mt-3 text-sm">{error}</p>
        <Button className="mt-8" variant="secondary" onClick={() => void store.reload()}>
          Try again
        </Button>
      </div>
    );
  }
  return <>{children}</>;
}

export function GridPlaceholder({ count = 10 }: { count?: number }) {
  return (
    <div aria-hidden className="grid grid-cols-2 gap-x-4 gap-y-8 pt-32 md:grid-cols-4 md:gap-x-6 xl:grid-cols-5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="bg-paper-deep aspect-[4/5] animate-pulse" />
          <div className="bg-paper-deep mt-3 h-3 w-2/3" />
        </div>
      ))}
    </div>
  );
}

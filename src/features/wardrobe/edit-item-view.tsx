"use client";

import { useItem } from "@/lib/data/store";
import { DataGate } from "@/components/layout/data-gate";
import { ButtonLink } from "@/components/ui/button";
import { ItemForm } from "./item-form";

export function EditItemView({ itemId }: { itemId: string }) {
  return (
    <DataGate placeholder={null}>
      <EditItem itemId={itemId} />
    </DataGate>
  );
}

function EditItem({ itemId }: { itemId: string }) {
  const item = useItem(itemId);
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
  // Keyed so the form resets if a different item is opened while this route is kept alive.
  return <ItemForm key={item.id} item={item} />;
}

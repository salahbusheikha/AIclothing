import { Suspense } from "react";
import { ItemDetailView } from "@/features/wardrobe/item-detail";

export default function ItemPage({ params }: PageProps<"/wardrobe/[itemId]">) {
  return (
    <Suspense fallback={null}>
      {params.then(({ itemId }) => (
        <ItemDetailView itemId={itemId} />
      ))}
    </Suspense>
  );
}

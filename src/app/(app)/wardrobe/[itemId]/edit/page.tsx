import { Suspense } from "react";
import { EditItemView } from "@/features/wardrobe/edit-item-view";

export default function EditItemPage({ params }: PageProps<"/wardrobe/[itemId]/edit">) {
  return (
    <Suspense fallback={null}>
      {params.then(({ itemId }) => (
        <EditItemView itemId={itemId} />
      ))}
    </Suspense>
  );
}

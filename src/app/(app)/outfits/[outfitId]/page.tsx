import { Suspense } from "react";
import { OutfitDetailView } from "@/features/outfits/outfit-detail";

export default function OutfitPage({ params }: PageProps<"/outfits/[outfitId]">) {
  return (
    <Suspense fallback={null}>
      {params.then(({ outfitId }) => (
        <OutfitDetailView outfitId={outfitId} />
      ))}
    </Suspense>
  );
}

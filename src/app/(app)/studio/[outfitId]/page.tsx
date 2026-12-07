import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioView } from "@/features/studio/studio-view";

export const metadata: Metadata = { title: "Studio" };

export default function EditOutfitPage({ params }: PageProps<"/studio/[outfitId]">) {
  return (
    <Suspense fallback={null}>
      {params.then(({ outfitId }) => (
        <StudioView outfitId={outfitId} />
      ))}
    </Suspense>
  );
}

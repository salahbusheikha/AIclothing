import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioView } from "@/features/studio/studio-view";

export const metadata: Metadata = { title: "Studio" };

export default function StudioPage({ searchParams }: PageProps<"/studio">) {
  return (
    <Suspense fallback={null}>
      {searchParams.then((sp) => (
        <StudioView seedItemId={typeof sp.item === "string" ? sp.item : undefined} />
      ))}
    </Suspense>
  );
}

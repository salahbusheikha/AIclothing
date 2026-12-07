import type { Metadata } from "next";
import { LookbookView } from "@/features/outfits/lookbook-view";

export const metadata: Metadata = { title: "Lookbook" };

export default function OutfitsPage() {
  return <LookbookView />;
}

import type { Metadata } from "next";
import { DataGate } from "@/components/layout/data-gate";
import { ItemForm } from "@/features/wardrobe/item-form";

export const metadata: Metadata = { title: "Add a piece" };

export default function NewItemPage() {
  return (
    <DataGate placeholder={null}>
      <ItemForm />
    </DataGate>
  );
}

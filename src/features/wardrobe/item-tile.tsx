import Link from "next/link";
import type { Item } from "@/lib/domain/types";
import { ItemVisual } from "@/components/garment/item-visual";

/** A wardrobe piece in the grid: generous image on a paper tile, quiet caption below. */
export function ItemTile({ item, priority = false }: { item: Item; priority?: boolean }) {
  return (
    <Link href={`/wardrobe/${item.id}`} className="group block" prefetch={priority ? true : undefined}>
      <div className="bg-paper-deep relative aspect-[4/5] overflow-hidden">
        <div className="absolute inset-[12%] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
          <ItemVisual image={item.image} alt={item.name} />
        </div>
      </div>
      <p className="mt-3 truncate text-[14px] leading-tight">{item.name}</p>
      {item.brand && <p className="text-muted mt-0.5 truncate text-[12px]">{item.brand}</p>}
    </Link>
  );
}

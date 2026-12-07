import type { CSSProperties } from "react";
import type { Item, OutfitPiece } from "@/lib/domain/types";
import { ItemVisual, itemAspect } from "@/components/garment/item-visual";

/** Position and size for a piece, in CSS relative to its canvas. Shared by viewer and Studio. */
export function pieceStyle(piece: OutfitPiece, item: Item): CSSProperties {
  return {
    left: `${piece.x * 100}%`,
    top: `${piece.y * 100}%`,
    width: `${piece.width * 100}%`,
    aspectRatio: String(itemAspect(item.image)),
    transform: `translate(-50%, -50%) rotate(${piece.rotation}deg)`,
    zIndex: piece.z,
  };
}

export const PIECE_SHADOW = "drop-shadow-[0_10px_14px_rgba(23,21,19,0.12)]";

interface OutfitCanvasProps {
  pieces: OutfitPiece[];
  items: Map<string, Item>;
  className?: string;
  /** Use full-resolution photos (detail views) instead of thumbnails. */
  size?: "thumb" | "full";
}

/** Read-only rendering of an outfit layout at any size (4:5). */
export function OutfitCanvas({ pieces, items, className = "", size = "thumb" }: OutfitCanvasProps) {
  return (
    <div className={`bg-paper-deep relative isolate aspect-[4/5] overflow-hidden ${className}`}>
      {pieces.map((piece) => {
        const item = items.get(piece.itemId);
        if (!item) return null;
        return (
          <div key={piece.itemId} className={`absolute ${PIECE_SHADOW}`} style={pieceStyle(piece, item)}>
            <ItemVisual image={item.image} alt={item.name} size={size} />
          </div>
        );
      })}
    </div>
  );
}

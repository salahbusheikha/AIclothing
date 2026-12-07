/* eslint-disable @next/next/no-img-element -- item photos are signed/blob URLs; next/image adds no value here */
import type { ItemImage } from "@/lib/domain/types";
import { garmentAspect } from "./drawings";
import { GarmentArt } from "./garment-art";

interface ItemVisualProps {
  image: ItemImage;
  alt: string;
  /** "thumb" uses the display-size photo, "full" the original. */
  size?: "thumb" | "full";
  className?: string;
  draggable?: boolean;
}

/** Renders an item's photo or illustration, filling its box and preserving aspect ratio. */
export function ItemVisual({ image, alt, size = "thumb", className = "", draggable = false }: ItemVisualProps) {
  if (image.type === "photo") {
    return (
      <img
        src={size === "full" ? image.fullSrc : image.src}
        alt={alt}
        draggable={draggable}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-contain ${className}`}
      />
    );
  }
  return (
    <GarmentArt
      kind={image.garment}
      color={image.color}
      detail={image.detail}
      title={alt}
      className={`h-full w-full ${className}`}
    />
  );
}

/** Natural width / height of an item's visual, used for canvas layout. */
export function itemAspect(image: ItemImage): number {
  return image.type === "photo" ? image.aspect : garmentAspect(image.garment);
}

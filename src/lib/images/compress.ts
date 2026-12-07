import type { PreparedPhoto } from "@/lib/domain/types";

/**
 * Prepares a user photo for storage, entirely in the browser:
 * - honours EXIF orientation, then re-encodes (which strips EXIF metadata such as GPS location)
 * - scales the original to at most 1600 px and creates a 480 px thumbnail for grids
 * Typical phone photos drop from 3–5 MB to roughly 250–400 KB.
 */
const ORIGINAL_MAX = 1600;
const THUMB_MAX = 480;

async function decode(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Fall back below (e.g. HEIC on browsers that can't decode it via ImageBitmap).
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function encode(source: CanvasImageSource, sw: number, sh: number, max: number, quality: number): Promise<Blob> {
  const scale = Math.min(1, max / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  // JPEG has no transparency; paint the app's paper tone behind any transparent pixels.
  ctx.fillStyle = "#f7f4ef";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process this image."))), "image/jpeg", quality),
  );
}

export async function preparePhoto(file: Blob): Promise<PreparedPhoto> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  const source = await decode(file);
  const width = "naturalWidth" in source ? source.naturalWidth : source.width;
  const height = "naturalHeight" in source ? source.naturalHeight : source.height;
  if (!width || !height) throw new Error("This image could not be read.");
  const [original, thumbnail] = await Promise.all([
    encode(source, width, height, ORIGINAL_MAX, 0.86),
    encode(source, width, height, THUMB_MAX, 0.8),
  ]);
  if ("close" in source) source.close();
  return { original, thumbnail, aspect: width / height };
}

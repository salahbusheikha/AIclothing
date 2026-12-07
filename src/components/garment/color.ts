/** Small colour helpers for deriving garment shading from a single base colour. */

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b]
    .map((v) =>
      Math.round(Math.max(0, Math.min(255, v)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export function mix(hex: string, target: string, amount: number): string {
  const a = parseHex(hex);
  const b = parseHex(target);
  return toHex([0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * amount) as [number, number, number]);
}

export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Tones for a garment drawn in `base`. Dark garments get lighter stitching, light garments darker. */
export function garmentTones(base: string) {
  const dark = luminance(base) < 0.06;
  return {
    base,
    shade: dark ? mix(base, "#ffffff", 0.1) : mix(base, "#000000", 0.12),
    detail: dark ? mix(base, "#ffffff", 0.32) : mix(base, "#000000", 0.38),
    outline: dark ? mix(base, "#000000", 0.25) : mix(base, "#000000", 0.22),
  };
}

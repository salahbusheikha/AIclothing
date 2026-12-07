import type { GarmentKind } from "@/lib/domain/types";
import { DRAWINGS } from "./drawings";
import { garmentTones } from "./color";

interface GarmentArtProps {
  kind: GarmentKind;
  color: string;
  /** Optional override for stitching/hardware colour (e.g. gold buckle). */
  detail?: string;
  className?: string;
  title?: string;
}

/** Renders a technical-flat garment illustration in a given colour. */
export function GarmentArt({ kind, color, detail, className, title }: GarmentArtProps) {
  const d = DRAWINGS[kind];
  const tones = garmentTones(color);
  const detailColor = detail ?? tones.detail;

  return (
    <svg
      viewBox={`0 0 ${d.w} ${d.h}`}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      preserveAspectRatio="xMidYMid meet"
    >
      <g stroke={tones.outline} strokeWidth={1.2} strokeLinejoin="round">
        {d.body.map((p, i) => (
          <path key={`b${i}`} d={p} fill={tones.base} />
        ))}
        {d.shade?.map((p, i) => (
          <path key={`s${i}`} d={p} fill={tones.shade} />
        ))}
        {d.sole?.map((p, i) => (
          <path key={`o${i}`} d={p} fill="#f3efe7" stroke="#cfc8bc" />
        ))}
      </g>
      <g fill="none" stroke={detailColor} strokeLinecap="round" strokeLinejoin="round">
        {d.lines?.map((p, i) => (
          <path key={`l${i}`} d={p} strokeWidth={1.1} strokeDasharray={i % 3 === 2 ? "3 3" : undefined} />
        ))}
        {d.heavy?.map((p, i) => (
          <path key={`h${i}`} d={p} strokeWidth={4} />
        ))}
      </g>
      {d.dots?.map(([cx, cy, r], i) => (
        <circle key={`d${i}`} cx={cx} cy={cy} r={r} fill={detailColor} />
      ))}
    </svg>
  );
}

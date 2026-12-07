import type { ButtonHTMLAttributes } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

/** Toggle chip. Outline when off, solid ink when on. No icons. */
export function Chip({ selected = false, className = "", ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`h-9 shrink-0 border px-3.5 text-[13px] transition-colors duration-200 ${
        selected ? "border-ink bg-ink text-paper" : "border-line text-ink hover:border-ink"
      } ${className}`}
      {...props}
    />
  );
}

interface SwatchProps {
  hex: string;
  label: string;
  selected?: boolean;
  onClick?: () => void;
  size?: "sm" | "md";
}

/** Colour swatch. Selected state is a thin ink ring with a gap, like a fabric sample card. */
export function Swatch({ hex, label, selected, onClick, size = "md" }: SwatchProps) {
  const dim = size === "md" ? "h-8 w-8" : "h-4 w-4";
  const body = (
    <span className={`block ${dim} rounded-full border border-black/10`} style={{ backgroundColor: hex }} aria-hidden />
  );
  if (!onClick) {
    return (
      <span title={label} className="inline-flex">
        {body}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      title={label}
      className={`rounded-full p-[3px] ring-1 transition ${selected ? "ring-ink" : "hover:ring-line ring-transparent"}`}
    >
      {body}
    </button>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Optional line under the title. */
  description?: ReactNode;
}

/**
 * Modal surface: a bottom sheet on phones, a centred panel on larger screens.
 * Closes on Escape and backdrop click; focus moves into the sheet and returns on close.
 */
export function Sheet({ open, onClose, title, description, children }: SheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      const first = panelRef.current?.querySelector<HTMLElement>("input, textarea, button, [href]");
      (first ?? panelRef.current)?.focus();
    });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
          <motion.div
            className="bg-ink/25 absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="pb-safe bg-paper relative max-h-[90dvh] w-full overflow-y-auto px-6 pt-6 md:max-w-md md:px-8 md:pt-8 md:pb-8"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bg-line mx-auto mb-5 h-1 w-10 md:hidden" aria-hidden />
            <h2 id={titleId} className="font-serif text-3xl leading-tight">
              {title}
            </h2>
            {description && <div className="text-muted mt-2 text-sm">{description}</div>}
            <div className="mt-6 pb-6 md:pb-0">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

interface ConfirmProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  destructive?: boolean;
  busy?: boolean;
}

export function ConfirmSheet({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
  destructive,
  busy,
}: ConfirmProps) {
  return (
    <Sheet open={open} onClose={onClose} title={title} description={description}>
      <div className="flex items-center justify-end gap-6">
        <button type="button" onClick={onClose} className="h-11 text-sm underline-offset-4 hover:underline">
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={`text-paper h-11 px-5 text-sm font-medium disabled:opacity-50 ${destructive ? "bg-danger" : "bg-ink"}`}
        >
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </Sheet>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, type Dispatch, type KeyboardEvent, type PointerEvent, type DragEvent } from "react";
import type { Item, OutfitPiece } from "@/lib/domain/types";
import { ItemVisual, itemAspect } from "@/components/garment/item-visual";
import { PIECE_SHADOW } from "./outfit-canvas";
import type { StudioAction } from "./studio-state";

export const DRAG_MIME = "application/x-fitcheck-item";

interface StudioCanvasProps {
  pieces: OutfitPiece[];
  items: Map<string, Item>;
  selectedId: string | null;
  dispatch: Dispatch<StudioAction>;
  /** Called when an item is dropped from the drawer at a canvas position (0–1 units). */
  onDropItem: (itemId: string, x: number, y: number) => void;
}

type Gesture =
  | { kind: "move"; itemId: string; startX: number; startY: number; px: number; py: number; rect: DOMRect }
  | { kind: "transform"; itemId: string; cx: number; cy: number; d0: number; a0: number; w0: number; r0: number };

const deg = (rad: number) => (rad * 180) / Math.PI;

export function StudioCanvas({ pieces, items, selectedId, dispatch, onDropItem }: StudioCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);

  function startMove(e: PointerEvent<HTMLDivElement>, piece: OutfitPiece) {
    if (e.button !== 0 || !canvasRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dispatch({ type: "select", itemId: piece.itemId });
    dispatch({ type: "gesture-start" });
    gesture.current = {
      kind: "move",
      itemId: piece.itemId,
      startX: piece.x,
      startY: piece.y,
      px: e.clientX,
      py: e.clientY,
      rect: canvasRef.current.getBoundingClientRect(),
    };
  }

  function startTransform(e: PointerEvent<HTMLButtonElement>, piece: OutfitPiece) {
    if (!canvasRef.current) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = rect.left + piece.x * rect.width;
    const cy = rect.top + piece.y * rect.height;
    dispatch({ type: "gesture-start" });
    gesture.current = {
      kind: "transform",
      itemId: piece.itemId,
      cx,
      cy,
      d0: Math.max(8, Math.hypot(e.clientX - cx, e.clientY - cy)),
      a0: deg(Math.atan2(e.clientY - cy, e.clientX - cx)),
      w0: piece.width,
      r0: piece.rotation,
    };
  }

  function onPointerMove(e: PointerEvent) {
    const g = gesture.current;
    if (!g) return;
    if (g.kind === "move") {
      dispatch({
        type: "update",
        itemId: g.itemId,
        patch: { x: g.startX + (e.clientX - g.px) / g.rect.width, y: g.startY + (e.clientY - g.py) / g.rect.height },
      });
    } else {
      const d = Math.hypot(e.clientX - g.cx, e.clientY - g.cy);
      let rotation = g.r0 + deg(Math.atan2(e.clientY - g.cy, e.clientX - g.cx)) - g.a0;
      if (e.shiftKey) rotation = Math.round(rotation / 15) * 15;
      dispatch({ type: "update", itemId: g.itemId, patch: { width: g.w0 * (d / g.d0), rotation } });
    }
  }

  function endGesture() {
    if (!gesture.current) return;
    gesture.current = null;
    dispatch({ type: "gesture-end" });
  }

  function onKeyDown(e: KeyboardEvent) {
    const piece = pieces.find((p) => p.itemId === selectedId);
    if (!piece) return;
    const step = e.shiftKey ? 0.05 : 0.01;
    const patch = (p: Partial<OutfitPiece>) => dispatch({ type: "update", itemId: piece.itemId, patch: p });
    const actions: Record<string, () => void> = {
      ArrowLeft: () => patch({ x: piece.x - step }),
      ArrowRight: () => patch({ x: piece.x + step }),
      ArrowUp: () => patch({ y: piece.y - step }),
      ArrowDown: () => patch({ y: piece.y + step }),
      "+": () => patch({ width: piece.width * 1.08 }),
      "=": () => patch({ width: piece.width * 1.08 }),
      "-": () => patch({ width: piece.width / 1.08 }),
      r: () => patch({ rotation: piece.rotation + 15 }),
      R: () => patch({ rotation: piece.rotation - 15 }),
      "]": () => dispatch({ type: "bring-forward", itemId: piece.itemId }),
      "[": () => dispatch({ type: "send-backward", itemId: piece.itemId }),
      Delete: () => dispatch({ type: "remove", itemId: piece.itemId }),
      Backspace: () => dispatch({ type: "remove", itemId: piece.itemId }),
      Escape: () => dispatch({ type: "select", itemId: null }),
    };
    const action = actions[e.key];
    if (action && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      action();
    }
  }

  function onDragOver(e: DragEvent) {
    if (e.dataTransfer.types.includes(DRAG_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    }
  }

  function onDrop(e: DragEvent) {
    const itemId = e.dataTransfer.getData(DRAG_MIME);
    if (!itemId || !canvasRef.current) return;
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    onDropItem(itemId, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  }

  return (
    <div
      ref={canvasRef}
      onPointerDown={(e) => e.target === e.currentTarget && dispatch({ type: "select", itemId: null })}
      onKeyDown={onKeyDown}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className="bg-paper-deep relative isolate mx-auto aspect-[4/5] w-full overflow-hidden select-none"
      aria-label="Outfit canvas"
      role="group"
    >
      {pieces.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
          <p className="text-muted font-serif text-3xl md:text-4xl">An empty frame.</p>
          <p className="text-muted mt-3 max-w-xs text-sm">
            <span className="md:hidden">Tap pieces below to lay them out here.</span>
            <span className="hidden md:inline">Click or drag pieces from your wardrobe to lay them out here.</span>
          </p>
        </div>
      )}

      <AnimatePresence>
        {pieces.map((piece) => {
          const item = items.get(piece.itemId);
          if (!item) return null;
          const selected = piece.itemId === selectedId;
          return (
            <motion.div
              key={piece.itemId}
              role="button"
              tabIndex={0}
              aria-label={`${item.name}${selected ? ", selected" : ""}`}
              aria-pressed={selected}
              onFocus={() => dispatch({ type: "select", itemId: piece.itemId })}
              onPointerDown={(e) => startMove(e, piece)}
              onPointerMove={onPointerMove}
              onPointerUp={endGesture}
              onPointerCancel={endGesture}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.18 } }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute cursor-grab touch-none outline-none active:cursor-grabbing ${PIECE_SHADOW}`}
              style={{
                left: `${piece.x * 100}%`,
                top: `${piece.y * 100}%`,
                width: `${piece.width * 100}%`,
                aspectRatio: String(itemAspect(item.image)),
                x: "-50%",
                y: "-50%",
                rotate: piece.rotation,
                zIndex: piece.z,
              }}
            >
              <ItemVisual image={item.image} alt="" size="full" />
              {selected && (
                <>
                  <span aria-hidden className="border-ink/70 pointer-events-none absolute -inset-2 border" />
                  <button
                    type="button"
                    aria-label="Resize and rotate. Drag to adjust."
                    tabIndex={-1}
                    onPointerDown={(e) => startTransform(e, piece)}
                    onPointerMove={onPointerMove}
                    onPointerUp={endGesture}
                    onPointerCancel={endGesture}
                    className="absolute -right-5 -bottom-5 flex h-8 w-8 touch-none items-center justify-center"
                    style={{ cursor: "nwse-resize" }}
                  >
                    <span className="border-ink bg-paper block h-3.5 w-3.5 rounded-full border" />
                  </button>
                </>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

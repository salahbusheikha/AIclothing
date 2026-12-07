"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { Item, OutfitPiece } from "@/lib/domain/types";
import { useData, useDataStore, useItemMap, useOutfit } from "@/lib/data/store";
import { itemAspect } from "@/components/garment/item-visual";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { DataGate } from "@/components/layout/data-gate";
import { arrange, placeNew } from "./layout-engine";
import { initialStudioState, studioReducer } from "./studio-state";
import { StudioCanvas } from "./studio-canvas";
import { StudioDrawer } from "./studio-drawer";
import { SaveOutfitSheet, type OutfitMeta } from "./save-outfit-sheet";

interface StudioViewProps {
  /** Edit this saved outfit. */
  outfitId?: string;
  /** Add this item to the canvas on arrival ("Style this piece"). */
  seedItemId?: string;
}

export function StudioView(props: StudioViewProps) {
  return (
    <DataGate placeholder={<div className="bg-paper-deep mx-auto mt-24 aspect-[4/5] max-w-lg animate-pulse" />}>
      <Studio {...props} />
    </DataGate>
  );
}

const toEntry = (item: Item) => ({ itemId: item.id, category: item.category, aspect: itemAspect(item.image) });

function Studio({ outfitId, seedItemId }: StudioViewProps) {
  const router = useRouter();
  const store = useDataStore();
  const { items } = useData();
  const itemMap = useItemMap();
  const outfit = useOutfit(outfitId);
  const [state, dispatch] = useReducer(studioReducer, initialStudioState);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load the outfit being edited, once per outfit id.
  const loadedFor = useRef<string | null>(null);
  useEffect(() => {
    if (outfit && loadedFor.current !== outfit.id) {
      loadedFor.current = outfit.id;
      dispatch({ type: "load", pieces: outfit.pieces.filter((p) => itemMap.has(p.itemId)) });
    }
  }, [outfit, itemMap]);

  // "Style this piece": add the requested item to whatever is on the canvas.
  const seeded = useRef<string | null>(null);
  useEffect(() => {
    const item = seedItemId ? itemMap.get(seedItemId) : undefined;
    if (!item || seeded.current === item.id) return;
    seeded.current = item.id;
    addItem(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per seed item
  }, [seedItemId, itemMap]);

  // Undo / redo shortcuts, ignored while typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? "redo" : "undo" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Warn before closing the tab with unsaved work.
  useEffect(() => {
    if (!state.dirty || state.pieces.length === 0) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [state.dirty, state.pieces.length]);

  const onCanvas = useMemo(() => new Set(state.pieces.map((p) => p.itemId)), [state.pieces]);
  const selected = state.pieces.find((p) => p.itemId === state.selectedId);
  const selectedItem = selected ? itemMap.get(selected.itemId) : undefined;

  function existingEntries() {
    return state.pieces.flatMap((piece) => {
      const item = itemMap.get(piece.itemId);
      return item ? [{ piece, category: item.category }] : [];
    });
  }

  function addItem(item: Item, at?: { x: number; y: number }) {
    const piece = placeNew(toEntry(item), existingEntries());
    dispatch({ type: "add", piece: at ? { ...piece, ...at } : piece });
  }

  function toggleItem(item: Item) {
    if (onCanvas.has(item.id)) dispatch({ type: "remove", itemId: item.id });
    else addItem(item);
  }

  function autoArrange() {
    const entries = state.pieces
      .map((p) => itemMap.get(p.itemId))
      .filter((i): i is Item => Boolean(i))
      .map(toEntry);
    dispatch({ type: "replace-all", pieces: arrange(entries) });
  }

  function patchSelected(patch: Partial<OutfitPiece>) {
    if (selected) dispatch({ type: "update", itemId: selected.itemId, patch });
  }

  async function save(meta: OutfitMeta, asNew: boolean) {
    setSaving(true);
    try {
      const saved = await store.saveOutfit(asNew || !outfit ? null : outfit.id, { ...meta, pieces: state.pieces });
      dispatch({ type: "mark-saved" });
      setSaveOpen(false);
      toast(asNew || !outfit ? "Saved to your Lookbook" : "Look updated");
      if (!outfit) {
        // Clear the scratch canvas so the next visit to /studio starts fresh.
        dispatch({ type: "load", pieces: [] });
        seeded.current = null;
      }
      router.push(`/outfits/${saved.id}`);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save this look.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (outfitId && !outfit) {
    return <p className="py-24 text-center font-serif text-3xl">This look no longer exists.</p>;
  }

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  return (
    <div className="pt-5 md:pt-8">
      {/* Title row */}
      <div className="flex items-end justify-between gap-4 pb-4 md:pb-6">
        <div className="min-w-0">
          <p className="eyebrow text-muted">{outfit ? "Editing look" : "Outfit Studio"}</p>
          <h1 className="mt-1.5 truncate font-serif text-4xl leading-none md:text-5xl">{outfit?.name ?? "New look"}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-5">
          <div className="hidden items-center gap-5 md:flex">
            <ToolText onClick={() => dispatch({ type: "undo" })} disabled={!canUndo} label="Undo (⌘Z)">
              Undo
            </ToolText>
            <ToolText onClick={() => dispatch({ type: "redo" })} disabled={!canRedo} label="Redo (⇧⌘Z)">
              Redo
            </ToolText>
            <ToolText onClick={autoArrange} disabled={state.pieces.length < 2}>
              Arrange
            </ToolText>
            <ToolText onClick={() => dispatch({ type: "replace-all", pieces: [] })} disabled={!state.pieces.length}>
              Clear
            </ToolText>
          </div>
          <Button
            onClick={() => setSaveOpen(true)}
            disabled={state.pieces.length === 0}
            size="sm"
            className="md:h-11 md:px-5 md:text-sm"
          >
            Save look
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* Canvas column */}
        <div className="min-w-0">
          <div className="mx-auto w-full" style={{ maxWidth: "min(100%, calc((100dvh - 15rem) * 0.8))" }}>
            <StudioCanvas
              pieces={state.pieces}
              items={itemMap}
              selectedId={state.selectedId}
              dispatch={dispatch}
              onDropItem={(itemId, x, y) => {
                const item = itemMap.get(itemId);
                if (!item) return;
                if (onCanvas.has(itemId)) dispatch({ type: "update", itemId, patch: { x, y } });
                else addItem(item, { x, y });
              }}
            />

            {/* Selection toolbar / mobile tools */}
            <div className="mt-3 flex min-h-10 flex-wrap items-center justify-between gap-x-5 gap-y-2 text-[13px]">
              {selected && selectedItem ? (
                <>
                  <span className="text-muted max-w-[40%] truncate">{selectedItem.name}</span>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <ToolText onClick={() => patchSelected({ width: selected.width / 1.1 })} label="Smaller (−)">
                      Smaller
                    </ToolText>
                    <ToolText onClick={() => patchSelected({ width: selected.width * 1.1 })} label="Larger (+)">
                      Larger
                    </ToolText>
                    <ToolText onClick={() => patchSelected({ rotation: selected.rotation + 15 })} label="Rotate (R)">
                      Rotate
                    </ToolText>
                    <ToolText
                      onClick={() => dispatch({ type: "bring-forward", itemId: selected.itemId })}
                      label="Bring forward (])"
                    >
                      Forward
                    </ToolText>
                    <ToolText
                      onClick={() => dispatch({ type: "send-backward", itemId: selected.itemId })}
                      label="Send backward ([)"
                    >
                      Back
                    </ToolText>
                    <ToolText
                      onClick={() => dispatch({ type: "remove", itemId: selected.itemId })}
                      label="Remove (Delete)"
                    >
                      Remove
                    </ToolText>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-muted hidden md:inline">
                    Drag to move. Pull the corner handle to resize and rotate. Arrow keys nudge.
                  </span>
                  <div className="flex items-center gap-5 md:hidden">
                    <ToolText onClick={() => dispatch({ type: "undo" })} disabled={!canUndo}>
                      Undo
                    </ToolText>
                    <ToolText onClick={() => dispatch({ type: "redo" })} disabled={!canRedo}>
                      Redo
                    </ToolText>
                    <ToolText onClick={autoArrange} disabled={state.pieces.length < 2}>
                      Arrange
                    </ToolText>
                    <ToolText
                      onClick={() => dispatch({ type: "replace-all", pieces: [] })}
                      disabled={!state.pieces.length}
                    >
                      Clear
                    </ToolText>
                  </div>
                  <span className="text-faint">{state.pieces.length} on canvas</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Drawer column */}
        <aside
          aria-label="Your wardrobe"
          className="border-line border-t pt-5 md:sticky md:top-24 md:flex md:h-[calc(100dvh-8rem)] md:flex-col md:self-start md:border-t-0 md:border-l md:pt-0 md:pl-8"
        >
          <p className="eyebrow text-muted mb-3 hidden md:block">Your wardrobe</p>
          <StudioDrawer items={items} onCanvas={onCanvas} onToggle={toggleItem} />
        </aside>
      </div>

      <SaveOutfitSheet
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        existing={outfit}
        busy={saving}
        onSave={save}
      />
    </div>
  );
}

function ToolText({
  children,
  onClick,
  disabled,
  label,
}: {
  children: string;
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      className="text-ink disabled:text-faint text-[13px] underline-offset-4 hover:underline disabled:no-underline"
    >
      {children}
    </button>
  );
}

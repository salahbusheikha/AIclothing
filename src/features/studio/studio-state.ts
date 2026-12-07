import type { OutfitPiece } from "@/lib/domain/types";

/**
 * Outfit Studio state: the pieces on the canvas plus selection, wrapped in undo/redo history.
 *
 * Continuous gestures (dragging, resizing) dispatch many `update` actions. To keep history useful,
 * a gesture is bracketed by `gesture-start` / `gesture-end`, and only the state before the gesture
 * is pushed to history when it ends.
 */

export const MIN_WIDTH = 0.06;
export const MAX_WIDTH = 1.1;
const HISTORY_LIMIT = 80;

export interface StudioState {
  past: OutfitPiece[][];
  pieces: OutfitPiece[];
  future: OutfitPiece[][];
  selectedId: string | null;
  /** Snapshot taken at gesture start; committed to `past` on gesture end. */
  gestureBase: OutfitPiece[] | null;
  /** True when pieces differ from the last load/save. */
  dirty: boolean;
}

export type StudioAction =
  | { type: "load"; pieces: OutfitPiece[] }
  | { type: "add"; piece: OutfitPiece }
  | { type: "remove"; itemId: string }
  | { type: "update"; itemId: string; patch: Partial<Omit<OutfitPiece, "itemId">> }
  | { type: "replace-all"; pieces: OutfitPiece[] }
  | { type: "select"; itemId: string | null }
  | { type: "bring-forward"; itemId: string }
  | { type: "send-backward"; itemId: string }
  | { type: "gesture-start" }
  | { type: "gesture-end" }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "mark-saved" };

export const initialStudioState: StudioState = {
  past: [],
  pieces: [],
  future: [],
  selectedId: null,
  gestureBase: null,
  dirty: false,
};

function clampPiece(p: OutfitPiece): OutfitPiece {
  const width = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, p.width));
  let rotation = ((((p.rotation + 180) % 360) + 360) % 360) - 180;
  if (Math.abs(rotation) < 1.5) rotation = 0; // gentle snap to upright
  return {
    ...p,
    width,
    rotation,
    // Allow pieces to hang slightly off the edge, as in a real flat-lay, but never be lost.
    x: Math.min(1.05, Math.max(-0.05, p.x)),
    y: Math.min(1.05, Math.max(-0.05, p.y)),
  };
}

/** Re-number z so stacking order stays compact and stable. */
function normaliseZ(pieces: OutfitPiece[]): OutfitPiece[] {
  const order = [...pieces].sort((a, b) => a.z - b.z).map((p) => p.itemId);
  return pieces.map((p) => ({ ...p, z: order.indexOf(p.itemId) + 1 }));
}

function commit(state: StudioState, pieces: OutfitPiece[], extra?: Partial<StudioState>): StudioState {
  return {
    ...state,
    past: [...state.past, state.pieces].slice(-HISTORY_LIMIT),
    pieces,
    future: [],
    dirty: true,
    ...extra,
  };
}

function swapZ(pieces: OutfitPiece[], itemId: string, direction: 1 | -1): OutfitPiece[] {
  const sorted = [...normaliseZ(pieces)].sort((a, b) => a.z - b.z);
  const i = sorted.findIndex((p) => p.itemId === itemId);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= sorted.length) return pieces;
  const a = sorted[i];
  const b = sorted[j];
  return sorted.map((p) => (p.itemId === a.itemId ? { ...p, z: b.z } : p.itemId === b.itemId ? { ...p, z: a.z } : p));
}

export function studioReducer(state: StudioState, action: StudioAction): StudioState {
  switch (action.type) {
    case "load":
      return { ...initialStudioState, pieces: normaliseZ(action.pieces.map(clampPiece)) };

    case "add": {
      if (state.pieces.some((p) => p.itemId === action.piece.itemId)) {
        return { ...state, selectedId: action.piece.itemId };
      }
      const maxZ = state.pieces.reduce((m, p) => Math.max(m, p.z), 0);
      return commit(state, [...state.pieces, clampPiece({ ...action.piece, z: maxZ + 1 })], {
        selectedId: action.piece.itemId,
      });
    }

    case "remove":
      return commit(
        state,
        state.pieces.filter((p) => p.itemId !== action.itemId),
        { selectedId: state.selectedId === action.itemId ? null : state.selectedId },
      );

    case "update": {
      const pieces = state.pieces.map((p) => (p.itemId === action.itemId ? clampPiece({ ...p, ...action.patch }) : p));
      // Inside a gesture, history is recorded at gesture end.
      if (state.gestureBase) return { ...state, pieces, dirty: true };
      return commit(state, pieces);
    }

    case "replace-all":
      return commit(state, normaliseZ(action.pieces.map(clampPiece)));

    case "select":
      return { ...state, selectedId: action.itemId };

    case "bring-forward":
      return commit(state, swapZ(state.pieces, action.itemId, 1));

    case "send-backward":
      return commit(state, swapZ(state.pieces, action.itemId, -1));

    case "gesture-start":
      return { ...state, gestureBase: state.pieces };

    case "gesture-end": {
      const base = state.gestureBase;
      if (!base) return state;
      const changed = base !== state.pieces;
      return {
        ...state,
        gestureBase: null,
        past: changed ? [...state.past, base].slice(-HISTORY_LIMIT) : state.past,
        future: changed ? [] : state.future,
      };
    }

    case "undo": {
      const previous = state.past.at(-1);
      if (!previous) return state;
      return {
        ...state,
        past: state.past.slice(0, -1),
        pieces: previous,
        future: [state.pieces, ...state.future],
        dirty: true,
        selectedId: previous.some((p) => p.itemId === state.selectedId) ? state.selectedId : null,
      };
    }

    case "redo": {
      const [next, ...rest] = state.future;
      if (!next) return state;
      return {
        ...state,
        past: [...state.past, state.pieces],
        pieces: next,
        future: rest,
        dirty: true,
        selectedId: next.some((p) => p.itemId === state.selectedId) ? state.selectedId : null,
      };
    }

    case "mark-saved":
      return { ...state, dirty: false };
  }
}

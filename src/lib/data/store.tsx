"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import type { Item, ItemFields, ItemImageInput, Outfit, OutfitDraft } from "@/lib/domain/types";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { DemoRepository } from "./demo-repository";
import type { DataMode, Repository } from "./repository";
import { SupabaseRepository } from "./supabase-repository";

export interface DataState {
  status: "loading" | "ready" | "error";
  mode: DataMode;
  items: Item[];
  outfits: Outfit[];
  error: string | null;
  account: { email: string | null } | null;
}

const INITIAL: DataState = { status: "loading", mode: "demo", items: [], outfits: [], error: null, account: null };

function message(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) return String(error.message);
  return "Something went wrong.";
}

/**
 * Client-side store over a Repository.
 * Holds a snapshot of the user's wardrobe, applies simple mutations optimistically
 * and rolls back if the repository rejects them.
 */
export class DataStore {
  private state: DataState = INITIAL;
  private listeners = new Set<() => void>();
  private repo: Repository | null = null;
  private generation = 0;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.state;

  private set(patch: Partial<DataState>) {
    this.state = { ...this.state, ...patch };
    for (const l of this.listeners) l();
  }

  private requireRepo(): Repository {
    if (!this.repo) throw new Error("Your wardrobe is still loading.");
    return this.repo;
  }

  async use(repo: Repository, account: DataState["account"]) {
    const generation = ++this.generation;
    this.repo = repo;
    this.set({ status: "loading", mode: repo.mode, account, error: null });
    try {
      const snapshot = await repo.load();
      if (generation !== this.generation) return;
      this.set({ status: "ready", ...snapshot });
    } catch (error) {
      if (generation !== this.generation) return;
      this.set({ status: "error", error: message(error) });
    }
  }

  async reload() {
    if (this.repo) await this.use(this.repo, this.state.account);
  }

  async createItem(fields: ItemFields, image: ItemImageInput): Promise<Item> {
    const item = await this.requireRepo().createItem(fields, image);
    this.set({ items: [item, ...this.state.items] });
    return item;
  }

  async updateItem(id: string, fields: Partial<ItemFields>, image?: ItemImageInput): Promise<Item> {
    const before = this.state.items;
    if (!image || image.type === "keep") {
      // Optimistic for field-only edits (e.g. favourite toggle).
      this.set({ items: before.map((i) => (i.id === id ? { ...i, ...fields } : i)) });
    }
    try {
      const item = await this.requireRepo().updateItem(id, fields, image);
      this.set({ items: this.state.items.map((i) => (i.id === id ? item : i)) });
      return item;
    } catch (error) {
      this.set({ items: before });
      throw new Error(message(error));
    }
  }

  async deleteItem(id: string): Promise<void> {
    const { items, outfits } = this.state;
    this.set({
      items: items.filter((i) => i.id !== id),
      outfits: outfits.map((o) => ({ ...o, pieces: o.pieces.filter((p) => p.itemId !== id) })),
    });
    try {
      await this.requireRepo().deleteItem(id);
    } catch (error) {
      this.set({ items, outfits });
      throw new Error(message(error));
    }
  }

  async saveOutfit(id: string | null, draft: OutfitDraft): Promise<Outfit> {
    try {
      const outfit = await this.requireRepo().saveOutfit(id, draft);
      const exists = this.state.outfits.some((o) => o.id === outfit.id);
      this.set({
        outfits: exists
          ? this.state.outfits.map((o) => (o.id === outfit.id ? outfit : o))
          : [outfit, ...this.state.outfits],
      });
      return outfit;
    } catch (error) {
      throw new Error(message(error));
    }
  }

  async deleteOutfit(id: string): Promise<void> {
    const before = this.state.outfits;
    this.set({ outfits: before.filter((o) => o.id !== id) });
    try {
      await this.requireRepo().deleteOutfit(id);
    } catch (error) {
      this.set({ outfits: before });
      throw new Error(message(error));
    }
  }

  exportData() {
    return this.requireRepo().exportData();
  }

  async resetDemo() {
    const repo = this.requireRepo();
    if (!(repo instanceof DemoRepository)) throw new Error("Only the demo wardrobe can be reset.");
    await repo.reset();
    await this.use(repo, null);
  }
}

const StoreContext = createContext<DataStore | null>(null);

/** Chooses the repository (cloud when signed in, otherwise demo) and provides the store. */
export function DataProvider({ children }: { children: ReactNode }) {
  const store = useMemo(() => new DataStore(), []);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    let cancelled = false;

    async function choose(session: { user: { id: string; email?: string } } | null) {
      if (cancelled) return;
      if (supabase && session) {
        await store.use(new SupabaseRepository(supabase, session.user.id), { email: session.user.email ?? null });
      } else {
        await store.use(new DemoRepository(), null);
      }
    }

    if (!supabase) {
      void choose(null);
      return () => {
        cancelled = true;
      };
    }

    let currentUser: string | null | undefined;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user.id ?? null;
      if (userId === currentUser) return; // ignore token refreshes
      currentUser = userId;
      // Defer: Supabase recommends not awaiting other client calls inside this callback.
      setTimeout(() => void choose(session), 0);
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [store]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useDataStore(): DataStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useDataStore must be used inside <DataProvider>.");
  return store;
}

const getServerSnapshot = () => INITIAL;

export function useData(): DataState {
  const store = useDataStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
}

export function useItem(id: string | undefined): Item | undefined {
  const { items } = useData();
  return useMemo(() => items.find((i) => i.id === id), [items, id]);
}

export function useOutfit(id: string | undefined): Outfit | undefined {
  const { outfits } = useData();
  return useMemo(() => outfits.find((o) => o.id === id), [outfits, id]);
}

export function useItemMap(): Map<string, Item> {
  const { items } = useData();
  return useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
}

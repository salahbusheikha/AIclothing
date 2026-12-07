"use client";

import { useId, useState } from "react";
import { OCCASIONS, SEASONS, type Occasion, type Outfit, type Season } from "@/lib/domain/types";
import { OCCASION_LABELS, SEASON_LABELS } from "@/lib/domain/catalog";
import { Sheet } from "@/components/ui/sheet";
import { Chip } from "@/components/ui/chip";
import { Field, FieldGroup, TextArea, TextInput } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export interface OutfitMeta {
  name: string;
  occasion: Occasion | null;
  seasons: Season[];
  notes: string | null;
}

interface SaveOutfitSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: Outfit;
  busy: boolean;
  onSave: (meta: OutfitMeta, asNew: boolean) => void;
}

export function SaveOutfitSheet({ open, onClose, existing, busy, onSave }: SaveOutfitSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={existing ? "Save this look" : "Name this look"}>
      {/* Remounted each time the sheet opens so it starts from the outfit's current values. */}
      {open && <SaveOutfitForm existing={existing} busy={busy} onSave={onSave} />}
    </Sheet>
  );
}

function SaveOutfitForm({ existing, busy, onSave }: Pick<SaveOutfitSheetProps, "existing" | "busy" | "onSave">) {
  const ids = useId();
  const [meta, setMeta] = useState<OutfitMeta>(() => ({
    name: existing?.name ?? "",
    occasion: existing?.occasion ?? null,
    seasons: existing?.seasons ?? [],
    notes: existing?.notes ?? null,
  }));

  const valid = meta.name.trim().length > 0;
  const submit = (asNew: boolean) =>
    valid && onSave({ ...meta, name: meta.name.trim(), notes: meta.notes?.trim() || null }, asNew);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(false);
      }}
      className="flex flex-col gap-7"
    >
      <Field label="Name" htmlFor={`${ids}-name`}>
        <TextInput
          id={`${ids}-name`}
          value={meta.name}
          onChange={(e) => setMeta((m) => ({ ...m, name: e.target.value }))}
          placeholder="e.g. Saturday market"
          className="font-serif text-2xl"
          required
        />
      </Field>
      <FieldGroup label="Occasion">
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map((o) => (
            <Chip
              key={o}
              selected={meta.occasion === o}
              onClick={() => setMeta((m) => ({ ...m, occasion: m.occasion === o ? null : o }))}
            >
              {OCCASION_LABELS[o]}
            </Chip>
          ))}
        </div>
      </FieldGroup>
      <FieldGroup label="Seasons">
        <div className="flex flex-wrap gap-2">
          {SEASONS.map((s) => (
            <Chip
              key={s}
              selected={meta.seasons.includes(s)}
              onClick={() =>
                setMeta((m) => ({
                  ...m,
                  seasons: m.seasons.includes(s) ? m.seasons.filter((x) => x !== s) : [...m.seasons, s],
                }))
              }
            >
              {SEASON_LABELS[s]}
            </Chip>
          ))}
        </div>
      </FieldGroup>
      <Field label="Notes" htmlFor={`${ids}-notes`}>
        <TextArea
          id={`${ids}-notes`}
          rows={2}
          value={meta.notes ?? ""}
          onChange={(e) => setMeta((m) => ({ ...m, notes: e.target.value }))}
        />
      </Field>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-2">
        <Button type="submit" disabled={!valid || busy}>
          {busy ? "Saving…" : existing ? "Save changes" : "Save to Lookbook"}
        </Button>
        {existing && (
          <Button variant="quiet" disabled={!valid || busy} onClick={() => submit(true)}>
            Save as new look
          </Button>
        )}
      </div>
    </form>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import {
  CATEGORIES,
  SEASONS,
  type Item,
  type ItemFields,
  type ItemImage,
  type ItemImageInput,
  type PreparedPhoto,
} from "@/lib/domain/types";
import { CATEGORY_LABELS, PALETTE, SEASON_LABELS, paletteColor } from "@/lib/domain/catalog";
import { GARMENTS_BY_CATEGORY, GARMENT_LABELS, illustrationFor } from "@/lib/domain/illustration";
import { emptyItemFields } from "@/lib/data/repository";
import { useData, useDataStore } from "@/lib/data/store";
import { preparePhoto } from "@/lib/images/compress";
import { ItemVisual } from "@/components/garment/item-visual";
import { Button } from "@/components/ui/button";
import { Chip, Swatch } from "@/components/ui/chip";
import { Field, FieldGroup, TextArea, TextInput } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";

const MAX_COLORS = 3;

interface ItemFormProps {
  /** Existing item to edit; omit to create. */
  item?: Item;
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function initialFields(item?: Item): ItemFields {
  if (!item) return emptyItemFields;
  const { id: _id, image: _image, createdAt: _c, updatedAt: _u, ...fields } = item;
  return fields;
}

export function ItemForm({ item }: ItemFormProps) {
  const router = useRouter();
  const store = useDataStore();
  const { mode } = useData();
  const ids = useId();
  const fileRef = useRef<HTMLInputElement>(null);

  const [fields, setFields] = useState<ItemFields>(() => initialFields(item));
  const [photo, setPhoto] = useState<PreparedPhoto | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showMore, setShowMore] = useState(Boolean(item && (item.brand || item.priceCents || item.notes)));
  const [tagsText, setTagsText] = useState(item?.tags.join(", ") ?? "");
  const [priceText, setPriceText] = useState(item?.priceCents != null ? String(item.priceCents / 100) : "");

  useEffect(() => () => void (photoUrl && URL.revokeObjectURL(photoUrl)), [photoUrl]);

  const set = <K extends keyof ItemFields>(key: K, value: ItemFields[K]) => setFields((f) => ({ ...f, [key]: value }));

  const preview: ItemImage = useMemo(() => {
    if (photo && photoUrl) return { type: "photo", src: photoUrl, fullSrc: photoUrl, aspect: photo.aspect };
    if (item?.image.type === "photo" && !removePhoto) return item.image;
    return illustrationFor(fields.category, fields.colors, fields.garment);
  }, [photo, photoUrl, item, removePhoto, fields.category, fields.colors, fields.garment]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPreparing(true);
    try {
      const prepared = await preparePhoto(file);
      setPhoto(prepared);
      setPhotoUrl(URL.createObjectURL(prepared.thumbnail));
      setRemovePhoto(false);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not read that photo.", "error");
    } finally {
      setPreparing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function clearPhoto() {
    setPhoto(null);
    setPhotoUrl(null);
    setRemovePhoto(true);
  }

  function collect(): ItemFields | null {
    const name = fields.name.trim();
    if (!name) {
      toast("Give this piece a name.", "error");
      return null;
    }
    const price = priceText.trim() ? Math.round(Number(priceText.replace(/[^0-9.]/g, "")) * 100) : null;
    return {
      ...fields,
      name,
      brand: fields.brand?.trim() || null,
      subcategory: fields.subcategory?.trim() || null,
      notes: fields.notes?.trim() || null,
      priceCents: price != null && Number.isFinite(price) ? price : null,
      tags: [
        ...new Set(
          tagsText
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean),
        ),
      ],
      garment: fields.garment && GARMENTS_BY_CATEGORY[fields.category].includes(fields.garment) ? fields.garment : null,
    };
  }

  async function submit(e: FormEvent, addAnother = false) {
    e.preventDefault();
    const data = collect();
    if (!data) return;
    const image: ItemImageInput = photo
      ? { type: "photo", photo }
      : removePhoto
        ? { type: "remove" }
        : { type: "keep" };
    setSaving(true);
    try {
      if (item) {
        await store.updateItem(item.id, data, image);
        toast("Saved");
        router.push(`/wardrobe/${item.id}`);
      } else {
        const created = await store.createItem(data, image);
        toast(`${created.name} added`);
        if (addAnother) {
          setFields({ ...emptyItemFields, category: data.category });
          setPhoto(null);
          setPhotoUrl(null);
          setTagsText("");
          setPriceText("");
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          router.push("/wardrobe");
        }
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save.", "error");
    } finally {
      setSaving(false);
    }
  }

  const hasPhoto = preview.type === "photo";
  const selectedColors = fields.colors
    .map((k) => paletteColor(k)?.label)
    .filter(Boolean)
    .join(", ");

  return (
    <form
      onSubmit={(e) => submit(e)}
      className="grid gap-10 pt-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16 md:pt-12"
    >
      {/* Image column */}
      <div className="md:sticky md:top-28 md:self-start">
        <div className="bg-paper-deep relative aspect-[4/5]">
          <div className="absolute inset-[10%]">
            <ItemVisual image={preview} alt={fields.name || "New piece"} size="full" />
          </div>
          <AnimatePresence>
            {preparing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-paper-deep/80 absolute inset-0 flex items-center justify-center"
              >
                <p className="eyebrow text-muted">Preparing photo…</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          id={`${ids}-file`}
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        <div className="mt-4 flex items-center justify-between">
          <label htmlFor={`${ids}-file`} className="cursor-pointer text-sm underline underline-offset-4">
            {hasPhoto ? "Replace photo" : "Add a photo"}
          </label>
          {hasPhoto && (
            <button type="button" onClick={clearPhoto} className="text-muted hover:text-ink text-sm">
              Remove photo
            </button>
          )}
        </div>
        {!hasPhoto && (
          <p className="text-muted mt-2 text-xs leading-relaxed">
            No photo yet? The piece is drawn as an illustration in its colour until you add one.
            {mode === "demo" && " In the demo, photos stay in this browser."}
          </p>
        )}
        {!hasPhoto && GARMENTS_BY_CATEGORY[fields.category].length > 1 && (
          <div className="mt-5">
            <p className="eyebrow text-muted mb-2.5">Illustration</p>
            <div className="flex flex-wrap gap-2">
              {GARMENTS_BY_CATEGORY[fields.category].map((g) => (
                <Chip
                  key={g}
                  selected={(fields.garment ?? GARMENTS_BY_CATEGORY[fields.category][0]) === g}
                  onClick={() => set("garment", g)}
                >
                  {GARMENT_LABELS[g]}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fields column */}
      <div className="flex flex-col gap-9">
        <div>
          <p className="eyebrow text-muted">{item ? "Edit piece" : "New piece"}</p>
          <input
            value={fields.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Name this piece"
            aria-label="Name"
            required
            className="border-line placeholder:text-faint focus:border-ink mt-3 w-full border-0 border-b bg-transparent px-0 pb-3 font-serif text-4xl focus:ring-0 focus:outline-none md:text-5xl"
          />
        </div>

        <FieldGroup label="Category">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                selected={fields.category === c}
                onClick={() => setFields((f) => ({ ...f, category: c, garment: null }))}
              >
                {CATEGORY_LABELS[c].one}
              </Chip>
            ))}
          </div>
        </FieldGroup>

        <FieldGroup label="Colour" aside={<span className="tracking-normal normal-case">{selectedColors}</span>}>
          <div className="flex flex-wrap gap-1.5">
            {PALETTE.map((c) => (
              <Swatch
                key={c.key}
                hex={c.hex}
                label={c.label}
                selected={fields.colors.includes(c.key)}
                onClick={() => {
                  const next = toggle(fields.colors, c.key);
                  if (next.length > MAX_COLORS) return toast(`Choose up to ${MAX_COLORS} colours.`);
                  set("colors", next);
                }}
              />
            ))}
          </div>
          <p className="text-muted text-xs">Main colour first. Up to three.</p>
        </FieldGroup>

        <FieldGroup label="Seasons">
          <div className="flex flex-wrap gap-2">
            {SEASONS.map((s) => (
              <Chip
                key={s}
                selected={fields.seasons.includes(s)}
                onClick={() => set("seasons", toggle(fields.seasons, s))}
              >
                {SEASON_LABELS[s]}
              </Chip>
            ))}
          </div>
        </FieldGroup>

        <div>
          <button
            type="button"
            onClick={() => setShowMore((v) => !v)}
            aria-expanded={showMore}
            className="border-line flex w-full items-center justify-between border-t pt-5 text-sm"
          >
            <span>More details</span>
            <span className="text-muted">{showMore ? "Hide" : "Brand, price, notes"}</span>
          </button>
          <AnimatePresence initial={false}>
            {showMore && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="grid gap-7 pt-7 sm:grid-cols-2">
                  <Field label="Brand" htmlFor={`${ids}-brand`}>
                    <TextInput
                      id={`${ids}-brand`}
                      value={fields.brand ?? ""}
                      onChange={(e) => set("brand", e.target.value)}
                    />
                  </Field>
                  <Field label="Type" htmlFor={`${ids}-sub`}>
                    <TextInput
                      id={`${ids}-sub`}
                      placeholder="e.g. Oxford shirt"
                      value={fields.subcategory ?? ""}
                      onChange={(e) => set("subcategory", e.target.value)}
                    />
                  </Field>
                  <Field label="Price paid (USD)" htmlFor={`${ids}-price`} hint="Used later for cost-per-wear.">
                    <TextInput
                      id={`${ids}-price`}
                      inputMode="decimal"
                      value={priceText}
                      onChange={(e) => setPriceText(e.target.value)}
                    />
                  </Field>
                  <Field label="Purchased" htmlFor={`${ids}-date`}>
                    <TextInput
                      id={`${ids}-date`}
                      type="date"
                      value={fields.purchasedOn ?? ""}
                      onChange={(e) => set("purchasedOn", e.target.value || null)}
                    />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Tags" htmlFor={`${ids}-tags`} hint="Separate with commas.">
                      <TextInput id={`${ids}-tags`} value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <Field label="Notes" htmlFor={`${ids}-notes`}>
                      <TextArea
                        id={`${ids}-notes`}
                        placeholder="Fit, care, where it came from…"
                        value={fields.notes ?? ""}
                        onChange={(e) => set("notes", e.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-line flex flex-wrap items-center gap-x-8 gap-y-4 border-t pt-7">
          <Button type="submit" disabled={saving || preparing}>
            {saving ? "Saving…" : item ? "Save changes" : "Add to wardrobe"}
          </Button>
          {!item && (
            <Button variant="quiet" disabled={saving || preparing} onClick={(e) => void submit(e, true)}>
              Save and add another
            </Button>
          )}
          <Button variant="quiet" className="text-muted" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}

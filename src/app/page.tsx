import Link from "next/link";
import { buildSeedItems, buildSeedOutfits } from "@/lib/demo/seed";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { OutfitCanvas } from "@/features/studio/outfit-canvas";
import { buttonClass } from "@/components/ui/button";

// The landing page renders from the static demo data, so it is fully prerendered.
const items = buildSeedItems();
const itemMap = new Map(items.map((i) => [i.id, i]));
const outfits = buildSeedOutfits(items);
const hero = outfits.find((o) => o.id === "demo-outfit-frost") ?? outfits[0];

const CHAPTERS = [
  {
    n: "01",
    title: "Catalogue",
    text: "Photograph a piece, give it a name and a colour. Your whole wardrobe, finally in one place you can see.",
  },
  {
    n: "02",
    title: "Compose",
    text: "Lay pieces out on the Studio canvas, the way a stylist would on the floor. Move, scale, layer, arrange.",
  },
  {
    n: "03",
    title: "Remember",
    text: "Save the looks that work to your Lookbook, by occasion and season. Getting dressed becomes a choice, not a puzzle.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-20 md:px-10">
        <span className="font-serif text-2xl tracking-tight">FitCheck</span>
        <nav className="flex items-center gap-6 text-sm">
          {isSupabaseConfigured && (
            <Link href="/auth/sign-in" className="underline-offset-4 hover:underline">
              Sign in
            </Link>
          )}
          <Link href="/wardrobe" className="underline-offset-4 hover:underline">
            Explore the demo
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 md:px-10">
        <section className="grid items-end gap-10 pt-8 pb-20 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16 md:pt-16 md:pb-32">
          <div className="md:pb-10">
            <p className="eyebrow text-muted">The wardrobe you already own</p>
            <h1 className="mt-5 font-serif text-[4.25rem] leading-[0.88] tracking-[-0.02em] sm:text-8xl lg:text-[9.5rem]">
              Your wardrobe,
              <br />
              <em className="italic">edited.</em>
            </h1>
            <p className="text-ink-soft mt-8 max-w-md text-[17px] leading-relaxed">
              FitCheck is a private digital wardrobe and outfit studio. Discover new combinations in the clothes you
              already have, and get dressed with intent.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/wardrobe" className={buttonClass("primary")}>
                Explore the demo
              </Link>
              {isSupabaseConfigured && (
                <Link href="/auth/sign-in" className={buttonClass("quiet")}>
                  Start your own wardrobe
                </Link>
              )}
            </div>
            <p className="text-muted mt-4 text-xs">No account needed. The demo runs entirely in your browser.</p>
          </div>

          <figure>
            <OutfitCanvas pieces={hero.pieces} items={itemMap} size="full" />
            <figcaption className="text-muted mt-3 flex justify-between gap-4 text-[12px]">
              <span>
                <span className="eyebrow text-ink mr-2">Look 04</span>
                {hero.name}
              </span>
              <span className="hidden sm:inline">From the demo wardrobe</span>
            </figcaption>
          </figure>
        </section>

        <section className="border-line grid gap-12 border-t py-16 md:grid-cols-3 md:gap-16 md:py-24">
          {CHAPTERS.map((c) => (
            <div key={c.n}>
              <p className="text-muted font-serif text-xl">{c.n}</p>
              <h2 className="mt-2 font-serif text-4xl">{c.title}</h2>
              <p className="text-ink-soft mt-4 max-w-sm text-[15px] leading-relaxed">{c.text}</p>
            </div>
          ))}
        </section>

        <section className="border-line border-t py-16 md:py-24">
          <div className="flex items-end justify-between gap-6">
            <h2 className="font-serif text-5xl leading-none md:text-6xl">From the Lookbook</h2>
            <Link href="/outfits" className="hidden text-sm underline-offset-4 hover:underline md:inline">
              See all looks
            </Link>
          </div>
          <div className="-mx-5 mt-10 flex scrollbar-none gap-5 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:px-0">
            {outfits
              .filter((o) => o.id !== hero.id)
              .map((o) => (
                <Link key={o.id} href={`/outfits/${o.id}`} className="group w-64 shrink-0 md:w-auto">
                  <OutfitCanvas pieces={o.pieces} items={itemMap} />
                  <p className="mt-3 font-serif text-xl group-hover:underline">{o.name}</p>
                </Link>
              ))}
          </div>
        </section>
      </main>

      <footer className="border-line text-muted mx-auto flex max-w-[1440px] flex-col gap-2 border-t px-5 py-10 text-[12px] md:flex-row md:justify-between md:px-10">
        <span>FitCheck · Phase 1 preview</span>
        <span>Private by default. No ads, no tracking.</span>
      </footer>
    </div>
  );
}

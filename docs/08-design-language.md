# Design Language

FitCheck should feel like a fashion magazine about your own closet. The clothes are the
content; the interface is the paper they are printed on.

## Principles
1. **Image first.** Garments get the largest surface on every screen. Tiles are 4:5 portrait, the magazine standard.
2. **Typography does the hierarchy.** A large serif headline, a small uppercase "eyebrow", quiet sans-serif body. No icon rows, no badges.
3. **Rules, not boxes.** Hairline dividers and generous whitespace separate content. Cards and drop-shadowed containers are avoided; the only shadow in the product is under garments on the canvas, where it reads as a real flat-lay.
4. **One accent, used rarely.** Oxblood marks only "Demo wardrobe". Everything else is ink on paper.
5. **Motion with weight.** Slow, eased entrances (`cubic-bezier(0.22, 1, 0.36, 1)`, 350–700 ms); quick exits. No bounces. All motion respects `prefers-reduced-motion`.

## Tokens (`src/app/globals.css`)
| Token | Value | Use |
|---|---|---|
| `paper` | `#f7f4ef` | Page background |
| `paper-deep` | `#efeae2` | Image tiles, canvas |
| `ink` | `#171513` | Text, primary buttons |
| `ink-soft` | `#3a3632` | Body copy |
| `muted` / `faint` | `#6e6962` / `#a29c93` | Secondary text, placeholders |
| `line` | `#ddd6cb` | Hairlines, input underlines |
| `accent` | `#7a2e22` | Demo-mode label only |
| `danger` | `#9b2c1f` | Destructive actions |

**Type:** Instrument Serif (display, with italic for emphasis) and Instrument Sans (UI). Headlines use
negative tracking and tight leading (0.88–0.95). The `eyebrow` utility is 11 px, 0.16 em tracking, uppercase.

## Components (`src/components/ui`)
| Component | Notes |
|---|---|
| `Button` / `ButtonLink` | `primary` (solid ink), `secondary` (outline), `quiet` (underlined text), `danger` |
| `Chip` | Toggle, outline → solid ink when selected |
| `Swatch` | Fabric-card colour sample; ring when selected |
| `Field`, `TextInput`, `TextArea`, `FieldGroup` | Underlined inputs, eyebrow labels |
| `Sheet`, `ConfirmSheet` | Bottom sheet on phones, centred panel on desktop; focus managed, Escape closes |
| `PageHeader` | Eyebrow + serif title + optional desktop action |
| `toast()` / `Toaster` | Single-line ink bar; errors in `danger` |

## Garment illustrations (`src/components/garment`)
Technical flats — the line drawings used on fashion spec sheets — drawn as SVG and tinted from the
item's main colour, with stitching and shading derived automatically. They make the demo wardrobe
coherent without any stock photography, and give items without a photo a dignified placeholder.
18 shapes cover all seven categories; add new ones in `drawings.ts`.

## Navigation
Text labels only. Mobile: slim top bar (wordmark, mode) and a bottom bar (Wardrobe · Studio · Lookbook · +).
Desktop: one top bar with the sections centred.

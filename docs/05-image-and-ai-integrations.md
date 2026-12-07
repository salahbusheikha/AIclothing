# Image Processing and AI Integrations — Research

Researched December 2026. Prices change often: re-check each provider's pricing page before
committing. **None of these are integrated yet. Any paid integration needs founder approval.**

## 1. What we need, and when

| Capability | Phase | Volume driver |
|---|---|---|
| Image resize/compress on upload | 1 | Every upload |
| Background removal (garment cut-outs) | 2 | Every new item (~50–150 per user at onboarding, then ~2/month) |
| Attribute tagging (category, colour, pattern, material, formality) | 2 | Every new item |
| Embeddings for similarity / compatibility | 3 | Every item, every product checked |
| Outfit recommendations | 3 | Daily per active user (mostly rules + embeddings, cheap) |
| Conversational stylist | 4 | Per message, Premium only |

The cost profile is front-loaded: a new user's onboarding (catalogue 100 items) costs far more than
their steady state. Free-tier limits must be designed around this.

## 2. Image resize and compression (Phase 1 — implemented, free)

Done **in the browser** before upload: decode → scale longest edge to 1600 px → encode JPEG/WebP
at ~0.85. Cuts a typical 3–5 MB phone photo to ~250–400 KB, which reduces storage and egress costs
and speeds uploads on mobile. It also strips EXIF metadata (including GPS location) as a side effect
of re-encoding, which matters for privacy (doc 06).

Display-size variants: Supabase Storage image transformations cost **$5 per 1,000 origin images** beyond
100 included on paid plans ([Supabase docs](https://supabase.com/docs/guides/platform/manage-your-usage/storage-image-transformations)).
Alternative: generate a 480 px thumbnail client-side at upload and store both — free, and good enough for grids.
**Recommendation:** client-side thumbnail at upload; revisit transformations at scale.

## 3. Background removal (Phase 2)

| Option | Cost | Quality | Privacy | Notes |
|---|---|---|---|---|
| **In-browser model** (ONNX Runtime Web / Transformers.js, WebGPU with WASM fallback) | $0 per image | Good on clean backgrounds; weaker on busy scenes | Best: image never leaves the device | ~40–180 MB model download, cached; slow on older phones; **licence must be checked per model** |
| `@imgly/background-removal` | $0 per image | Good | On-device | **AGPL** — incompatible with a closed-source commercial app unless a commercial licence is bought ([npm](https://npmjs.com/package/@imgly/background-removal)) |
| BRIA RMBG-2.0 weights | — | Very good | — | **CC-BY-NC 4.0, non-commercial** — not usable without a commercial licence ([Hugging Face](https://huggingface.co/yamura4/RMBG-2.0-WebGPU)) |
| Self-hosted rembg / BiRefNet on serverless GPU (e.g. Replicate) | ≈ $0.006 per image for rembg on Replicate ([Replicate](https://replicate.com/cjwbw/rembg)) | Good to very good | Leaves device; processor sees images | Check each model's licence; cold starts add latency |
| Photoroom API | ≈ $0.02 per image on the entry plan ($20 / 1,000) ([Photoroom pricing](https://www.photoroom.com/api/pricing)) | Excellent, built for products | Third-party processor | Best quality-per-dollar of the commercial APIs |
| remove.bg API | ≈ $0.10–0.23 per image ([remove.bg](https://remove.bg/pricing)) | Excellent | Third-party processor | Expensive; one source reports its self-serve API was being wound down in late 2026 — verify before considering |
| Clipdrop API | ≈ $0.07–0.12 per image (third-party estimates) | Very good | Third-party processor | |

**Recommendation:**
1. Default to **on-device removal** with a permissively licensed model (candidates: MIT/Apache-licensed
   segmentation models such as BiRefNet variants or U²-Net exports — to be verified in a spike).
2. Offer **"Enhance cut-out"** as a server fallback using **Photoroom** for Premium users or when on-device
   fails. At $0.02/image, a 100-item onboarding costs ≈ $2 — acceptable for Premium, not for free users at scale.
3. Always keep the original photo; the cut-out is a derived asset (`items.cutout_path`).

## 4. Clothing recognition and tagging (Phase 2)

A general multimodal LLM with structured output now beats dedicated fashion-tagging APIs on cost and
flexibility: one call returns category, subcategory, colours, pattern, material guess, formality and
season suitability as JSON validated against our schema.

Cost estimate per item (image downscaled to ~768 px ≈ 800 image tokens + ~300 prompt tokens in, ~150 tokens out):

| Model | Input / output per 1M tokens | ≈ Cost per item | 100-item onboarding |
|---|---|---|---|
| Claude Haiku 5.5 | $0.10 / $0.50 | **≈ $0.0002** | ≈ $0.02 |
| Claude Sonnet 5.5 | $2 / $10 | ≈ $0.004 | ≈ $0.40 |

Prices from Anthropic's published model pricing (verify on the [pricing page](https://platform.claude.com/docs/en/about-claude/pricing)).
Batch processing is ~50% cheaper for non-urgent work (e.g. bulk onboarding queues).

**Recommendation:** a small, fast vision model for tagging. At ≈ $0.0002 per item, tagging is cheap enough
to offer on the free tier. Every suggestion is shown as editable chips — the user confirms. Evaluate on a
labelled set of 200 real garment photos before launch.

## 5. Embeddings and similarity (Phase 3)

- Store vectors in Postgres with **pgvector** (included with Supabase, no extra service).
- Options: open CLIP-style image embedding model run server-side, or a hosted multimodal embedding API.
  Volume is low (one vector per item), so cost is negligible either way; choose on quality for fashion similarity.
- Used for: duplicate detection when shopping, "goes with" retrieval, recommendation candidate generation.

## 6. Recommendations (Phase 3)

Mostly **deterministic**: colour harmony rules, formality matching, season/weather filter, recency of wear,
and pairwise compatibility from the user's own saved outfits. An LLM is used only to *explain* or re-rank a
short list, which keeps cost per user per day under $0.001. Weather: Open-Meteo has a free non-commercial
tier; commercial use requires its paid plan — needs approval before Phase 3.

## 7. Conversational stylist (Phase 4)

Premium-only. Grounded in the user's wardrobe via tool calls (search items, compose outfit, open in Studio),
not by pasting the whole wardrobe into every prompt. Budget: ~$0.01–0.03 per conversation depending on model;
rate-limited per user per day.

## 8. Summary of recommended stack (pending approval)

| Need | Choice | Paid? |
|---|---|---|
| Compression/thumbnails | Client-side canvas | Free |
| Background removal | On-device model; Photoroom as Premium fallback | Fallback paid |
| Tagging | Small vision LLM with structured output | Paid, ~$0.0002/item |
| Vectors | Supabase pgvector | Included |
| Weather | Open-Meteo (commercial plan) | Paid at launch |

## Sources
- [Photoroom API pricing](https://www.photoroom.com/api/pricing)
- [Photoroom: remove.bg API cost comparison](https://www.photoroom.com/blog/remove-bg-api-cost-leonardo-ai-vs-photoroom)
- [remove.bg pricing](https://remove.bg/pricing)
- [@imgly/background-removal on npm](https://npmjs.com/package/@imgly/background-removal)
- [RMBG-2.0 WebGPU export (licence note)](https://huggingface.co/yamura4/RMBG-2.0-WebGPU)
- [rembg-webgpu README](https://cdn.jsdelivr.net/npm/rembg-webgpu@0.2.1/README.md)
- [Replicate: cjwbw/rembg](https://replicate.com/cjwbw/rembg)
- [Supabase pricing](https://supabase.com/pricing)
- [Supabase egress usage](https://supabase.com/docs/guides/platform/manage-your-usage/egress)
- [Supabase image transformation usage](https://supabase.com/docs/guides/platform/manage-your-usage/storage-image-transformations)
- [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing)

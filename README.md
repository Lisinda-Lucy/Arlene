# Arlene theme

The new Arlene homepage, written as a real Shopify theme from the first line.

## How this repo works

- **The theme is the source of truth.** `layout/`, `sections/`, `snippets/`, `assets/`, `templates/`, `config/` and `locales/` are standard Shopify theme folders. Nothing in them is preview-only.
- **The preview is generated from the theme.** `preview/build.mjs` renders the Liquid files into a static site in `dist/`, imitating just enough of Shopify (section schemas, settings, blocks and a few filters). GitHub Pages publishes it on every push to `main`. That is the link Melissa reviews.
- **After sign-off, nothing is converted.** Connect this repo to the Arlene store (Online Store → Themes → Add theme → Connect from GitHub) and the same files appear as an unpublished theme. `preview/`, `dist/`, `node_modules/` and `.github/` are ignored by Shopify.

## Rules for every section (so the move to Shopify stays a non-event)

1. All content comes from section `settings` or `blocks` in the schema, never hard-coded, so Melissa can edit it in the theme editor.
2. Prices and add-to-cart come from real products and variants, never typed in.
3. Every piece of copy is real HTML in the page. Animation only shows and hides it (SEO and AI search read all of it).
4. Every section works without JavaScript and with reduced motion.
5. Images are `image_picker` settings with alt text, sized with `image_url: width:`.
6. One H1 on the page, in the ritual section.
7. Only standard Shopify Liquid. If a filter or tag is used, it must also be imitated in `preview/build.mjs`.

## Run the preview locally

```
npm install
npm run build
open dist/index.html
```

## Status

| Section | File | Status |
|---|---|---|
| Header | `sections/header.liquid` | Built |
| The ritual + How it works | `sections/arlene-ritual.liquid` | Built, stand-in box and pack art |
| The woman (editorial) | `sections/arlene-editorial.liquid` | Next |
| The invitation (3,000 women) | `sections/arlene-invitation.liquid` | Next |
| The app | `sections/arlene-app.liquid` | Next |
| Voices | `sections/arlene-voices.liquid` | Next |
| Shop selector + FAQ | `sections/arlene-shop.liquid` | Next |
| Footer | `sections/footer.liquid` | Built |

## Before going live in Shopify

- Base: add the remaining templates (product, cart, collection, page, blog, 404) or merge these sections into a Shopify base theme.
- Products: wire the shop section to the real kit and any new variants or subscription plans.
- Schema: Product, Organization, AggregateRating and FAQPage JSON-LD.
- Compliance: FDA supplement disclaimer is in the footer; no disease claims in featured reviews.

# Alchemia MD Shopify theme: guide for Claude

Read this first in every session. It is how this site was built and how to change it safely.

## What this is
- Online Store 2.0 theme for **Alchemia MD** (dermatologist-formulated skin supplements by Dr. Mia Luna, MD).
- Store: `zyeszp-qc.myshopify.com` (public domain alchemiamd.com). The store is password-protected until launch.
- The live theme is connected to this repository through **Shopify's GitHub integration**. The connected branch is
  **`claude/alchemia-md-shopify-build-rqmk4u`**. Work on that branch and push to it.
  **Every push to that branch goes live within about a minute.** There is no staging step, so check before you push.
- `main` is a copy of the same site and does **not** go live. Only push to `main` if the Shopify theme is reconnected to it
  (Online Store > Themes > Connect from GitHub); if that happens, update this line.
- Folders Shopify reads: `assets/ config/ layout/ locales/ sections/ snippets/ templates/`.
  Shopify ignores `docs/`, `tools/`, `source-images/` and this file.

## Rules that matter most
1. **Don't touch the home page** (`templates/index.json` and the `home-*` sections) unless the owner asks for a home-page change.
   It was rebuilt from the "Homepage 2" design and approved.
2. **Colours, fonts and buttons follow `docs/STYLE-RULES.md`.** If an old note (including `docs/HANDOFF.md`) disagrees, STYLE-RULES wins.
3. **Compliance (supplements):**
   - No health or outcome claims. Use "support", "supports normal…", "designed to".
   - Put a dagger (†) on structure/function statements.
   - Always say the products do not replace sunscreen or sun protection.
   - Research is about individual ingredients, not the finished products.
   - Star ratings only from real Judge.me reviews.
   - Run `bash docs/check-banned.sh .`: the BLOCK list must show nothing new. The PageFly lines are old and expected.
4. **The buy box belongs to the Supr app.** Product forms post plain HTML to `/cart/add`. Don't add JS add-to-cart, quantity inputs or selling-plan inputs. Cards link to product pages and have no add-to-cart. Details are in `docs/HANDOFF.md` under "Buy box rules".
5. **Shopify allows at most 25 sections in one JSON template.** The home page is near that limit.
6. **Every `color_scheme` value used in a template must be one of that section's schema options**, or Shopify rejects the file.
7. The owner often reverses a change ("undo that", "put it back"). Revert exactly what was changed, nothing more.

## How changes are made
- **Copy and section settings:** edit `templates/*.json` (or `sections/*-group.json`). These files start with a `/* … */` comment, which JSON parsers reject.
  Strip it, edit, and write the file back as JSON (2-space indent, `ensure_ascii=False`).
  Shopify rewrites these files after sync, so their checksums never match the repo. Compare the content instead.
- **Styles:** `assets/theme.css`. Newer rules are appended at the end in dated blocks, and later blocks override earlier ones.
  The palette tokens are `--t-*` in the "Homepage 2 template restyle (Nov 20)" block.
- **Colour flow:** every page except home goes light to dark: page header (sand, set by CSS) > light cream (`grey`) > cream (`light`) > mint (`green-light`) > tan (`beige`) > emerald (`green`) > olive (`dark`), then the emerald footer.
  After adding, removing or reordering sections, run `python3 tools/qa/color-flow.py` to re-apply it.
- **Product images:** the grey jar images (`assets/product-square-*.webp` for cards, `assets/product-beige-*.webp` for product pages) are generated from the transparent jars in `source-images/jars/`.
  Rebuild them with `python3 tools/qa/product-images.py` (needs Pillow). To change the background colour, edit `BG` in that script.
- `snippets/product-front-asset.liquid` maps each product handle to its card image.
- Real product handles: `uv-shield`, `skinbiotic`, `dermaboost`, `outdoor-duo`, `balance-duo`, `sun-resilience-duo`, `tria-prima`.

## Check before you push
```
cd tools/qa && npm install            # first time only
node render.mjs home pdp_uv shop      # render pages locally with stand-in data -> tools/qa/out/*.html
node shoot.mjs d home                 # screenshots (d = desktop, m = mobile, both if omitted) -> tools/qa/out/*.png
node check.mjs                        # Shopify theme-check; 2 known old ERRORs (coa-widget, pagefly) are normal
```
- Render jobs: `home individual shop systems science founder faq contact blog pdp_uv pdp_skin pdp_derma pdp_outdoor pdp_balance pdp_resil pdp_tria`.
- The stand-in data uses older bundle handles, so bundle cards may render empty locally. That doesn't mean they're broken on the live site.
- Playwright and Chromium must be available for `shoot.mjs`.

## After you push
Wait about a minute, then confirm the live theme has your files. With the Shopify connector, query the theme
(`role: MAIN`) for `files(filenames: [...]) { checksumMd5 updatedAt }` and compare against `md5sum` of your local files.
Liquid, CSS and JS files must match exactly. Now and then the sync skips a file. If it does, make a tiny real edit to that file and push again.

## Previews without touching the live site
Duplicate the live theme in Shopify, edit the copy, and share
`https://zyeszp-qc.myshopify.com/?preview_theme_id=<id>`. The theme editor's "Share preview" link works without the store password.

## Reference docs
- `docs/STYLE-RULES.md`: current fonts, colours, buttons and copy rules (source of truth).
- `docs/HANDOFF.md`: original build notes, buy-box and Supr setup, theme settings switches, open items. Its design sections are outdated.
- `docs/check-banned.sh`: compliance word check.

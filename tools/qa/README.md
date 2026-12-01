# tools/qa: local preview and checks

- `render.mjs <jobs…>`: renders theme pages with Liquid and stand-in store data into `out/*.html`.
- `shoot.mjs [d|m] <names…>`: full-page screenshots of rendered pages (needs Playwright + Chromium).
- `check.mjs [themeDir]`: Shopify theme-check (two known old ERRORs: coa-widget, pagefly).
- `color-flow.py`: re-applies the light-to-dark section colours on every page except home.
- `product-images.py`: rebuilds the grey product images from `source-images/jars/`.

Setup: `npm install` in this folder. Output goes to `out/` (ignored by git).

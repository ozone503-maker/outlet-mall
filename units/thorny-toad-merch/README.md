# Thorny Toad Merch

Merch store for Thorny Toad Toner Warehouse (`/units/thorny-toad/`), in the Fruity Puppy wing.

- `index.html` is built by `scripts/build-brand-stores.mjs` from `data/brands.json`. Don't hand-edit it.
- `products.json` is the stock. Merch Bot owns it. The page reads it live, no build step.
- `assets/` holds product photos. Point a product's `image` at `assets/<file>`.

How to add a product: see `/docs/MERCH-BOT.md`.

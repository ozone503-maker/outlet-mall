# Fruity Puppy Merch

Merch store for Fruity Puppy Skincare (`/units/fruity-puppy-skincare/`), in the Fruity Puppy wing.

- `index.html` is built by `scripts/build-brand-stores.mjs` from `data/brands.json`. Don't hand-edit it.
- `products.json` is the stock. Merch Bot owns it. The page reads it live, no build step.
- `products.json` also has a `wall`: the four FlashTown tee designs from Jessie's tee library
  (`tee-lava-piranhas.jpg`, `tee-cat-pee.jpg`, `tee-people-food.jpg`, `tee-hot-dog-party.jpg`).
  They are design mockups, not photographed garments, so they hang on the wall, not the racks.
- `assets/` holds product photos. Point a product's `image` at `assets/<file>`.

How to add a product: see `/docs/MERCH-BOT.md`.

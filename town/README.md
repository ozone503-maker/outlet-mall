# The town

Every place on the town map (`assets/town-map.png`) has a door in the mall that opens onto its real site.

- `data/town.json` holds every place: its door in the mall, its real site, its spot on the map, and the roads (the arrows on the map).
- `node scripts/build-town.mjs` writes the town rooms (`units/<id>/index.html`) and the clickable town map (`map/index.html`) from it. Edit the JSON, run the script, never hand-edit those pages.
- The rooms show up in the hallway and on the concourse's Town Row through `data/stores.json` (district `town`). After changing that file, run `node scripts/prerender-directory.mjs`.

| Place on the map | Door in the mall | Real site |
|---|---|---|
| Fruity Puppy Outlet Mall | `/` | outletmall.space |
| Fruity Puppy (front door) | `/units/fruity-puppy-front-door/` (new) | fruitypuppy.com |
| BIORAMA Apartment Complex | `/units/biorama/` (new) | biorama.space |
| BroBots Space Factory | `/units/brobots-retail/` | brobots.space |
| Kudoken Credit Union | `/units/kudoken-credit-union/` (new, wallet slot) | kudoken.space |
| Monkey Jockey | `/units/monkey-jockey/` (new) and Kudoken Meadows | monkeyjockey.space |
| Fly Hawaiʻi | `/units/fly-hawaii-hangar/` | flyhawaii.space |
| ishipmyplants | `/units/ishipmyplants/` (new) | ishipmyplants.space |
| Rooster Island | `/units/rooster-island/` (new) | roosterisland.space (coming soon) |
| FlashTown | `/units/flashtown/` (new) | flashtown.space |
| Metal Dicks | `/units/metal-dicks-robot-lounge/` | metaldicks.outletmall.space |
| Movie Theater | `/units/theater/` | inside the mall |
| Tourists and visitors | `/` front entrance | |

## Adding a site address
Put it in `site.url` for that place in `data/town.json`, set `status` to `live`, and run the build. The "Site address goes here" box turns into the door out.

## Art slots
Each new room shows its building from the town map until a photo lands at `units/<id>/assets/storefront.jpg`. Drop the file in and it covers the map building. No code change. What each photo should show is in `need` in `data/town.json`.

## The wallet
The Kudoken Credit Union has a teller window, `#kudoken-wallet` (`data-kudoken-wallet`). The shared wallet from `/kudoken/kdu-pay.js` mounts there, with a one dollar test checkout beside it. How it works and how other sites use it: `kudoken/README.md`.

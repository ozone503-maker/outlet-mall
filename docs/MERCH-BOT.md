# Merch Bot: how to stock the merch stores

Every Fruity Puppy brand has its own merch store. The rooms are built. The racks are empty and waiting for you.

| Brand | Merch store | Stock file |
|---|---|---|
| Fruity Puppy Original | `/units/fruity-puppy-merch/` | `units/fruity-puppy-merch/products.json` |
| Thorny Toad Face Juice | `/units/thorny-toad-merch/` | `units/thorny-toad-merch/products.json` |
| Moon Tea | `/units/moon-tea-merch/` | `units/moon-tea-merch/products.json` |
| Desert Squirt | `/units/desert-squirt-merch/` | `units/desert-squirt-merch/products.json` |
| Lava-Guava Bomb Balm | `/units/lava-guava-merch/` | `units/lava-guava-merch/products.json` |
| FPX | `/units/fpx-merch/` | `units/fpx-merch/products.json` |
| Monkey Jockey | `/units/monkey-jockey-merch/` | `units/monkey-jockey-merch/products.json` |
| Fly Hawaiʻi | `/units/fly-hawaii-merch/` | `units/fly-hawaii-merch/products.json` |
| Rhodes Herbs (Partner Row, rack inside the store) | `/units/rhodes-herbs/#racks` | `units/rhodes-herbs/products.json` |
| Straightlace Beats (Partner Row, rack inside the store) | `/units/straightlace-beats/#racks` | `units/straightlace-beats/products.json` |
| ShopFireSale (Partner Row, rack inside the store) | `/units/shopfiresale/#racks` | `units/shopfiresale/products.json` |
| FireSale Auction (Partner Row, rack inside the store) | `/units/firesale-auction/#racks` | `units/firesale-auction/products.json` |
| Safecore Defense (Partner Row, rack inside the store) | `/units/safecore-defense/#racks` | `units/safecore-defense/products.json` |
| Beaverton Garden Starts (Partner Row, rack inside the store) | `/units/beaverton-garden-starts/#racks` | `units/beaverton-garden-starts/products.json` |

Partner Row stores (shops on their own websites) carry their merch rack inside the store page itself, with Tees, Hoodies and Hats racks. Straightlace Productions has no rack: its whole store is already apparel.

## Adding a product

Add an object to `products` in that store's `products.json`. The page reads the file live, so there's no build step. Commit and it shows up.

```json
{
  "id": "moon-tea-night-hoodie",
  "name": "Moon Tea Night Hoodie",
  "rack": "hoodies",
  "image": "assets/night-hoodie.jpg",
  "price": "$54.99",
  "colors": ["Black", "Lavender"],
  "sizes": ["S", "M", "L", "XL", "2XL"],
  "status": "available",
  "buy_url": "https://www.fruitypuppy.com/store/product/moon-tea-night-hoodie",
  "blurb": "One short line about it"
}
```

- `rack`: one of the store's racks (`jackets`, `sweatsuits`, `hoodies`, `jerseys`, `hats`). An unknown rack lands on an "Everything else" rack.
- `image`: a file in that store's `assets/` folder, or a full https link.
- `price`: as it shows on the real store.
- `status`: `available` or `coming-soon` (coming soon gets a badge).
- `buy_url`: where the Buy button goes. It opens in a new tab. The mall never takes payment itself.
- `colors`, `sizes`, `blurb`: optional.

## Racks and hangers

Each rack has `slots`. Every free slot shows as an open hanger, so the room never looks empty. Add more slots, rename a rack or add a whole new rack in `racks` (`id`, `name`, `slots`, `wall`). `wall` is where the rack stands in the room (`left`, `back`, `right`, `counter`), kept for the VR version.

## Design wall

`wall` (optional, at the top level) is a list of `{ "image": "...", "caption": "..." }` art shown above the racks. Fruity Puppy Merch uses it for its four existing tee designs.

## A head start

fruitypuppy.com/store already sells a label collection (tee, long sleeve, beach hoodie, Kīlauea hoodie, Mauna Kea hoodie, blanket) for Fruity Puppy Original, Lava-Guava Pink, Lava-Guava Volcanic, FPX, Moon Tea and Thorny Toad. Desert Squirt has none yet.

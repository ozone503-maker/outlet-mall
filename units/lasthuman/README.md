# LASTHUMAN room

A LASTHUMAN storefront inside the mall, modeled on lasthuman.shop (source: github.com/ozone503-maker/last-human).

- **Look:** `lasthuman.css` is a copy of lasthuman.shop's `public/store.css` (only the font paths changed). `ransom.js` and `fonts/` are copied from the same repo, licenses included. `room.css` only fits it into the mall.
- **Products, prices, words, news:** loaded live from lasthuman.shop through the `/lh/` route in `/vercel.json`, so anything Merch Bot adds there shows up here with no change in this repo. If lasthuman.shop can't be reached, the room falls back to `catalog-snapshot.json` (refresh it with `node scripts/snapshot-lasthuman.mjs <path to last-human checkout>`).
- **Buying:** a tapped piece shows its photos, sizes and price. Buy goes to `https://lasthuman.shop/buy/<sku>`, lasthuman.shop's own Stripe checkout, fulfilled by Printify. Nothing here sets prices or takes payment.
- **Layout:** `room.json` is the room in walking order with a depth in metres for each section, for a later VR build. The page renders in that order.
- **Door:** `/assets/lasthuman.jpg` is his logo C on the site's gray.

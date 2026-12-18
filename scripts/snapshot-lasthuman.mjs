// Snapshot the LASTHUMAN catalog into the mall, as a fallback for when lasthuman.shop can't be reached.
// The LASTHUMAN room loads the live catalog first (/lh/api/catalog, proxied in vercel.json); this file is only used if that fails.
// Same public fields lasthuman.shop's own /api/catalog returns. No Printify ids, costs or art files.
// Usage: node scripts/snapshot-lasthuman.mjs <path to a last-human checkout>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) { console.error('Usage: node scripts/snapshot-lasthuman.mjs <last-human checkout>'); process.exit(1); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(src, 'store', 'config.json'), 'utf8'));
const catalog = JSON.parse(readFileSync(join(src, 'store', 'catalog.json'), 'utf8'));

const out = {
  snapshot_of: 'https://lasthuman.shop/api/catalog',
  store: { name: config.name, tagline: config.tagline, currency: config.currency, page: config.page || {} },
  products: catalog.products.map(p => ({
    id: p.id,
    title: p.title,
    description: p.description,
    category: p.category || '',
    images: p.images || [],
    pairs: p.pairs || [],
    ...(p.coming_soon ? { coming_soon: true } : {}),
    variants: (p.variants || []).map(v => ({ sku: v.sku, title: v.title, price_cents: v.price_cents, available: v.active !== false }))
  }))
};
writeFileSync(join(root, 'units', 'lasthuman', 'catalog-snapshot.json'), JSON.stringify(out) + '\n');
console.log(`Wrote ${out.products.length} products`);

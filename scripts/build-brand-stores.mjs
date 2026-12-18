// Build the Fruity Puppy wing from data/brands.json. No dependencies.
//
//   node scripts/build-brand-stores.mjs
//
// Writes, for every brand:
//   units/<store>/index.html        brand store (skipped for hand_built rooms;
//                                   those get the family counter between their
//                                   brand-kit markers instead)
//   units/<merch>/index.html        merch store shell (racks render live from products.json)
//   units/<merch>/products.json     only if missing. Never overwritten: Merch Bot owns it.
//   units/<merch>/assets/           only if missing
//   assets/doors/<id>.svg           painted hallway doors for the stores that have no photo door
//
// Then run node scripts/prerender-directory.mjs if data/stores.json changed.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data', 'brands.json'), 'utf8'));
const brands = data.brands;
const wingOf = (b) => data.wings[b.wing || 'fruity-puppy'];
const SITE = 'https://outletmall.space';

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (u) => (/^https?:/.test(u) ? u : SITE + u);
const styleVars = (c) => `--main:${c.main};--soft:${c.soft};--deep:${c.deep};--sun:${c.sun}`;
const write = (rel, text) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
  console.log('wrote', rel);
};

// Small icons for the family row and the doors (24x24, filled with currentColor).
const ICONS = {
  jar: '<path d="M7 3h10v3H7z"/><path d="M6 7h12a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1zm3 5a3 3 0 1 0 6 0 3 3 0 0 0-6 0z" fill-rule="evenodd"/>',
  toad: '<path d="M12 7c-5 0-9 3.5-9 8 0 2.5 2 4 4.5 4h9c2.5 0 4.5-1.5 4.5-4 0-4.5-4-8-9-8z"/><circle cx="7.5" cy="6.5" r="3"/><circle cx="16.5" cy="6.5" r="3"/><circle cx="7.5" cy="6.5" r="1.2" fill="#fff"/><circle cx="16.5" cy="6.5" r="1.2" fill="#fff"/>',
  moon: '<path d="M15.5 3a8.5 8.5 0 1 0 5.4 14.9A7 7 0 0 1 15.5 3z"/><circle cx="18" cy="6" r="1.2"/><circle cx="20.5" cy="10" r=".8"/>',
  cactus: '<path d="M10 22V5a2 2 0 0 1 4 0v17z"/><path d="M5 9a1.5 1.5 0 0 1 3 0v3h2v2.5H7A2 2 0 0 1 5 12.5zM19 7a1.5 1.5 0 0 0-3 0v4h-2v2.5h3a2 2 0 0 0 2-2z"/><path d="M6 22h12v-1.5H6z"/>',
  volcano: '<path d="M9 10h6l7 12H2z"/><circle cx="9" cy="5" r="2.2"/><circle cx="13" cy="3.6" r="2.6"/><circle cx="16" cy="6" r="1.8"/>',
  star: '<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/>',
  dog: '<path d="M4 9l3-5 2 4h6l2-4 3 5v5a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><circle cx="9" cy="12" r="1.3" fill="#fff"/><circle cx="15" cy="12" r="1.3" fill="#fff"/><path d="M10.5 15.5h3L12 17z" fill="#fff"/>',
  saucer: '<path d="M8 10a4 4 0 0 1 8 0z"/><ellipse cx="12" cy="13" rx="10" ry="3.5"/><path d="M7 17l-1.5 4M17 17l1.5 4M12 17.5V21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  hanger: '<path d="M12 4a2 2 0 1 1 2 2c-1.2 0-2 .8-2 2v1L2 17h20L12 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
};
const icon = (name, size = 24) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${ICONS[name] || ICONS.jar}</svg>`;

function family(current, which) {
  const w = wingOf(brands.find((b) => b.id === current));
  const items = brands.filter((b) => wingOf(b) === w).map((b) => {
    const href = which === 'merch' ? `/units/${b.merch}/` : `/units/${b.store}/`;
    const here = b.id === current ? ' aria-current="page"' : '';
    return `      <li><a href="${href}"${here} style="--c:${b.colors.main}"><span class="dot">${icon(b.icon)}</span>${esc(b.name)}<small>${which === 'merch' ? 'merch' : esc(b.short)}</small></a></li>`;
  }).join('\n');
  const label = which === 'merch' ? `Every merch store in ${w.name.replace(/^The /, 'the ')}` : w.family_store;
  return `<nav class="bk-family" aria-label="${label}">
    <p>${label}</p>
    <ul>
${items}
    </ul>
  </nav>`;
}

// Photos from fruitypuppy.com go through the mall's own /fp/ proxy (see vercel.json),
// because the shop won't serve its images straight to another site.
const FP = 'https://www.fruitypuppy.com/';
function media(u) { return u && u.startsWith(FP) ? '/fp/' + u.slice(FP.length) : u; }

function img(src, alt, label, extra = '') {
  return `<img src="${esc(media(src))}" alt="${esc(alt)}" loading="lazy" decoding="async" data-fallback data-label="${esc(label || alt)}"${extra}>`;
}

function tile(t, ph = 'photo to come') {
  const pic = t.image
    ? img(t.image, t.name, t.name)
    : `<div class="ph" role="img" aria-label="${esc(t.name)}"><b>${esc(t.name)}</b><small>${esc(ph)}</small></div>`;
  return `      <figure class="bk-tile"><div class="pic">${pic}</div><figcaption><b>${esc(t.name)}</b><span>${esc(t.role || '')}</span></figcaption></figure>`;
}

function unitNav() {
  return `<div class="unit-nav">
  <a class="unit-nav__back" href="/" aria-label="Back to hallway">&larr; Back to hallway</a>
  <div class="unit-nav__doors">
    <a class="unit-nav__prev" href="#" id="nav-prev" aria-label="Previous store">&larr; Previous</a>
    <a class="unit-nav__next" href="#" id="nav-next" aria-label="Next store">Next &rarr;</a>
  </div>
</div>`;
}

function head(title, desc, image, b, extraCss = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(abs(image))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${b.colors.main}">
<link rel="stylesheet" href="/mall.css">
<link rel="stylesheet" href="/units/_brand-kit/brand-kit.css">${extraCss}
</head>`;
}

const GEN = '<!-- Built by scripts/build-brand-stores.mjs from data/brands.json. Edit the data, then run the script. -->';

// ---------- brand store ----------
function brandStore(b) {
  const w = wingOf(b);
  const facts = (b.facts || []).map((f) => `<li>${esc(f.label)}: <b>${esc(f.value)}</b></li>`).join('');
  const stats = (b.stats || []).length
    ? `\n    <div class="bk-stats">${b.stats.map((s) => `<div class="bk-stat"><b>${esc(s.big)}</b><span>${esc(s.small)}</span></div>`).join('')}</div>` : '';
  const about = (b.about || []).map((p) => `      <p>${esc(p)}</p>`).join('\n');
  const ing = (b.ingredients || []).length ? `
  <section class="bk-sec" id="inside">
    <div class="bk-h"><h2>${esc(b.ingredients_title || "What's inside")}</h2><span>${b.ingredients.length} on the shelf</span></div>${b.ingredients_note ? `\n    <p class="bk-note">${esc(b.ingredients_note)}</p>` : ''}
    <div class="bk-grid">
${b.ingredients.map((t) => tile(t, b.wing ? 'art to come' : 'photo to come')).join('\n')}
    </div>
  </section>` : '';
  const how = (b.how_to || []).length ? `
  <section class="bk-sec" id="how">
    <div class="bk-h"><h2>${esc(b.how_to_title || 'How to use it')}</h2><span>${b.how_to.length} steps</span></div>
    <ol class="bk-steps">
${b.how_to.map((s) => `      <li>${esc(s)}</li>`).join('\n')}
    </ol>
  </section>` : '';
  const gal = (b.gallery || []).length ? `
  <section class="bk-sec" id="around">
    <div class="bk-h"><h2>${esc(b.gallery_title || w.gallery_title)}</h2><span>${esc(b.gallery_sub || w.gallery_sub)}</span></div>
    <div class="bk-gallery">
${b.gallery.map((g) => `      <figure><div class="pic">${g.video
    ? `<video src="${esc(media(g.video))}" muted loop playsinline autoplay preload="metadata" aria-label="${esc(g.caption)}"></video>`
    : img(g.image, g.caption, g.caption)}</div><figcaption>${esc(g.caption)}</figcaption></figure>`).join('\n')}
    </div>
  </section>` : '';
  const more = [{ label: `The ${b.name} page`, url: b.page }, ...(b.extra_links || [])]
    .map((l) => `<a href="${esc(l.url)}">${esc(l.label)} &#8599;</a>`).join('');
  const hero = b.hero || {};
  const video = hero.video
    ? `\n    <video muted loop playsinline preload="metadata"${hero.poster ? ` poster="${esc(media(hero.poster))}"` : ''}><source src="${esc(media(hero.video))}" type="video/mp4"></video>` : '';
  const desc = `${b.product}: ${b.kind.toLowerCase()}. ${b.tagline} In ${w.name.replace(/^The /, 'the ')} of the Outlet Mall.`;

  return `${head(`${b.store_name} | Fruity Puppy Outlet Mall`, desc, hero.poster || '/assets/entrance.jpg', b)}
<body class="bk bk--${b.id}" style="${styleVars(b.colors)}">
${GEN}

<nav class="bk-top" aria-label="Where you are">
  <a href="/">&larr; Hallway</a>
  <span class="here">${esc(b.store_name)}</span>
  <a href="/units/${b.merch}/">Merch<span class="hide-sm"> next door</span> &rarr;</a>
</nav>

<header class="bk-hero" id="top">
  <div class="bk-hero__paint"></div>
  <div class="bk-hero__media">
    ${hero.poster ? `<img src="${esc(media(hero.poster))}" alt="${esc(hero.alt || b.product)}" decoding="async" data-fallback="hide">` : ''}${video}
  </div>
  <div class="bk-card">
    <p class="bk-eyebrow">${esc(w.eyebrow)} &middot; ${esc(b.kind)}</p>
    <h1 class="bk-title">${esc(b.product)}</h1>
    <p class="bk-tag">${esc(b.tagline)}</p>
    <ul class="bk-chips">${facts}</ul>
    <div class="bk-btns">
      <a class="bk-btn" href="${esc(b.buy.url)}">${esc(b.buy.label)} &#8599;</a>
      <a class="bk-btn bk-btn--ghost" href="/units/${b.merch}/">${esc(b.name)} merch &rarr;</a>
    </div>
  </div>
</header>

${family(b.id, 'store')}

<main class="bk-wrap">
  <section class="bk-sec bk-about" id="about">
${about}${stats}
  </section>
${ing}${how}${gal}

  <div class="bk-two">
    <aside class="bk-counter">
      <h2>The real counter</h2>
      <p>${esc(w.counter)}</p>
      <a class="bk-btn" href="${esc(b.buy.url)}">${esc(b.buy.label)} &#8599;</a>
      <div class="more">${more}</div>
    </aside>
    <a class="bk-door" href="/units/${b.merch}/">
      <h2>${esc(b.name)} merch, next door</h2>
      <p>Jackets, sweatsuits, hats, hoodies and jerseys in ${esc(b.name)} colours.</p>
      <span class="go">Walk over &rarr;</span>
      <span class="hangers" aria-hidden="true"><i></i><i></i><i></i></span>
    </a>
  </div>
</main>

<p class="bk-fine">${esc(w.fine)}</p>

${unitNav()}

<script src="/hallway.js" defer></script>
<script src="/mall.js" defer></script>
<script src="/units/_brand-kit/brand-kit.js" defer></script>
</body>
</html>
`;
}

// ---------- merch store ----------
function merchStore(b) {
  const w = wingOf(b);
  const desc = `${b.name} merch in ${w.name.replace(/^The /, 'the ')} of the Outlet Mall. Jackets, sweatsuits, hats, hoodies and jerseys.`;
  const counterBtn = w.shop
    ? `<a class="bk-btn" href="${esc(w.shop)}">${esc(w.shop_label)} &#8599;</a>`
    : `<a class="bk-btn" href="${esc(b.buy.url)}">${esc(b.buy.label)} &#8599;</a>`;
  const label = b.label_collection
    ? `<p>The ${esc(b.name)} jar-label collection is on the Fruity Puppy store right now.</p>
      ${counterBtn}`
    : `<p>${esc(w.merch_counter)}</p>
      ${counterBtn}`;
  return `${head(`${b.name} Merch | Fruity Puppy Outlet Mall`, desc, `/assets/doors/${b.merch}.svg`, b,
    '\n<link rel="stylesheet" href="/units/_brand-kit/merch.css">')}
<body class="bk bk--merch bk--${b.id}" style="${styleVars(b.colors)}">
${GEN}

<nav class="bk-top" aria-label="Where you are">
  <a href="/">&larr; Hallway</a>
  <span class="here">${esc(b.name)} Merch</span>
  <a href="/units/${b.store}/"><span class="hide-sm">Back to </span>${esc(b.short)} &rarr;</a>
</nav>

<header class="bk-hero bk-hero--merch" id="top">
  <div class="bk-hero__paint"></div>
  <div class="rail" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
  <div class="bk-card">
    <p class="bk-eyebrow">${esc(w.eyebrow)} &middot; Merch</p>
    <h1 class="bk-title">${esc(b.name)} Merch</h1>
    <p class="bk-tag" data-count>Racks are up, stock is on the way</p>
    <div class="bk-btns">
      <a class="bk-btn" href="#racks">See the racks &darr;</a>
      <a class="bk-btn bk-btn--ghost" href="/units/${b.store}/">${esc(b.store_name)} &rarr;</a>
    </div>
  </div>
</header>

${family(b.id, 'merch')}

<main class="bk-wrap" data-merch="/units/${b.merch}/">
  <section class="bk-sec bk-wall" data-live hidden>
    <div class="bk-h"><h2>On the wall</h2><span>Designs, not for sale yet</span></div>
    <div class="bk-gallery"></div>
  </section>

  <section class="bk-sec" id="racks" data-live>
    <div class="bk-h"><h2>The racks</h2><span>Human apparel, ${esc(b.name)} colours</span></div>
    <div class="bk-racks"><noscript><p class="bk-note">The racks need JavaScript to hang.</p></noscript></div>
  </section>

  <div class="bk-two">
    <aside class="bk-counter">
      <h2>The real counter</h2>
      ${label}
    </aside>
    <a class="bk-door" href="/units/${b.store}/">
      <h2>Back to ${esc(b.store_name)}</h2>
      <p>${esc(b.product)}. ${esc(b.tagline)}</p>
      <span class="go">Walk back &rarr;</span>
    </a>
  </div>
</main>

<p class="bk-fine">${esc(w.merch_fine)}</p>

${unitNav()}

<script src="/hallway.js" defer></script>
<script src="/mall.js" defer></script>
<script src="/units/_brand-kit/brand-kit.js" defer></script>
<script src="/units/_brand-kit/merch.js" defer></script>
</body>
</html>
`;
}

function emptyProducts(b) {
  return JSON.stringify({
    _read_me: 'Merch Bot: add products to "products". Each one hangs on the rack named in its "rack". Open hangers show for every slot a rack still has free. Full guide: /docs/MERCH-BOT.md',
    _product_shape: {
      id: 'unique-slug-for-this-piece',
      name: 'Name exactly as it is sold',
      rack: 'hoodies',
      image: 'assets/your-photo.jpg  (or a full https URL)',
      price: '$00.00 as shown on the real store',
      colors: ['Black', 'White'],
      sizes: ['S', 'M', 'L', 'XL', '2XL'],
      status: 'available  or  coming-soon',
      buy_url: 'https://... the page where it is really sold',
      blurb: 'One short line'
    },
    store: b.merch,
    brand: b.id,
    racks: [
      { id: 'jackets', name: 'Jackets', slots: 3, wall: 'left' },
      { id: 'sweatsuits', name: 'Sweatsuits', slots: 3, wall: 'left' },
      { id: 'hoodies', name: 'Hoodies', slots: 3, wall: 'back' },
      { id: 'jerseys', name: 'Jerseys', slots: 3, wall: 'right' },
      { id: 'hats', name: 'Hats', slots: 3, wall: 'counter' }
    ],
    products: []
  }, null, 2) + '\n';
}

function merchReadme(b) {
  return `# ${b.name} Merch

Merch store for ${b.store_name} (\`/units/${b.store}/\`), in ${wingOf(b).name.replace(/^The /, 'the ')}.

- \`index.html\` is built by \`scripts/build-brand-stores.mjs\` from \`data/brands.json\`. Don't hand-edit it.
- \`products.json\` is the stock. Merch Bot owns it. The page reads it live, no build step.
- \`assets/\` holds product photos. Point a product's \`image\` at \`assets/<file>\`.

How to add a product: see \`/docs/MERCH-BOT.md\`.
`;
}

// ---------- painted hallway doors ----------
function door(title, sub, b, kind) {
  const c = b.colors;
  const stripes = Array.from({ length: 8 }, (_, i) =>
    `<rect x="${i * 75}" y="120" width="75" height="70" fill="${i % 2 ? '#FFFFFF' : c.main}"/>`).join('');
  const scallops = Array.from({ length: 8 }, (_, i) =>
    `<circle cx="${i * 75 + 37.5}" cy="190" r="37.5" fill="${i % 2 ? '#FFFFFF' : c.main}"/>`).join('');
  const window = kind === 'merch'
    ? `<rect x="70" y="330" width="460" height="10" rx="5" fill="${c.deep}"/>
      <rect x="100" y="345" width="80" height="150" rx="22" fill="${c.sun}"/>
      <rect x="210" y="345" width="80" height="190" rx="22" fill="${c.main}"/>
      <rect x="320" y="345" width="80" height="170" rx="22" fill="${c.deep}"/>
      <rect x="430" y="345" width="70" height="80" rx="35" fill="${c.sun}"/>`
    : `<g transform="translate(225 330) scale(6.2)" fill="${c.main}">${ICONS[b.icon] || ICONS.jar}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" role="img" aria-label="${esc(title)}">
  <rect width="600" height="800" fill="${c.soft}"/>
  <rect x="0" y="0" width="600" height="130" fill="${c.deep}"/>
  <text x="300" y="82" text-anchor="middle" font-family="ui-rounded,'Nunito','Varela Round',system-ui,sans-serif" font-size="${title.length > 16 ? 40 : 52}" font-weight="800" fill="#FFFFFF">${esc(title)}</text>
  ${stripes}${scallops}
  <rect x="50" y="290" width="500" height="290" rx="34" fill="#FFF8EC" stroke="${c.deep}" stroke-width="10"/>
  ${window}
  <rect x="190" y="600" width="220" height="200" rx="18" fill="${c.deep}"/>
  <circle cx="380" cy="700" r="9" fill="${c.sun}"/>
  <text x="300" y="660" text-anchor="middle" font-family="ui-rounded,'Nunito',system-ui,sans-serif" font-size="26" font-weight="700" fill="${c.soft}">${esc(sub)}</text>
</svg>
`;
}

// ---------- run ----------
for (const b of brands) {
  if (!b.hand_built) write(`units/${b.store}/index.html`, brandStore(b));
  else {
    const p = join(root, 'units', b.store, 'index.html');
    const html = readFileSync(p, 'utf8');
    const A = '<!-- brand-kit:counter:start -->';
    const Z = '<!-- brand-kit:counter:end -->';
    const a = html.indexOf(A), z = html.indexOf(Z);
    if (a < 0 || z < a) console.warn(`skip ${b.store}: no brand-kit markers`);
    else {
      const facts = (b.facts || []).map((f) => `<li>${esc(f.label)}: <b>${esc(f.value)}</b></li>`).join('');
      const how = (b.how_to || []).map((s) => `        <li>${esc(s)}</li>`).join('\n');
      const block = `
<div class="bk bk-inset" style="${styleVars(b.colors)}">
  ${family(b.id, 'store')}
  <div class="bk-wrap">
    <section class="bk-sec" id="how">
      <div class="bk-h"><h2>How to use it</h2><span>${esc(b.product)}</span></div>
      <ul class="bk-chips">${facts}</ul>
      <ol class="bk-steps" style="margin-top:16px">
${how}
      </ol>
    </section>
    <div class="bk-two">
      <aside class="bk-counter">
        <h2>The real counter</h2>
        <p>Buying happens on fruitypuppy.com, in a new tab. The warehouse stays right here.</p>
        <a class="bk-btn" href="${esc(b.buy.url)}">${esc(b.buy.label)} &#8599;</a>
      </aside>
      <a class="bk-door" href="/units/${b.merch}/">
        <h2>${esc(b.name)} merch, next door</h2>
        <p>Jackets, sweatsuits, hats, hoodies and jerseys in ${esc(b.name)} colours.</p>
        <span class="go">Walk over &rarr;</span>
        <span class="hangers" aria-hidden="true"><i></i><i></i><i></i></span>
      </a>
    </div>
  </div>
</div>
`;
      writeFileSync(p, html.slice(0, a + A.length) + block + html.slice(z));
      console.log('updated counter in', `units/${b.store}/index.html`);
    }
  }

  write(`units/${b.merch}/index.html`, merchStore(b));
  const prod = join(root, 'units', b.merch, 'products.json');
  if (!existsSync(prod)) write(`units/${b.merch}/products.json`, emptyProducts(b));
  const readme = join(root, 'units', b.merch, 'README.md');
  if (!existsSync(readme)) write(`units/${b.merch}/README.md`, merchReadme(b));
  const keep = join(root, 'units', b.merch, 'assets', '.gitkeep');
  if (!existsSync(join(root, 'units', b.merch, 'assets'))) write(`units/${b.merch}/assets/.gitkeep`, '');
  else if (!existsSync(keep)) { /* folder already has files */ }

  write(`assets/doors/${b.merch}.svg`, door(`${b.name} Merch`, 'MERCH', b, 'merch'));
  if (!b.hand_built && !existsSync(join(root, 'assets', `${b.store}.jpg`))) write(`assets/doors/${b.store}.svg`, door(b.store_name, b.short.toUpperCase(), b, 'store'));
}
console.log('Done. If data/stores.json changed, run: node scripts/prerender-directory.mjs');

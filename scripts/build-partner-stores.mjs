// Build Partner Row from data/partners.json. No dependencies.
//
//   node scripts/build-partner-stores.mjs
//
// Partner Row holds shops that live on their own websites. For every partner:
//   units/<id>/index.html      the store: its own products, each linking to its real page
//   units/<id>/products.json   merch rack stock, only if missing. Never overwritten: Merch Bot owns it.
//   units/<id>/README.md       only if missing
//   assets/doors/<id>.svg      painted hallway door
// and data/stores.json gets a row for any partner it doesn't list yet (district "partners").
//
// Then run node scripts/prerender-directory.mjs so the hallway lists the new doors.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data', 'partners.json'), 'utf8'));
const partners = data.partners;
const wing = data.wing;
const SITE = 'https://outletmall.space';

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (u) => (/^https?:/.test(u) ? u : SITE + u);
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
const write = (rel, text) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
  console.log('wrote', rel);
};

const ICONS = {
  leaf: '<path d="M20 3C9 3 4 9 4 15c0 2 .6 3.6 1.5 5l1.6-1.6C9 14 12 11 16 9c-3.5 2.6-6.3 5.8-8 9.6 1.2.6 2.6.9 4 .9 6 0 9-6 8-16.5z"/>',
  music: '<path d="M9 17.5V6l11-2.5v11.5"/><circle cx="6.5" cy="17.5" r="3"/><circle cx="17.5" cy="15" r="3"/><path d="M9 6l11-2.5V7L9 9.5z"/>',
  flame: '<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5 .2 2 1 3 2 3.5C11 9 11 5 12 2z"/><path d="M12 22a3 3 0 0 1-3-3c0-1.6 1.3-2.6 3-4.5 1.7 1.9 3 2.9 3 4.5a3 3 0 0 1-3 3z" fill="#fff" opacity=".55"/>',
  gavel: '<path d="M13.5 2.5l6 6-2.2 2.2-6-6z"/><path d="M9.6 6.4l6 6-2.4 2.4-6-6z"/><path d="M11 12.6L3.4 20.2a1.4 1.4 0 0 0 2 2L13 14.6z"/><rect x="12" y="19.5" width="10" height="2.5" rx="1"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/><path d="M10.6 14.6l-3-3 1.4-1.4 1.6 1.6 4.4-4.4 1.4 1.4z" fill="#fff"/>',
  star: '<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/>',
  sprout: '<path d="M11 21v-8C11 8 8 5 3 5c0 5 3 8 8 8"/><path d="M13 21v-6c0-4 2.5-7 8-7 0 4.5-3 7-8 7"/><rect x="6" y="20" width="12" height="2.5" rx="1"/>'
};
const icon = (name, size = 24) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${ICONS[name] || ICONS.star}</svg>`;
const styleVars = (c) => `--main:${c.main};--soft:${c.soft};--deep:${c.deep};--sun:${c.sun}`;

function picture(src, alt) {
  if (!src) return `<div class="ph" role="img" aria-label="${esc(alt)}"><b>${esc(alt)}</b><small>photo to come</small></div>`;
  return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" data-fallback data-label="${esc(alt)}">`;
}

function product(p, shop) {
  const meta = [
    p.price ? `<em class="price">${esc(p.price)}</em>` : '',
    p.was ? `<s class="was">${esc(p.was)}</s>` : '',
    p.badge ? `<em class="badge">${esc(p.badge)}</em>` : ''
  ].join('');
  const audio = p.audio
    ? `\n          <audio controls preload="none" src="${esc(p.audio)}" aria-label="Play ${esc(p.name)}"></audio>`
    : '';
  return `        <article class="pk-item">
          <a class="pk-item__link" href="${esc(p.url)}">
            <div class="pic">${picture(p.image, p.name)}</div>
            <div class="pk-item__body">
              <b>${esc(p.name)}</b>${p.line ? `\n              <span>${esc(p.line)}</span>` : ''}
              ${meta ? `<div class="pk-meta">${meta}</div>` : ''}
            </div>
          </a>${audio}
          <a class="pk-go" href="${esc(p.url)}">See it on ${esc(host(p.url || shop))} &#8599;</a>
        </article>`;
}

function shelves(b) {
  const groups = [];
  if (b.grouped || b.products.some((p) => p.group)) {
    for (const p of b.products) {
      const g = p.group || 'More';
      let row = groups.find((x) => x.name === g);
      if (!row) groups.push(row = { name: g, items: [] });
      row.items.push(p);
    }
  } else groups.push({ name: null, items: b.products });
  const multi = groups.length > 1;
  return groups.map((g) => `  <section class="bk-sec" id="${multi ? 'shelf-' + g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'shelf'}">
    <div class="bk-h"><h2>${esc(multi ? g.name : b.shelf_title)}</h2><span>${g.items.length} ${multi ? '' : 'on the shelf'}</span></div>
      <div class="pk-grid">
${g.items.map((p) => product(p, b.shop)).join('\n')}
      </div>
  </section>`).join('\n');
}

function row(current) {
  const items = partners.map((p) => {
    const here = p.id === current ? ' aria-current="page"' : '';
    return `      <li><a href="/units/${p.id}/"${here} style="--c:${p.colors.main}"><span class="dot">${icon(p.icon)}</span>${esc(p.name)}<small>${esc(host(p.site))}</small></a></li>`;
  }).join('\n');
  return `<nav class="bk-family" aria-label="Every store on ${esc(wing.name)}">
    <p>Every store on ${esc(wing.name)}</p>
    <ul>
${items}
    </ul>
  </nav>`;
}

function store(b) {
  const title = `${b.name} | Fruity Puppy Outlet Mall`;
  const desc = `${b.name} on ${wing.name} in the Outlet Mall. ${b.products.length} items, each linking to its page on ${host(b.site)}.`;
  const ogImg = (b.hero && b.hero.image) || `/assets/doors/${b.id}.svg`;
  const chips = (b.chips || []).map(([k, v]) => `<li>${esc(k)}: <b>${esc(v)}</b></li>`).join('');
  const heroMedia = b.hero && b.hero.image
    ? `\n  <div class="bk-hero__media"><img src="${esc(b.hero.image)}" alt="${esc(b.hero.alt || b.name)}" decoding="async" data-fallback="hide"></div>`
    : '';
  const logo = b.logo ? `<img class="pk-logo" src="${esc(b.logo)}" alt="${esc(b.name)} logo" decoding="async" data-fallback="hide">` : '';
  const aisles = b.aisles ? `
  <section class="bk-sec" id="aisles">
    <div class="bk-h"><h2>Every aisle</h2><span>${b.aisles.length} departments on ${esc(host(b.site))}</span></div>
    <ul class="pk-aisles">
${b.aisles.map(([n, u]) => `      <li><a href="${esc(u)}">${esc(n)} &#8599;</a></li>`).join('\n')}
    </ul>
  </section>` : '';
  const note = b.shelf_note ? `\n  <p class="bk-note">${esc(b.shelf_note)}</p>` : '';
  const notice = b.notice ? `\n  <p class="bk-note pk-notice">From ${esc(host(b.site))}: ${esc(b.notice)}</p>` : '';
  const merch = b.merch ? `
  <div data-merch="/units/${b.id}/">
    <section class="bk-sec bk-wall" data-live hidden>
      <div class="bk-h"><h2>On the wall</h2><span>Designs</span></div>
      <div class="bk-gallery"></div>
    </section>
    <section class="bk-sec" id="racks" data-live>
      <div class="bk-h"><h2>${esc(b.name)} merch</h2><span data-count>Racks are up, stock is on the way</span></div>
      <div class="bk-racks"><noscript><p class="bk-note">The racks need JavaScript to hang.</p></noscript></div>
    </section>
  </div>` : '';
  const more = (b.links || []).map(([n, u]) => `<a href="${esc(u)}">${esc(n)} &#8599;</a>`).join(' ');
  const related = (b.related || []).map((id) => partners.find((p) => p.id === id)).filter(Boolean);
  const door = related[0]
    ? `
    <a class="bk-door" href="/units/${related[0].id}/">
      <h2>${esc(related[0].name)}</h2>
      <p>${esc(related[0].tag || host(related[0].site))}</p>
      <span class="go">Walk over &rarr;</span>
    </a>`
    : `
    <a class="bk-door" href="/#map">
      <h2>The mall map</h2>
      <p>Every store, and where you are.</p>
      <span class="go">Open the map &rarr;</span>
    </a>`;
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
<meta property="og:image" content="${esc(abs(ogImg))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${b.colors.main}">
<link rel="stylesheet" href="/mall.css">
<link rel="stylesheet" href="/units/_brand-kit/brand-kit.css">
<link rel="stylesheet" href="/units/_brand-kit/merch.css">
<link rel="stylesheet" href="/units/_partner-kit/partner.css">
</head>
<body class="bk pk pk--${b.id}${b.dark ? ' pk--dark' : ''}" style="${styleVars(b.colors)}">
<!-- Built by scripts/build-partner-stores.mjs from data/partners.json. Edit the data, then run the script. -->

<nav class="bk-top" aria-label="Where you are">
  <a href="/#${b.id}">&larr; Hallway</a>
  <span class="here">${esc(b.name)}</span>
  <a href="/#map">Map<span class="hide-sm"> of the mall</span> &rarr;</a>
</nav>

<header class="bk-hero pk-hero${b.hero ? '' : ' pk-hero--paint'}" id="top">
  <div class="bk-hero__paint"></div>${heroMedia}
  <div class="bk-card">
    ${logo}<p class="bk-eyebrow">${esc(wing.name)} &middot; ${esc(host(b.site))}</p>
    <h1 class="bk-title">${esc(b.name)}</h1>
    ${b.tag ? `<p class="bk-tag">${esc(b.tag)}</p>` : ''}
    ${chips ? `<ul class="bk-chips">${chips}</ul>` : ''}
    <div class="bk-btns">
      <a class="bk-btn" href="${esc(b.shop)}">${esc(b.shop_label)} &#8599;</a>
      <a class="bk-btn bk-btn--ghost" href="#${b.grouped ? 'shelves' : 'shelf'}">${esc(b.shelf_title)} &darr;</a>
    </div>
  </div>
</header>

${row(b.id)}

<main class="bk-wrap" id="shelves">${note}
${shelves(b)}${aisles}${notice}${merch}

  <div class="bk-two">
    <aside class="bk-counter">
      <h2>The real counter</h2>
      <p>This room is the window. Buying happens on ${esc(host(b.site))}, in a new tab, and the mall stays right where you left it.</p>
      <a class="bk-btn" href="${esc(b.shop)}">${esc(b.shop_label)} &#8599;</a>${more ? `\n      <div class="more">${more}</div>` : ''}
    </aside>${door}
  </div>
</main>

<p class="bk-fine">Names, prices and photos from ${esc(host(b.site))}, read Dec 21, 2026. Prices can change; the shop's own page has the final word.</p>

<div class="unit-nav">
  <a class="unit-nav__back" href="/" aria-label="Back to hallway">&larr; Back to hallway</a>
  <div class="unit-nav__doors">
    <a class="unit-nav__prev" href="#" id="nav-prev" aria-label="Previous store">&larr; Previous</a>
    <a class="unit-nav__next" href="#" id="nav-next" aria-label="Next store">Next &rarr;</a>
  </div>
</div>

<script src="/hallway.js" defer></script>
<script src="/mall.js" defer></script>
<script src="/units/_brand-kit/brand-kit.js" defer></script>${b.merch ? '\n<script src="/units/_brand-kit/merch.js" defer></script>' : ''}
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
    store: b.id,
    brand: b.id,
    racks: [
      { id: 'tees', name: 'Tees', slots: 3, wall: 'left' },
      { id: 'hoodies', name: 'Hoodies', slots: 3, wall: 'back' },
      { id: 'hats', name: 'Hats', slots: 3, wall: 'right' }
    ],
    products: []
  }, null, 2) + '\n';
}

function readme(b) {
  return `# ${b.name}

Partner Row store for ${b.site}

- \`index.html\` is built by \`scripts/build-partner-stores.mjs\` from \`data/partners.json\`. Don't hand-edit it.
- Every product links to its own page on ${host(b.site)}. The mall never takes payment.${b.merch ? `
- \`products.json\` is the merch rack. Merch Bot owns it; the page reads it live. Guide: \`/docs/MERCH-BOT.md\`.` : ''}
`;
}

function door(b) {
  const c = b.colors;
  const t = b.name;
  const stripes = Array.from({ length: 8 }, (_, i) =>
    `<rect x="${i * 75}" y="120" width="75" height="70" fill="${i % 2 ? '#FFFFFF' : c.main}"/>`).join('');
  const scallops = Array.from({ length: 8 }, (_, i) =>
    `<circle cx="${i * 75 + 37.5}" cy="190" r="37.5" fill="${i % 2 ? '#FFFFFF' : c.main}"/>`).join('');
  const size = t.length > 20 ? 34 : t.length > 15 ? 40 : 52;
  const bg = b.dark ? c.deep : c.soft;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" role="img" aria-label="${esc(t)}">
  <rect width="600" height="800" fill="${bg}"/>
  <rect x="0" y="0" width="600" height="130" fill="${b.dark ? '#000000' : c.deep}"/>
  <text x="300" y="82" text-anchor="middle" font-family="ui-rounded,'Nunito','Varela Round',system-ui,sans-serif" font-size="${size}" font-weight="800" fill="#FFFFFF">${esc(t)}</text>
  ${stripes}${scallops}
  <rect x="50" y="290" width="500" height="290" rx="34" fill="#FFF8EC" stroke="${c.deep}" stroke-width="10"/>
  <g transform="translate(225 330) scale(6.2)" fill="${c.main}">${ICONS[b.icon] || ICONS.star}</g>
  <rect x="190" y="600" width="220" height="200" rx="18" fill="${b.dark ? c.main : c.deep}"/>
  <circle cx="380" cy="700" r="9" fill="${c.sun}"/>
  <text x="300" y="660" text-anchor="middle" font-family="ui-rounded,'Nunito',system-ui,sans-serif" font-size="26" font-weight="700" fill="${b.dark ? c.deep : c.soft}">${esc(b.door_sub || 'SHOP')}</text>
</svg>
`;
}

// ---------- run ----------
for (const b of partners) {
  write(`units/${b.id}/index.html`, store(b));
  write(`assets/doors/${b.id}.svg`, door(b));
  if (!existsSync(join(root, 'units', b.id, 'README.md'))) write(`units/${b.id}/README.md`, readme(b));
  if (b.merch && !existsSync(join(root, 'units', b.id, 'products.json'))) write(`units/${b.id}/products.json`, emptyProducts(b));
}

// Doors in the hallway: add a row for any partner data/stores.json doesn't list yet.
const storesPath = join(root, 'data', 'stores.json');
const stores = JSON.parse(readFileSync(storesPath, 'utf8'));
let added = 0;
for (const b of partners) {
  if (stores.some((s) => s.id === b.id)) continue;
  const n = b.products.length;
  stores.push({
    id: b.id,
    name: b.name,
    path: `/units/${b.id}/`,
    image: `/assets/doors/${b.id}.svg`,
    description: (b.tag ? b.tag.replace(/([^.!?])$/, '$1.') + ' ' : '') + `${n} items from ${host(b.site)}.`,
    district: wing.district,
    status: 'open'
  });
  added++;
}
if (added) {
  writeFileSync(storesPath, JSON.stringify(stores, null, 2) + '\n');
  console.log(`added ${added} doors to data/stores.json`);
}

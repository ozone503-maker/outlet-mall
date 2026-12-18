// Build the town: one room in the mall for every place on the town map, plus the
// clickable town map. Everything comes from data/town.json. No dependencies.
// Usage: node scripts/build-town.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const town = JSON.parse(readFileSync(join(root, 'data', 'town.json'), 'utf8'));
const places = town.places;
const byId = Object.fromEntries(places.map((p) => [p.id, p]));

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const outbound = (u) => /^https?:/.test(u);
const ext = (u) => (outbound(u) ? ' target="_blank" rel="noopener"' : '');
const label = (p) => p.short || p.name;

// Roads are two-way. The mall connects to everything (it's the center of town).
const roads = new Map(places.map((p) => [p.id, new Set()]));
for (const [a, b] of town.roads) { roads.get(a)?.add(b); roads.get(b)?.add(a); }
for (const p of places) if (p.id !== 'outlet-mall' && p.id !== 'tourists') { roads.get(p.id).add('outlet-mall'); roads.get('outlet-mall').add(p.id); }

const STATUS = {
  live: 'Live site',
  soon: 'Site coming soon',
  needed: 'Site address needed',
  inside: 'Inside the mall'
};

function siteBlock(p) {
  const s = p.site || {};
  if (s.url && s.status !== 'needed') {
    const note = s.status === 'soon' ? `<p class="go__note">${esc(host(s.url))} is coming soon, so the page may not be up yet.</p>` : `<p class="go__note">Opens the real site in a new tab. The mall stays where you left it.</p>`;
    return `<a class="go" href="${esc(s.url)}" target="_blank" rel="noopener">Go to ${esc(host(s.url))}</a>\n   ${note}`;
  }
  return `<div class="needsite" data-site-slot="${esc(p.id)}"><b>Site address goes here</b>${esc(label(p))} doesn't have a live site we could find yet. Put its address in data/town.json (site.url) and run node scripts/build-town.mjs; this turns into the door out.</div>`;
}

function room(p) {
  const shot = `/units/${p.id}/assets/storefront.jpg`;
  const exhibits = (p.exhibits || []).map((x) => {
    const inner = `<b>${esc(x.n)}</b><span>${esc(x.d)}</span>${x.u ? `<small>${outbound(x.u) ? esc(host(x.u)) + ' \u2197' : 'In the mall \u2192'}</small>` : ''}`;
    return x.u ? `  <a class="exhibit" href="${esc(x.u)}"${ext(x.u)}>${inner}</a>` : `  <div class="exhibit">${inner}</div>`;
  }).join('\n');
  const roadList = [...roads.get(p.id)].map((id) => byId[id]).filter(Boolean)
    .sort((a, b) => (a.id === 'outlet-mall' ? -1 : b.id === 'outlet-mall' ? 1 : 0))
    .map((q) => `  <li><a href="${esc(q.door)}" style="--rc:${q.color};--rd:${q.dark}">${esc(label(q))} <small>${esc(q.tag)}</small></a></li>`).join('\n');
  const teller = p.wallet ? `
 <section class="block" id="teller">
  <div class="label"><h2>Teller window</h2><span>Your wallet, at the counter</span></div>
  <div class="teller">
   <div class="teller__glass" id="kudoken-wallet" data-kudoken-wallet>
    <b>Wallet loading</b>
    <strong>Link a wallet, pay in KDU or USD</strong>
    <p>The shared Kudoken wallet opens here, the same one every site in town uses.</p>
    <div class="teller__pays"><span>KDU</span><span>USD</span></div>
   </div>
   <div class="teller__try">
    <div>
     <b>Try a checkout</b>
     <p>A one dollar test order, paid in test KDU on Base Sepolia. It shows how a KDU payment works in any store in town. Dollar prices keep their usual checkout.</p>
    </div>
    <div data-kdu-pay data-store="${esc(p.id)}" data-sku="test-order"></div>
   </div>
  </div>
 </section>` : '';
  const desc = `${p.name}, ${p.tag.toLowerCase()}. ${p.line}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(p.name)} | Fruity Puppy Outlet Mall</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://outletmall.space${esc(p.door)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(p.name)}">
<meta property="og:description" content="${esc(p.line)}">
<meta property="og:url" content="https://outletmall.space${esc(p.door)}">
<meta property="og:image" content="https://outletmall.space/assets/town/${esc(p.id)}.png">
<link rel="stylesheet" href="/mall.css">
<link rel="stylesheet" href="/town/town.css">
</head>
<!-- Built by scripts/build-town.mjs from data/town.json. Edit those, not this file. -->
<body class="townroom" style="--c:${p.color};--d:${p.dark}">

<section class="front" id="approach">
 <div class="awning" aria-hidden="true"></div>
 <div class="front__body">
  <div class="front__art slot" data-shot="${esc(shot)}" data-need="${esc(p.need)}">
   <img class="slot__stand" src="/assets/town/${esc(p.id)}.png" alt="${esc(p.name)} on the town map" decoding="async">
   <span class="slot__tag"><b>Art goes here</b><i>units/${esc(p.id)}/assets/storefront.jpg</i><em>${esc(p.need)}</em></span>
  </div>
  <div class="front__text">
   <p class="eyebrow">Town map &middot; Fruity Puppy Outlet Mall</p>
   <h1 class="title">${esc(p.name)}</h1>
   <p class="tag">${esc(p.tag)}</p>
   <p class="sub">${esc(p.line)}</p>
   ${siteBlock(p)}
  </div>
 </div>
</section>

<div class="wrap">
 <section class="block" id="inside">
  <div class="label"><h2>Inside</h2><span>${esc(STATUS[p.site?.status] || '')}</span></div>
  <div class="exhibits">
${exhibits}
  </div>
 </section>
${teller}
 <section class="block" id="roads">
  <div class="label"><h2>Roads from here</h2><span>The arrows on the town map</span></div>
  <ul class="roads">
${roadList}
  </ul>
  <p class="roads__map"><a href="/map/">See the whole town map</a></p>
 </section>
</div>

<p class="fine">${esc(p.name)} &middot; Fruity Puppy Outlet Mall</p>

<div class="unit-nav">
 <a class="unit-nav__back" href="/" aria-label="Back to hallway">&larr; Back to hallway</a>
 <div class="unit-nav__doors">
  <a class="unit-nav__prev" href="#" id="nav-prev" aria-label="Previous store">&larr; Previous</a>
  <a class="unit-nav__next" href="#" id="nav-next" aria-label="Next store">Next &rarr;</a>
 </div>
</div>

<script src="/hallway.js" defer></script>
<script src="/mall.js" defer></script>
<script src="/town/town.js" defer></script>
${p.wallet ? '<script src="/kudoken/kdu-pay.js" defer></script>\n' : ''}</body>
</html>
`;
}

function mapPage() {
  const { width: W, height: H } = town.map;
  const pct = (v, of) => `${Math.round((v / of) * 10000) / 100}%`;
  const spots = places.map((p) => {
    const [x0, y0, x1, y1] = p.box;
    return `   <a class="spot" href="${esc(p.door)}" style="left:${pct(x0, W)};top:${pct(y0, H)};width:${pct(x1 - x0, W)};height:${pct(y1 - y0, H)};--d:${p.dark}" aria-label="${esc(p.name)}: walk in"><span>Walk in</span></a>`;
  }).join('\n');
  const rows = places.map((p) => {
    const s = p.site || {};
    const site = s.url && s.status !== 'needed' && s.status !== 'inside'
      ? `<a class="site" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(host(s.url))}</a>${s.status === 'soon' ? ' <em class="soon">coming soon</em>' : ''}`
      : s.status === 'needed' ? '<em class="needed">Site address needed</em>' : '<em class="inside">Inside the mall</em>';
    return `   <li style="--c:${p.color};--d:${p.dark}"><a class="walk" href="${esc(p.door)}"><strong>${esc(p.name)}</strong><span>${esc(p.tag)}</span></a><p>${site}</p></li>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Town map | Fruity Puppy Outlet Mall</title>
<meta name="description" content="The town around Fruity Puppy Outlet Mall. Tap any building to walk in. Apartments, a space factory, a credit union, dog races, farms, a robot lounge, and a movie theater.">
<link rel="canonical" href="https://outletmall.space/map/">
<meta property="og:type" content="website">
<meta property="og:title" content="Town map">
<meta property="og:description" content="The town around Fruity Puppy Outlet Mall. Tap any building to walk in.">
<meta property="og:url" content="https://outletmall.space/map/">
<meta property="og:image" content="https://outletmall.space${esc(town.map.image)}">
<meta property="og:image:width" content="${W}">
<meta property="og:image:height" content="${H}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/mall.css">
<style>
body{margin:0;background:#FFF6E6;color:#1C1712;font-family:system-ui,-apple-system,sans-serif;line-height:1.5}
.map{max-width:1400px;margin:0 auto;padding:clamp(28px,6vh,64px) clamp(14px,4vw,64px) 90px}
.map__back{display:inline-block;margin:0 0 clamp(18px,4vh,36px);color:#5B3F8C;text-decoration:none;font-weight:600;font-size:.9rem}
.map h1{margin:0;font-weight:800;letter-spacing:-.025em;font-size:clamp(2rem,7vmin,4.4rem);line-height:1}
.map__lede{margin:.6em 0 clamp(18px,4vh,36px);color:#5A5046;max-width:56ch}
.board{position:relative;margin:0;border:3px solid #5B3F8C;border-radius:14px;overflow:hidden;background:#FFF6E6}
.board img{display:block;width:100%;height:auto}
.spot{position:absolute;display:flex;align-items:flex-end;justify-content:center;border-radius:12px;text-decoration:none;
  outline:3px solid transparent;transition:outline-color 160ms,background 160ms}
.spot span{margin-bottom:-2px;padding:2px 10px;border-radius:999px 999px 0 0;background:var(--d);color:#fff;font-size:clamp(.5rem,1.1vw,.75rem);font-weight:700;opacity:0;transition:opacity 160ms}
.spot:hover,.spot:focus-visible{outline-color:var(--d);background:rgba(255,255,255,.18)}
.spot:hover span,.spot:focus-visible span{opacity:1}
.places{list-style:none;margin:clamp(28px,6vh,56px) 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.places li{background:var(--c);border:2px solid var(--d);border-radius:12px;box-shadow:4px 5px 0 var(--d);overflow:hidden}
.places .walk{display:block;padding:14px 16px 10px;text-decoration:none;color:inherit}
.places .walk strong{display:block;font-size:1.05rem;line-height:1.2}
.places .walk strong::after{content:" \\2192";color:var(--d)}
.places .walk span{display:block;font-size:.85rem;color:#5A5046}
.places p{margin:0;padding:8px 16px 12px;background:rgba(255,255,255,.55);font-size:.82rem}
.places .site{color:#1C1712;font-weight:600}
.places .site::after{content:" \\2197"}
.places em{font-style:normal;color:#5A5046}
.places em.needed{border-bottom:1px dashed #5A5046}
</style>
</head>
<!-- Built by scripts/build-town.mjs from data/town.json. Edit those, not this file. -->
<body>
  <main class="map">
    <a class="map__back" href="/">&larr; Back to hallway</a>
    <h1>Town map</h1>
    <p class="map__lede">The mall sits in the middle of town. Tap any building to walk in; every place has a door in the mall that opens onto its real site.</p>
    <figure class="board">
      <img src="${esc(town.map.image)}" width="${W}" height="${H}" decoding="async"
        alt="A map of the town with Fruity Puppy Outlet Mall at the center, roads running to every other place: ${esc(places.filter((p) => p.id !== 'outlet-mall').map((p) => `${p.name} (${p.tag.toLowerCase()})`).join(', '))}.">
${spots}
    </figure>
    <ul class="places">
${rows}
    </ul>
  </main>
</body>
</html>
`;
}

for (const p of places.filter((x) => x.room)) {
  const dir = join(root, 'units', p.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), room(p));
  console.log(`units/${p.id}/index.html`);
}
writeFileSync(join(root, 'map', 'index.html'), mapPage());
console.log('map/index.html');

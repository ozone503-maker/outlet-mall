// LASTHUMAN room. Built like lasthuman.shop's home page and /store: his picks between his three lines,
// then every product shelf by shelf, then the news. Products, prices, words and news all come live from
// lasthuman.shop (proxied at /lh/ in vercel.json). Buying goes to lasthuman.shop's own /buy/<sku>,
// which opens his Stripe checkout; Printify prints and ships. Nothing here sets a price or takes payment.
(function () {
  const SITE = 'https://lasthuman.shop';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safe = u => /^https?:\/\//i.test(u || '') ? u : '';
  const money = c => '$' + (c / 100).toFixed(2).replace(/\.00$/, '');
  const imgSrc = u => /^https?:/.test(u) ? u : '/lh/' + String(u).replace(/^\//, '');
  const day = d => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  // Same shelf order as lasthuman.shop/store.
  const SHELVES = ['Tees', 'Hoodies', 'Crewnecks', 'Beanies & Caps', 'Stickers & Pins', 'Bumper Stickers', 'Mugs & Totes', 'Posters & Phone Cases', 'Flags', 'Masks & Gaiters', 'Sweatsuits', 'Jackets', 'Jerseys', 'Hats'];
  const $ = id => document.getElementById(id);
  let byId = {};

  const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const catalog = () => getJSON('/lh/api/catalog').catch(() => getJSON('/units/lasthuman/catalog-snapshot.json'));

  // Room order comes from room.json (also the layout a VR build reads).
  getJSON('/units/lasthuman/room.json').then(room => {
    const main = $('room');
    (room.sections || []).forEach(s => {
      const el = main.querySelector(`[data-section="${s.id}"]`);
      if (el) { el.dataset.depth = s.depth_m; main.appendChild(el); }
    });
  }).catch(() => {});

  function shelfPrice(p, v) {
    const prices = (p.variants || []).filter(x => x.available !== false && x.price_cents > 0).map(x => x.price_cents);
    const low = prices.length ? Math.min(...prices) : (v.price_cents || 0);
    return prices.length && Math.max(...prices) !== low ? 'from ' + money(low) : money(v.price_cents || 0);
  }

  function gearTable(products) {
    const cell = p => {
      const v = (p.variants || []).find(x => x.available !== false) || (p.variants || [])[0] || {};
      const img = p.images && p.images.length
        ? `<img src="${esc(imgSrc(p.images[0]))}" alt="${esc(p.title)}" loading="lazy">` : '<span class="slot">Design coming</span>';
      const open = inner => `<a class="lh-open" href="${SITE}/product/${esc(p.id)}" data-id="${esc(p.id)}">${inner}</a>`;
      return `<td>${open(img)}${open(esc(p.title))}<br>`
        + (p.coming_soon ? '<span class="soon">Coming soon</span>' : `<span class="price">${shelfPrice(p, v)}</span>`) + '</td>';
    };
    let rows = '';
    for (let i = 0; i < products.length; i += 2) rows += `<tr>${cell(products[i])}${products[i + 1] ? cell(products[i + 1]) : '<td></td>'}</tr>`;
    return `<table class="shelf">${rows}</table>`;
  }

  catalog().then(data => {
    const store = data.store || {};
    const pg = store.page || {};
    const products = data.products || [];
    byId = Object.fromEntries(products.map(p => [p.id, p]));
    const words = (pg.words || []).filter(Boolean);

    $('intro').innerHTML = `<h1>${esc(pg.headline || store.name || 'LASTHUMAN')}</h1>`
      + (pg.notice ? `<p class="notice">${esc(pg.notice)}</p>` : '')
      + (pg.banner ? `<img class="banner" src="${esc(imgSrc(pg.banner))}" alt="">` : '');
    [words.slice(0, 1), words.slice(1, 2), words.slice(2)].forEach((ls, i) => {
      const el = $('line-' + (i + 1));
      el.innerHTML = ls.map(l => `<p>${esc(l)}</p>`).join('');
      el.hidden = !ls.length;
    });
    if (pg.news_title) $('news-title').textContent = pg.news_title;
    if (pg.footer) $('footer-line').textContent = pg.footer;

    // Each pick is { "id": product id, "image": optional photo to show instead of its first one }.
    const pick = list => (list || []).map(f => {
      const p = byId[f.id || f];
      return p && f.image ? { ...p, images: [f.image, ...p.images.filter(i => i !== f.image)] } : p;
    }).filter(p => p && !p.coming_soon);
    const put = (id, list) => { const ps = pick(list); $(id).innerHTML = ps.length ? gearTable(ps) : ''; };
    put('featured', pg.featured);
    (pg.between || []).slice(0, 2).forEach((list, i) => put('merch-' + (i + 1), list));

    const live = products.filter(p => !p.coming_soon);
    const shelves = SHELVES.map(name => ({ name, items: live.filter(p => p.category === name) }));
    const rest = live.filter(p => !SHELVES.includes(p.category));
    if (rest.length) shelves.push({ name: 'More gear', items: rest });
    $('shelves').innerHTML = shelves.filter(sh => sh.items.length)
      .map(sh => `<h3 class="center ransom">${esc(sh.name)}</h3>${gearTable(sh.items)}`).join('');
  }).catch(() => { $('featured').textContent = 'The gear did not load. Refresh the page to try again.'; });

  // News: the same headlines as lasthuman.shop, each linking to the publisher's own story.
  getJSON('/lh/api/news').then(d => {
    const stories = (d.stories || []).filter(s => safe(s.url)).slice(0, 8);
    if (!stories.length) { $('news').innerHTML = '<p class="byline">No headlines right now. Check back later.</p>'; return; }
    const link = (s, inner) => `<a href="${esc(safe(s.url))}" target="_blank" rel="noopener noreferrer nofollow">${inner}</a>`;
    const meta = s => `<span class="byline">${esc(s.source)}${s.date ? ', ' + esc(day(s.date)) : ''}</span>`;
    const pic = s => s.image && safe(s.image) ? link(s, `<img src="${esc(s.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="var t=this.closest('td.thumb');if(t)t.style.display='none';else this.remove()">`) : '';
    const [top, ...rest] = stories;
    $('news').innerHTML = `<div class="story-top">${pic(top)}<h3>${link(top, esc(top.title))}</h3>${meta(top)}</div>`
      + `<table class="stories">${rest.map(s => `<tr><td class="thumb">${pic(s)}</td><td><h3>${link(s, esc(s.title))}</h3>${meta(s)}</td></tr>`).join('')}</table>`
      + `<p class="more-news"><a href="${SITE}/news/">More news</a></p>`
      + '<p class="fine center">Headlines, photos and links come from the publishers named. We did not write them.</p>';
  }).catch(() => { $('news').innerHTML = '<p class="byline">The news did not load. Refresh to try again.</p>'; });

  // Tap a piece: its photos, sizes and prices, and a Buy button that goes to lasthuman.shop's checkout.
  const panel = $('lh-item');
  function openItem(p) {
    const vs = (p.variants || []).filter(v => v.available !== false);
    $('lh-item-title').textContent = p.title;
    $('lh-item-pics').innerHTML = (p.images || []).map(u => `<img src="${esc(imgSrc(u))}" alt="${esc(p.title)}" loading="lazy">`).join('');
    $('lh-item-desc').textContent = p.description || '';
    $('lh-item-page').href = `${SITE}/product/${encodeURIComponent(p.id)}`;
    const sel = $('lh-item-pick');
    sel.innerHTML = vs.map(v => `<option value="${esc(v.sku)}">${esc(v.title)} (${money(v.price_cents)})</option>`).join('');
    sel.hidden = $('lh-item-label').hidden = vs.length < 2;
    const buy = $('lh-item-buy');
    const sync = () => {
      const v = vs.find(x => x.sku === sel.value) || vs[0];
      $('lh-item-price').textContent = v ? money(v.price_cents) : '';
      buy.hidden = !v || p.coming_soon;
      if (v) buy.href = `${SITE}/buy/${encodeURIComponent(v.sku)}`;
    };
    sel.onchange = sync;
    sync();
    panel.hidden = false;
    $('lh-item-close').focus();
  }
  const close = () => { panel.hidden = true; };
  $('lh-item-close').addEventListener('click', close);
  panel.addEventListener('click', e => { if (e.target === panel) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.lh-open');
    if (!a || !byId[a.dataset.id]) return;
    e.preventDefault();
    e.stopPropagation();
    openItem(byId[a.dataset.id]);
  }, true);
})();

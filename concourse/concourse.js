// Fruity Puppy Outlet Mall: the walkable concourse and the "you are here" mall map.
// Reads data/concourse.json (the mall's shape) and data/stores.json (the doors).
// If either fails, the plain hallway list in index.html stays as it is.
import { buildLayout } from './layout.js';

const root = document.getElementById('concourse');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'mall:here';

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k === 'style') n.style.cssText = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach((c) => c != null && n.append(c));
  return n;
}
const svg = (tag, attrs = {}, ...kids) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, v);
  kids.flat().forEach((c) => c != null && n.append(c));
  return n;
};

// ---------- bays: one per stop along the walk ----------

function storeBay(it) {
  const soon = it.status === 'construction';
  const sign = el('span', { class: 'bay__sign', text: it.name });
  const fascia = el('span', { class: 'bay__fascia' }, sign);
  if (it.sign) {
    const img = el('img', { class: 'bay__signart', src: it.sign, alt: '' });
    img.onload = () => fascia.classList.add('has-art');
    img.onerror = () => img.remove();
    fascia.append(img);
  }
  const win = el('img', { class: 'bay__window', src: it.image, alt: '', loading: 'lazy', decoding: 'async' });
  win.onerror = () => win.remove();
  return el('a', { class: `bay bay--store${soon ? ' is-soon' : ''}${it.door ? ' is-door' : ''}`, href: it.path, 'data-id': it.id, style: `--c:${it.color}` },
    fascia,
    el('span', { class: 'bay__front' }, win, el('span', { class: 'bay__glass' }),
      el('span', { class: 'bay__open', text: soon ? 'Coming soon' : it.door ? 'Head out back' : 'Step inside' })),
    el('span', { class: 'bay__plaque' }, el('b', { text: String(it.n) }), el('span', { text: it.description || '' })));
}

function wingBay(it, count) {
  return el('div', { class: 'bay bay--wing', 'data-id': it.id, style: `--c:${it.color}` },
    el('span', { class: 'wingsign' }, el('b', { text: it.name }), el('small', { text: `${count} ${count === 1 ? 'door' : 'doors'} this way` })),
    el('span', { class: 'planter', 'aria-hidden': 'true' }));
}

function benchBay(it) {
  return el('div', { class: 'bay bay--bench', 'data-id': it.id, 'aria-hidden': 'true' },
    el('span', { class: 'planter' }), el('span', { class: 'bench' }));
}

function courtBay(it) {
  const bay = el('section', { class: `bay bay--court paint-${it.paint || 'plain'}`, 'data-id': it.id, style: `--c:${it.color || '#E8B04A'}`, 'aria-label': it.name },
    el('span', { class: 'court__sky', 'aria-hidden': 'true' }),
    el('span', { class: 'court__paint', 'aria-hidden': 'true' }),
    el('span', { class: 'wingsign wingsign--big' }, el('b', { text: it.name })));
  if (it.art) {
    const slot = el('details', { class: 'slot' }, el('summary', { text: 'Art goes here' }), el('code', { text: it.art }), el('span', { text: it.need || '' }));
    bay.append(slot);
    const img = new Image();
    img.onload = () => { bay.style.setProperty('--art', `url("${it.art}")`); bay.classList.add('has-art'); slot.remove(); };
    img.src = it.art;
  }
  return bay;
}

function entranceBay(plan) {
  const e = plan.entrance || {};
  const video = el('video', { class: 'entrance__video', src: e.video, poster: e.poster, muted: true, loop: true, playsinline: true, autoplay: !calm, preload: 'metadata', 'aria-hidden': 'true' });
  video.muted = true;
  return el('section', { class: 'bay bay--entrance', 'data-id': 'entrance', 'aria-label': 'Front entrance' },
    video,
    el('div', { class: 'entrance__text' },
      el('p', { text: 'Welcome to the' }),
      el('h1', { text: plan.world?.name || 'Fruity Puppy Outlet Mall' }),
      el('p', { class: 'entrance__hint', text: 'Swipe to walk in. Tap any storefront to step inside.' }),
      el('div', { class: 'entrance__btns' },
        el('button', { type: 'button', class: 'btn btn--go', 'data-go': '1', text: 'Walk in' }),
        el('button', { type: 'button', class: 'btn', 'data-map': '1', text: 'Mall map' }))));
}

function exitsList(exits) {
  return el('ul', { class: 'exits2' }, exits.map((x) => el('li', {}, el('a', { href: x.href, text: x.name }))));
}

function endBay(plan) {
  return el('section', { class: 'bay bay--end', 'data-id': 'end', 'aria-label': 'End of the mall' },
    el('div', { class: 'end__card' },
      el('b', { text: "That's the whole mall." }),
      el('div', { class: 'entrance__btns' },
        el('button', { type: 'button', class: 'btn btn--go', 'data-jump': 'entrance', text: 'Back to the entrance' }),
        el('button', { type: 'button', class: 'btn', 'data-map': '1', text: 'Mall map' })),
      el('p', { class: 'end__label', text: 'Exits' }),
      exitsList(plan.exits || [])));
}

// ---------- the map ----------

function buildMap(layout, onPick) {
  const { shapes, items, world } = layout;
  const pts = [];
  shapes.forEach((s) => {
    if (s.center) { pts.push({ x: s.center.x - s.size / 2, z: s.center.z - s.size / 2 }, { x: s.center.x + s.size / 2, z: s.center.z + s.size / 2 }); }
    else pts.push(s.from, s.to);
  });
  items.forEach((i) => pts.push(i.pos));
  const m = 14;
  const minX = Math.min(...pts.map((p) => p.x)) - m, maxX = Math.max(...pts.map((p) => p.x)) + m;
  const minZ = Math.min(...pts.map((p) => p.z)) - m, maxZ = Math.max(...pts.map((p) => p.z)) + m;
  const full = [minX, -maxZ, maxX - minX, maxZ - minZ];

  const floor = svg('g', { class: 'map__floor' });
  const labels = svg('g', { class: 'map__labels' });
  shapes.forEach((s) => {
    if (s.kind === 'court') {
      floor.append(svg('rect', { x: s.center.x - s.size / 2, y: -s.center.z - s.size / 2, width: s.size, height: s.size, rx: 6 }));
      labels.append(svg('text', { x: s.center.x, y: -s.center.z + 2, class: 'map__wing' }, s.name));
    } else {
      const w = s.width;
      const x0 = Math.min(s.from.x, s.to.x), x1 = Math.max(s.from.x, s.to.x);
      const z0 = Math.min(s.from.z, s.to.z), z1 = Math.max(s.from.z, s.to.z);
      const vertical = x0 === x1;
      const r = vertical ? { x: x0 - w / 2, y: -z1, width: w, height: z1 - z0 } : { x: x0, y: -z0 - w / 2, width: x1 - x0, height: w };
      floor.append(svg('rect', { ...r, rx: 3 }));
      if (s.kind === 'corridor') {
        const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        labels.append(svg('text', { x: cx, y: -cz, class: 'map__wing', transform: vertical ? `rotate(-90 ${cx} ${-cz})` : null, fill: s.color }, s.name));
      }
    }
  });

  const boxes = svg('g', { class: 'map__stores' });
  const deep = 9, wide = world.bay - 2;
  items.filter((i) => i.type === 'store').forEach((it) => {
    const back = { x: it.pos.x - Math.sin((it.facing * Math.PI) / 180) * deep / 2, z: it.pos.z - Math.cos((it.facing * Math.PI) / 180) * deep / 2 };
    const side = it.facing % 180 === 0;
    const bw = side ? wide : deep, bh = side ? deep : wide;
    const a = svg('a', { href: it.path, class: 'map__store', 'data-id': it.id, 'aria-label': `${it.n}. ${it.name}` },
      svg('rect', { x: back.x - bw / 2, y: -back.z - bh / 2, width: bw, height: bh, rx: 1.5, fill: it.color }),
      svg('text', { x: back.x, y: -back.z + 1.8 }, String(it.n)));
    a.addEventListener('click', (e) => { e.preventDefault(); onPick(it); });
    boxes.append(a);
  });

  const ent = items.find((i) => i.type === 'entrance');
  labels.append(svg('text', { x: ent.pos.x, y: -ent.pos.z + 8, class: 'map__door' }, 'Entrance'));

  const here = svg('g', { class: 'map__here' },
    svg('circle', { r: 6, class: 'map__ring' }), svg('circle', { r: 2.6 }),
    svg('text', { y: -5 }, 'You are here'));

  const map = svg('svg', { viewBox: full.join(' '), class: 'map__svg', role: 'img', 'aria-label': 'Floor plan of the mall' }, floor, labels, boxes, here);

  const list = el('div', { class: 'map__list' });
  let current = null, ol = null;
  items.filter((i) => i.type === 'store').forEach((it) => {
    if (it.wing !== current) {
      current = it.wing;
      const shape = shapes.find((s) => s.id === it.wing);
      ol = el('ol');
      list.append(el('section', {}, el('h3', { style: `--c:${shape?.color || it.color}` }, el('i'), shape?.name || ''), ol));
    }
    const a = el('a', { href: it.path, style: `--c:${it.color}` }, el('b', { text: String(it.n) }), el('span', {}, el('strong', { text: it.name }), el('small', { text: it.description || '' })));
    a.addEventListener('click', (e) => { e.preventDefault(); onPick(it); });
    ol.append(el('li', {}, a));
  });

  return { map, list, full, here };
}

// ---------- start ----------

async function start() {
  const [plan, stores] = await Promise.all([
    fetch('/data/concourse.json', { cache: 'no-cache' }).then((r) => r.json()),
    (window.mallNav && window.mallNav.ready) || fetch('/data/stores.json', { cache: 'no-cache' }).then((r) => r.json()),
  ]);
  if (!stores || !stores.length) return;
  const layout = buildLayout(plan, stores);
  window.mallLayout = layout;

  // Bays in walking order.
  const stops = [];
  const track = el('div', { class: 'track' });
  const count = (wing) => layout.items.filter((i) => i.type === 'store' && i.wing === wing).length;
  const put = (node, it) => { node.dataset.i = String(stops.length); stops.push({ node, it }); track.append(node); };
  put(entranceBay(plan), layout.items[0]);
  layout.items.slice(1).forEach((it) => {
    if (it.type === 'store') put(storeBay(it), it);
    else if (it.type === 'wing') put(wingBay(it, count(it.wing)), it);
    else if (it.type === 'bench') put(benchBay(it), it);
    else if (it.type === 'court') put(courtBay(it), it);
  });
  put(endBay(plan), { type: 'end', id: 'end', name: 'End of the mall', pos: layout.items[layout.items.length - 1].pos });

  const walk = el('div', { class: 'walk', tabindex: '0', 'aria-label': 'Mall concourse. Swipe sideways to walk.' }, track);
  const whereWing = el('small');
  const whereName = el('b');
  const hud = el('nav', { class: 'hud', 'aria-label': 'Walk' },
    el('button', { type: 'button', class: 'hud__step', 'data-step': '-1', 'aria-label': 'Walk back' }, '\u2039'),
    el('button', { type: 'button', class: 'hud__where', 'data-map': '1', 'aria-label': 'Open the mall map' }, whereWing, whereName),
    el('button', { type: 'button', class: 'hud__map', 'data-map': '1', text: 'Map' }),
    el('button', { type: 'button', class: 'hud__step', 'data-step': '1', 'aria-label': 'Walk on' }, '\u203A'));

  const sheet = el('div', { class: 'mallmap', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Mall map', hidden: true });
  const mapParts = buildMap(layout, (it) => pickFromMap(it));
  sheet.append(
    el('header', { class: 'mallmap__head' }, el('b', { text: 'Mall directory' }), el('button', { type: 'button', class: 'btn', 'data-close': '1', text: 'Close' })),
    el('div', { class: 'mallmap__plan' }, mapParts.map),
    el('p', { class: 'mallmap__tip', text: 'Tap a store to walk straight to it.' }),
    mapParts.list,
    el('div', { class: 'mallmap__exits' }, el('p', { class: 'end__label', text: 'Exits' }), exitsList(plan.exits || [])));

  root.replaceChildren(walk, hud, sheet);
  root.hidden = false;
  document.documentElement.classList.add('concourse-on');

  // ----- where am I -----
  let here = -1;
  const centerOf = (i) => { const n = stops[i].node; return n.offsetLeft + n.offsetWidth / 2 - walk.clientWidth / 2; };
  const nearest = () => {
    const mid = walk.scrollLeft + walk.clientWidth / 2;
    let best = 0, d = Infinity;
    stops.forEach((s, i) => { const c = s.node.offsetLeft + s.node.offsetWidth / 2; const dd = Math.abs(c - mid); if (dd < d) { d = dd; best = i; } });
    return best;
  };
  const wingName = (id) => layout.shapes.find((s) => s.id === id)?.name || '';
  function setHere(i) {
    if (i === here) return;
    if (here >= 0) stops[here].node.classList.remove('is-here');
    here = i;
    const { node, it } = stops[i];
    node.classList.add('is-here');
    root.classList.toggle('at-entrance', it.type === 'entrance');
    whereWing.textContent = it.type === 'store' || it.type === 'bench' ? wingName(it.wing) : it.type === 'entrance' ? 'Front entrance' : 'You are in';
    whereName.textContent = it.type === 'bench' ? 'A bench and a planter' : it.name || '';
    try { sessionStorage.setItem(KEY, it.id); } catch (_) {}
    const v = root.querySelector('.entrance__video');
    if (v) { if (i <= 1 && !calm) v.play().catch(() => {}); else v.pause(); }
  }
  let ticking = false;
  walk.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; setHere(nearest()); });
  }, { passive: true });

  function go(i, how = 'smooth') {
    i = Math.max(0, Math.min(stops.length - 1, i));
    walk.scrollTo({ left: centerOf(i), behavior: calm ? 'auto' : how });
  }
  function jumpTo(id, arrive) {
    const i = stops.findIndex((s) => s.it.id === id);
    if (i < 0) return false;
    walk.scrollTo({ left: centerOf(i), behavior: 'auto' });
    setHere(i);
    if (arrive && !calm) {
      const n = stops[i].node;
      n.classList.remove('arrive'); void n.offsetWidth; n.classList.add('arrive');
      setTimeout(() => n.classList.remove('arrive'), 1100);
    }
    return true;
  }
  const step = (k) => go((here < 0 ? 0 : here) + k);

  // Desktop: a mouse wheel walks one stop per notch.
  let wheelLock = 0;
  walk.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = Date.now();
    if (now < wheelLock || Math.abs(e.deltaY) < 4) return;
    wheelLock = now + 380;
    step(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if (!sheet.hidden) { if (e.key === 'Escape') closeMap(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'm' || e.key === 'M') openMap();
  });

  // Stepping into a store: the front leans in before the page changes.
  track.addEventListener('click', (e) => {
    const a = e.target.closest('a.bay--store');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const i = Number(a.dataset.i);
    if (i !== here) { e.preventDefault(); go(i); return; }
    if (calm) return;
    e.preventDefault();
    a.classList.add('entering');
    setTimeout(() => { location.href = a.href; }, 320);
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) track.querySelectorAll('.entering').forEach((n) => n.classList.remove('entering')); });

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.step) step(Number(b.dataset.step));
    else if (b.dataset.map) openMap();
    else if (b.dataset.close) closeMap();
    else if (b.dataset.go) go(1);
    else if (b.dataset.jump) go(0);
  });

  // ----- the map -----
  function placeHere() {
    const it = here >= 0 ? stops[here].it : layout.items[0];
    let p = it.pos;
    if (it.type === 'store') p = { x: p.x + Math.sin((it.facing * Math.PI) / 180) * 3, z: p.z + Math.cos((it.facing * Math.PI) / 180) * 3 };
    mapParts.here.setAttribute('transform', `translate(${p.x} ${-p.z})`);
    sheet.querySelectorAll('.is-current').forEach((n) => n.classList.remove('is-current'));
    if (it.type === 'store') sheet.querySelectorAll(`[data-id="${CSS.escape(it.id)}"]`).forEach((n) => n.classList.add('is-current'));
  }
  function showMap() {
    mapParts.map.setAttribute('viewBox', mapParts.full.join(' '));
    mapParts.map.style.height = '';
    placeHere();
    sheet.hidden = false;
    sheet.scrollTop = 0;
    sheet.querySelector('[data-close]').focus({ preventScroll: true });
  }
  function hideMap() { sheet.hidden = true; walk.focus({ preventScroll: true }); }
  function openMap() {
    if (!sheet.hidden) return;
    history.pushState({ mallmap: 1 }, '', '#map');
    showMap();
  }
  function closeMap() {
    if (sheet.hidden) return;
    if (history.state && history.state.mallmap) history.back(); else { hideMap(); history.replaceState(null, '', location.pathname + location.search); }
  }
  window.addEventListener('popstate', () => { if (!sheet.hidden && !(history.state && history.state.mallmap)) hideMap(); });

  function pickFromMap(it) {
    const done = () => {
      sheet.classList.remove('zooming');
      closeMap();
      setTimeout(() => jumpTo(it.id, true), 60);
    };
    if (calm) return done();
    // Zoom the plan in on the store, then step out onto its storefront.
    const from = mapParts.full;
    const size = 34;
    const to = [it.pos.x - size / 2, -it.pos.z - size / 2, size, size];
    const t0 = performance.now(), dur = 420;
    sheet.classList.add('zooming');
    mapParts.map.closest('.mallmap__plan').scrollIntoView({ block: 'start', behavior: 'auto' });
    // Hold the plan's size so only the view moves, not the box.
    mapParts.map.style.height = mapParts.map.getBoundingClientRect().height + 'px';
    const tick = (t) => {
      const k = Math.max(0, Math.min(1, (t - t0) / dur));
      const e = 1 - Math.pow(1 - k, 3);
      mapParts.map.setAttribute('viewBox', from.map((v, j) => v + (to[j] - v) * e).join(' '));
      if (k < 1) requestAnimationFrame(tick); else setTimeout(done, 90);
    };
    requestAnimationFrame(tick);
  }

  // ----- where to start -----
  const hash = decodeURIComponent(location.hash.slice(1));
  let startId = null;
  try { startId = sessionStorage.getItem(KEY); } catch (_) {}
  requestAnimationFrame(() => {
    if (hash === 'map') { history.replaceState(null, '', location.pathname + location.search); jumpTo(startId || 'entrance'); openMap(); }
    else if (hash && jumpTo(hash, true)) { /* deep link to a store */ }
    else if (!startId || !jumpTo(startId)) setHere(0);
  });
  window.addEventListener('hashchange', () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === 'map') { history.replaceState(null, '', location.pathname + location.search); openMap(); }
    else if (h) jumpTo(h, true);
  });
  window.addEventListener('resize', () => { if (here >= 0) walk.scrollTo({ left: centerOf(here), behavior: 'auto' }); });
}

start().catch((err) => console.error('[OutletMall] Concourse could not start, keeping the hallway list.', err));

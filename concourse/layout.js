// Fruity Puppy Outlet Mall: turn data/concourse.json + data/stores.json into a place.
// Pure function, no DOM. The web walk, the mall map and a later 3D/VR build all use it.
// Units are metres: x east, z north, entrance at 0,0. facing = degrees from north
// that a storefront looks out toward (into the corridor).

const rad = (deg) => (deg * Math.PI) / 180;
const dir = (deg) => ({ x: Math.round(Math.sin(rad(deg)) * 1e6) / 1e6, z: Math.round(Math.cos(rad(deg)) * 1e6) / 1e6 });
const add = (p, v, k = 1) => ({ x: p.x + v.x * k, z: p.z + v.z * k });
const norm = (deg) => ((deg % 360) + 360) % 360;
const r1 = (p) => ({ x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10 });

export function buildLayout(plan, stores) {
  const world = plan.world || {};
  const bay = world.bay || 12;
  const cw = world.corridor_width || 16;
  const court = world.court_size || 30;
  const pad = 4;
  const wings = plan.wings || [];
  const overrides = plan.stores || {};

  // Who goes where.
  const claimed = new Map();
  const wingFor = (district) =>
    wings.find((w) => (w.districts || []).includes(district)) ||
    wings.find((w) => (w.districts || []).includes('*')) ||
    [...wings].reverse().find((w) => w.kind === 'corridor');
  stores.forEach((s, i) => {
    const w = wingFor(s.district);
    if (!w) return;
    if (!claimed.has(w.id)) claimed.set(w.id, []);
    claimed.get(w.id).push({ ...s, ...(overrides[s.id] || {}), order: i });
  });
  const listFor = (w) => {
    const list = claimed.get(w.id) || [];
    const last = w.last || [];
    return [...list.filter((s) => !last.includes(s.id)), ...last.map((id) => list.find((s) => s.id === id)).filter(Boolean)];
  };

  const items = [];
  const shapes = [];
  let cursor = { x: 0, z: 0 };
  let num = 0;
  const entrance = plan.entrance || {};
  items.push({ type: 'entrance', id: 'entrance', name: entrance.name || 'Front entrance', pos: { ...cursor }, facing: norm((wings[0]?.heading || 0) + 180), wing: null });

  wings.forEach((w, wi) => {
    const h = norm(w.heading || 0);
    const d = dir(h);
    const right = dir(h + 90);
    const list = listFor(w);
    const color = w.color || '#cccccc';

    if (w.kind === 'court') {
      const center = add(cursor, d, court / 2);
      const next = norm(wings[wi + 1] ? wings[wi + 1].heading : h);
      const free = [h, norm(h - 90), norm(h + 90)].filter((a) => a !== next && a !== norm(h + 180));
      shapes.push({ kind: 'court', id: w.id, name: w.name, center: r1(center), size: court, color });
      items.push({ type: 'court', id: w.id, name: w.name, wing: w.id, pos: r1(center), facing: h, art: w.art, need: w.need, paint: w.paint, color });
      const perWall = Math.ceil(list.length / Math.max(1, free.length));
      list.forEach((s, i) => {
        const a = free[Math.floor(i / perWall)];
        const onWall = list.slice(Math.floor(i / perWall) * perWall, Math.floor(i / perWall) * perWall + perWall).length;
        const k = i % perWall;
        const along = (k - (onWall - 1) / 2) * Math.min(bay, court / onWall);
        const pos = add(add(center, dir(a), court / 2), dir(a + 90), along);
        items.push({ type: 'store', ...s, n: ++num, wing: w.id, pos: r1(pos), facing: norm(a + 180), color: s.color || color });
      });
      cursor = add(center, dir(next), court / 2);
      return;
    }

    if (w.kind === 'door') {
      const len = 6;
      shapes.push({ kind: 'door', id: w.id, name: w.name, from: r1(cursor), to: r1(add(cursor, d, len)), width: cw * 0.6, color });
      list.forEach((s, i) => {
        const pos = add(add(cursor, d, len), right, (i - (list.length - 1) / 2) * bay);
        items.push({ type: 'store', ...s, n: ++num, wing: w.id, pos: r1(pos), facing: norm(h + 180), color: s.color || color, door: true });
      });
      cursor = add(cursor, d, len);
      return;
    }

    // corridor: stores alternate left, right, walking forward
    const rows = Math.max(1, Math.ceil(list.length / 2));
    const len = rows * bay + pad * 2;
    shapes.push({ kind: 'corridor', id: w.id, name: w.name, from: r1(cursor), to: r1(add(cursor, d, len)), width: cw, heading: h, color });
    items.push({ type: 'wing', id: w.id, name: w.name, wing: w.id, pos: r1(add(cursor, d, pad / 2)), facing: h, color });
    list.forEach((s, i) => {
      const along = pad + Math.floor(i / 2) * bay + bay / 2;
      const side = i % 2 ? 1 : -1;
      const pos = add(add(cursor, d, along), right, (side * cw) / 2);
      items.push({ type: 'store', ...s, n: ++num, wing: w.id, side: side < 0 ? 'left' : 'right', pos: r1(pos), facing: norm(h - side * 90), color: s.color || color });
      if (w.bench_every && (i + 1) % w.bench_every === 0 && i < list.length - 1) {
        items.push({ type: 'bench', id: `${w.id}-bench-${i}`, wing: w.id, pos: r1(add(cursor, d, along + bay / 2)), facing: h });
      }
    });
    cursor = add(cursor, d, len);
  });

  return { world: { ...world, bay, corridor_width: cw, court_size: court }, shapes, items, exits: plan.exits || [] };
}

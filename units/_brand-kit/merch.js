/* Outlet Mall brand wings: merch store racks.
   Reads products.json from the store's own folder and hangs every product
   on its rack. Each rack shows open hangers for the slots that are still
   empty, so the store looks stocked-in-progress, never broken.
   Merch Bot only ever edits products.json and drops images in assets/.
   See /docs/MERCH-BOT.md. */
(function () {
  "use strict";

  var root = document.querySelector("[data-merch]");
  if (!root) return;
  var base = root.getAttribute("data-merch"); // e.g. /units/moon-tea-merch/

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function src(path) {
    if (!path) return "";
    path = path.replace(/^https:\/\/www\.fruitypuppy\.com\//, "/fp/");
    if (/^https?:\/\//.test(path) || path.charAt(0) === "/") return path;
    return base + path.replace(/^\.?\//, "");
  }

  function pic(path, alt, label) {
    var box = el("div", "pic");
    if (path) {
      var img = new Image();
      img.src = src(path);
      img.alt = alt || "";
      img.loading = "lazy";
      img.decoding = "async";
      img.setAttribute("data-fallback", "");
      if (label) img.dataset.label = label;
      box.append(img);
    }
    return box;
  }

  var HANGER = '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M32 6a5 5 0 1 1 5 5c-3 0-5 2-5 5v2L4 34h56L32 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function emptySlot(rack, n) {
    var li = el("li", "slot slot--open");
    var hang = el("div", "slot__hanger");
    hang.innerHTML = HANGER;
    li.append(hang, el("b", null, "Open hanger"), el("span", null, rack.name + " slot " + n + ". More on the way."));
    return li;
  }

  function hostOf(url) {
    try { return new URL(url, location.href).hostname; } catch (e) { return ""; }
  }

  function shopName(url) {
    var host = "";
    try { host = new URL(url, location.href).hostname.replace(/^www\./, ""); } catch (e) { return "its shop"; }
    return host === "fruitypuppy.com" ? "Fruity Puppy" : host;
  }

  function productCard(p) {
    var li = el("li", "slot");
    var inner = p.buy_url ? el("a", "slot__link") : el("div", "slot__link");
    if (p.buy_url) { inner.href = p.buy_url; inner.rel = "noopener"; inner.target = "_blank"; }
    inner.append(pic(p.image, p.name, p.name));
    var body = el("div", "slot__body");
    body.append(el("b", null, p.name || "Untitled"));
    if (p.blurb) body.append(el("span", null, p.blurb));
    var meta = el("div", "slot__meta");
    if (p.price) meta.append(el("em", "price", p.price));
    if (p.status === "coming-soon") meta.append(el("em", "soon", "Coming soon"));
    if (meta.childNodes.length) body.append(meta);
    if (p.colors && p.colors.length) body.append(el("small", null, p.colors.join(" · ")));
    if (p.sizes && p.sizes.length) body.append(el("small", null, p.sizes.join(" · ")));
    body.append(el("i", "slot__go", !p.buy_url ? "Not on sale yet" : /(^|\.)stripe\.com$/.test(hostOf(p.buy_url)) ? "Buy it \u2197" : "See it on " + shopName(p.buy_url) + " \u2197"));
    inner.append(body);
    li.append(inner);
    return li;
  }

  function renderRacks(data) {
    var host = root.querySelector(".bk-racks");
    if (!host) return;
    host.replaceChildren();
    var racks = (data.racks || []).slice();
    var known = {};
    racks.forEach(function (r) { known[r.id] = true; });
    var products = (data.products || []).filter(function (p) { return p && !p._example; });
    var strays = products.filter(function (p) { return !known[p.rack]; });
    if (strays.length) racks.push({ id: "_more", name: "Everything else", slots: 0 });

    var total = 0;
    racks.forEach(function (rack) {
      var items = rack.id === "_more" ? strays : products.filter(function (p) { return p.rack === rack.id; });
      total += items.length;
      var sec = el("section", "bk-rack");
      sec.id = "rack-" + rack.id;
      var h = el("div", "bk-h");
      h.append(el("h3", null, rack.name));
      var open = Math.max(0, (rack.slots || 0) - items.length);
      h.append(el("span", null, items.length ? items.length + " on the rack" + (open ? ", " + open + " open" : "") : open + " open hangers"));
      var ul = el("ul", "bk-rail");
      items.forEach(function (p) { ul.append(productCard(p)); });
      for (var i = 1; i <= open; i++) ul.append(emptySlot(rack, items.length + i));
      sec.append(h, ul);
      host.append(sec);
    });

    var count = root.querySelector("[data-count]") || document.querySelector("[data-count]");
    if (count) count.textContent = total ? total + (total === 1 ? " piece" : " pieces") + " on the racks" : "Racks are up, stock is on the way";
  }

  function renderWall(data) {
    var wall = data.wall || [];
    var sec = root.querySelector(".bk-wall");
    if (!sec) return;
    if (!wall.length) { sec.hidden = true; return; }
    var grid = sec.querySelector(".bk-gallery");
    grid.replaceChildren();
    wall.forEach(function (w) {
      var fig = el("figure");
      var box = pic(w.image, w.name, w.name);
      fig.append(box);
      var cap = el("figcaption");
      var b = el("b", null, w.name || "");
      cap.append(b);
      if (w.caption) cap.append(document.createTextNode(" " + w.caption));
      fig.append(cap);
      grid.append(fig);
    });
    sec.hidden = false;
  }

  fetch(base + "products.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      renderRacks(data);
      renderWall(data);
      if (window.bkWatchImages) window.bkWatchImages(root);
    })
    .catch(function (err) {
      console.error("[merch] products.json didn't load", err);
      var host = root.querySelector(".bk-racks");
      if (host) host.innerHTML = '<p class="bk-note">The racks didn\u2019t load. Refresh and they\u2019ll be back.</p>';
    });
})();

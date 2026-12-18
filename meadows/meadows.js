/* Kudoken Meadows, the walk behind the mall.

   The place itself is data: /meadows/data/walk.json lists every stop with
   where it sits on the ground (pos, metres), which way you face, and the art
   layers you see from there, each at a depth. This script turns that into a
   walk you scroll or step through:

     1. builds a stop for each entry: a painted scene that reads as a place
        even before any art exists, his art layered on top by depth, and the
        game's own video loops where a stop names one (mall video pattern:
        poster and video both positioned layers, play() from loadeddata /
        canplay / canplaythrough / playing plus a 350ms fallback)
     2. gives each stop its fixture by kind: the gate arch, the old signs,
        the paddock stalls, the track board, the starting gate
     3. draws a little map from the same positions, with you on it
     4. steps you stop to stop with the arrow keys or the round buttons

   A VR build reads the same walk.json: pos and facing put the camera on
   the ground, depth tells it how far away to hang each layer.

   Adding a stop: add it to walk.json. Adding a dog: add it to dogs.json
   (PADDOCK below is only used while dogs.json is empty). Adding a lot: LOTS. */
(function () {
  "use strict";

  var ART = "/meadows/assets/";
  var GAME = "https://monkeyjockey.space/";
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Launch roster, names only. Photos load from /meadows/assets/dogs/<id>.jpg */
  var PADDOCK = [
    { id: "meatball", name: "Meatball" }, { id: "beaux", name: "Beaux" },
    { id: "kira", name: "Kira" },         { id: "penny", name: "Penny" },
    { id: "mike", name: "Mike" },         { id: "diva", name: "Diva" },
    { id: "noodle", name: "Noodle" },     { id: "ghostbuster", name: "Ghostbuster" }
  ];

  var LOTS = [
    { name: "Kudoken Gift Shop", state: "open", href: "/meadows/gift-shop/",
      desc: "Spend arcade tickets. Shelves are still being stocked." },
    { name: "Results Board", state: "soon", href: "",
      desc: "Race results and standings." }
  ];

  var PAW = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5" ry="4.2"/>' +
    '<circle cx="5.5" cy="10" r="2.2"/><circle cx="9.5" cy="6.2" r="2.2"/>' +
    '<circle cx="14.5" cy="6.2" r="2.2"/><circle cx="18.5" cy="10" r="2.2"/></svg>';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- art, or a small friendly note saying what goes here ---------- */
  function artSlot(box, file, need) {
    if (box.querySelector(".slot")) return;
    box.classList.add("is-slot");
    var s = el("details", "slot");
    s.appendChild(el("summary", null, "Art goes here"));
    s.appendChild(el("code", null, ART + file));
    if (need) s.appendChild(el("span", null, need));
    box.appendChild(s);
  }

  function loadArt(box, file, need, onFail) {
    if (!file) { if (onFail) onFail(); return; }
    var i = new Image();
    i.alt = "";
    i.decoding = "async";
    i.className = "art";
    i.onload = function () { box.classList.add("has-art"); box.insertBefore(i, box.firstChild); };
    i.onerror = function () { if (onFail) onFail(); else artSlot(box, file, need); };
    i.src = ART + file;
  }

  /* ---------- video, mall pattern ---------- */
  var players = [];

  function loadVideo(box, src, poster, onFail) {
    var v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.loop = true;
    v.autoplay = true; v.playsInline = true; v.controls = false;
    ["muted", "autoplay", "loop", "playsinline", "webkit-playsinline"]
      .forEach(function (a) { v.setAttribute(a, ""); });
    v.preload = "auto";
    var p = null;
    if (poster) {
      p = new Image();
      p.className = "poster"; p.alt = ""; p.src = poster;
      p.onerror = function () { p.remove(); };
      box.appendChild(p);
      v.poster = poster;
    }
    v.src = src;
    box.appendChild(v);
    box.classList.add("has-video");

    function go() {
      if (!v.isConnected) return;
      var pr = v.play();
      if (pr && pr.then) pr.then(function () { v.classList.add("on"); }).catch(function () {});
      else v.classList.add("on");
    }
    ["loadeddata", "canplay", "canplaythrough", "playing"].forEach(function (ev) {
      v.addEventListener(ev, function () { v.classList.add("on"); go(); });
    });
    /* if the game's file can't be reached, fall back to still art */
    v.addEventListener("error", function () {
      v.remove();
      box.classList.remove("has-video");
      if (!p || !p.isConnected) onFail();
    });
    v.load();
    setTimeout(go, 350);

    if (window.IntersectionObserver) {
      var seen = false;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { seen = true; go(); }
          else if (seen) v.pause();
        });
      }, { threshold: 0.1 }).observe(box);
    }
    players.push(go);
  }

  /* some phones only allow playback after the first touch */
  function kick() {
    players.forEach(function (go) { go(); });
    ["touchstart", "click"].forEach(function (ev) { window.removeEventListener(ev, kick); });
  }
  ["touchstart", "click"].forEach(function (ev) {
    window.addEventListener(ev, kick, { passive: true });
  });

  /* ---------- the painted place under every scene ----------
     Three bands at three depths (far, mid, near) so a stop reads as
     somewhere to stand even with no art at all. Art layers go on top. */
  function paint(sky) {
    var p = el("div", "paint paint--" + (sky || "afternoon"));
    [["far", 400], ["mid", 40], ["near", 6]].forEach(function (b) {
      var d = el("div", "paint__" + b[0]);
      d.dataset.depth = b[1];
      p.appendChild(d);
    });
    return p;
  }

  /* ---------- fixtures, one per kind of stop ---------- */
  function stalls(wrap, dogs) {
    wrap.replaceChildren();
    dogs.forEach(function (d) {
      if (d.available === false) return;
      var s = el("div", "stall");
      var pic = el("div", "stall__pic");
      var file = d.photo ? d.photo.replace(/^\/?meadows\/assets\//, "") : "dogs/" + d.id + ".jpg";
      loadArt(pic, file, null, function () {
        pic.classList.add("is-empty");
        pic.innerHTML = PAW;
        pic.appendChild(el("small", null, "Photo coming"));
      });
      s.appendChild(pic);
      s.appendChild(el("span", "stall__plate", d.name));
      wrap.appendChild(s);
    });
  }

  function trackBoard(tracks) {
    var board = el("div", "board");
    var now = Date.now();
    (tracks || []).forEach(function (t) {
      var opens = t.opens ? Date.parse(t.opens) : 0;
      var open = !opens || now >= opens;
      var row = el(open ? "a" : "div", "tracktile " + (open ? "is-open" : "is-locked"));
      if (open) row.href = GAME;
      row.appendChild(el("b", null, t.name));
      row.appendChild(el("span", null, t.length));
      row.appendChild(el("small", null, open ? "Racing now" : "Opens " + (t.opens_label || "soon")));
      board.appendChild(row);
    });
    return board;
  }

  function signs(list) {
    var wrap = el("div", "signs");
    (list || []).forEach(function (s, k) {
      var box = el("div", "sign sign--" + (k % 3));
      loadArt(box, s.art, s.need, function () {
        box.classList.add("is-empty");
        box.appendChild(el("b", null, "Kudoken"));
        box.appendChild(el("span", null, "2021"));
        artSlot(box, s.art, s.need);
      });
      wrap.appendChild(box);
    });
    return wrap;
  }

  /* ---------- one stop ---------- */
  function buildStop(s, k, all) {
    var sec = el("section", "stop stop--" + s.kind);
    sec.id = s.id;
    sec.dataset.stop = s.name;
    sec.dataset.index = k;
    sec.setAttribute("aria-label", s.name);

    var scene = el("div", "scene");
    scene.appendChild(paint(s.sky));
    var layers = s.layers || [];
    var still = layers[0] || {};

    var holder = el("div", "layer");
    holder.dataset.depth = still.depth || 10;
    scene.appendChild(holder);
    var stillArt = function () { loadArt(holder, still.art, still.need); };
    if (s.video) loadVideo(holder, s.video, s.poster, stillArt);
    else stillArt();
    /* any further layers sit on top, nearest last */
    layers.slice(1).forEach(function (l) {
      var extra = el("div", "layer layer--over");
      extra.dataset.depth = l.depth || 5;
      loadArt(extra, l.art, l.need, function () {});
      scene.appendChild(extra);
    });
    sec.appendChild(scene);

    var card = el("div", "card card--" + s.kind);
    if (s.eyebrow) card.appendChild(el("p", "eyebrow", s.eyebrow));
    card.appendChild(el(k === 0 ? "h1" : "h2", s.kind === "start" ? "title mj" : "title", s.title));
    if (s.presented) card.appendChild(el("p", "by", s.presented));
    if (s.line) card.appendChild(el("p", "line", s.line));

    if (s.kind === "signage") card.appendChild(signs(s.signs));
    if (s.kind === "paddock") {
      var wrap = el("div", "stalls");
      card.appendChild(wrap);
      stalls(wrap, PADDOCK);
      fetch("/meadows/data/dogs.json", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && j.dogs && j.dogs.length) stalls(wrap, j.dogs); })
        .catch(function () {});
    }
    if (s.kind === "track") card.appendChild(trackBoard(s.tracks));
    if (s.kind === "start") {
      var door = el("a", "door", s.button || "Go to the race");
      door.href = GAME;
      card.appendChild(door);
      card.appendChild(el("p", "fine", "Opens monkeyjockey.space in a new tab. The Meadows stay right here."));
    }

    var walkOn = el("div", "walkon");
    if (k > 0) {
      var back = el("a", "walkon__back", "Back");
      back.href = "#" + all[k - 1].id;
      walkOn.appendChild(back);
    }
    var next = all[k + 1];
    var on = el("a", "walkon__next", next ? "Keep walking" : "Look around the grounds");
    on.href = "#" + (next ? next.id : "grounds");
    walkOn.appendChild(on);
    card.appendChild(walkOn);

    sec.appendChild(card);
    return sec;
  }

  /* ---------- the map: same positions a VR build would use ---------- */
  var mapDots = [], youAre = null, mapPts = [];
  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs) {
    var e = document.createElementNS(SVGNS, tag);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    return e;
  }

  function drawMap(stops) {
    var m = document.getElementById("map-svg");
    if (!m) return;
    var xs = stops.map(function (s) { return s.pos.x; });
    var zs = stops.map(function (s) { return s.pos.z; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minZ = Math.min.apply(null, zs), maxZ = Math.max.apply(null, zs);
    var pad = 16, W = 120, H = 180;
    var sc = Math.min((W - pad * 2) / Math.max(1, maxX - minX),
                      (H - pad * 2 - 8) / Math.max(1, maxZ - minZ));
    var offX = (W - (maxX - minX) * sc) / 2;
    m.setAttribute("viewBox", "0 0 " + W + " " + H);
    /* north is up: the walk starts at the bottom, at the mall's back door */
    mapPts = stops.map(function (s) {
      return [offX + (s.pos.x - minX) * sc, H - pad - 8 - (s.pos.z - minZ) * sc];
    });
    var d = mapPts.map(function (p, i) {
      return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1);
    }).join(" ");
    m.appendChild(svg("rect", { x: 10, y: H - 14, width: W - 20, height: 10, rx: 3, "class": "map__mall" }));
    var lbl = svg("text", { x: W / 2, y: H - 6.5, "class": "map__label" });
    lbl.textContent = "MALL";
    m.appendChild(lbl);
    m.appendChild(svg("path", { d: d, "class": "map__path" }));
    stops.forEach(function (s, i) {
      var a = svg("a", { href: "#" + s.id, "class": "map__stop" });
      var t = svg("title", {});
      t.textContent = s.name;
      a.appendChild(t);
      a.appendChild(svg("circle", { cx: mapPts[i][0], cy: mapPts[i][1], r: 4.5 }));
      m.appendChild(a);
      mapDots.push(a);
    });
    youAre = svg("g", { "class": "map__you" });
    youAre.appendChild(svg("circle", { r: 8, "class": "map__halo" }));
    youAre.appendChild(svg("path", { d: "M0 -6 L4.5 4 L0 1.5 L-4.5 4 Z" }));
    m.appendChild(youAre);
  }

  function markMap(k, stops) {
    if (!youAre || !mapPts[k]) return;
    youAre.style.transform = "translate(" + mapPts[k][0] + "px," + mapPts[k][1] + "px) rotate(" + (stops[k].facing || 0) + "deg)";
    mapDots.forEach(function (d, i) {
      d.classList.toggle("is-here", i === k);
      d.classList.toggle("is-past", i < k);
    });
  }

  /* ---------- parallax: each layer drifts by its depth ---------- */
  var depthEls = [];
  function parallax() {
    var vh = window.innerHeight || 1;
    depthEls.forEach(function (e) {
      var r = e.parentNode.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      var p = ((r.top + r.height / 2) - vh / 2) / vh;
      var k = 70 / (1 + Math.log(1 + Number(e.dataset.depth || 10)));
      e.style.transform = "translate3d(0," + (p * k).toFixed(1) + "px,0)";
    });
  }

  /* ---------- put it together ---------- */
  var walk = document.getElementById("walk");
  var current = 0, sections = [];

  function go(k) {
    var all = sections.concat([document.getElementById("grounds")]);
    k = Math.max(0, Math.min(all.length - 1, k));
    all[k].scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }

  function start(data) {
    var stops = (data && data.stops) || [];
    if (!stops.length) throw new Error("empty walk");
    walk.replaceChildren();
    stops.forEach(function (s, k) {
      var sec = buildStop(s, k, stops);
      walk.appendChild(sec);
      sections.push(sec);
    });
    drawMap(stops);
    document.body.classList.add("is-walking");

    if (!calm) {
      depthEls = Array.prototype.slice.call(walk.querySelectorAll("[data-depth]"));
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { ticking = false; parallax(); });
      }, { passive: true });
      parallax();
    }

    var here = document.getElementById("here");
    var grounds = document.getElementById("grounds");
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          if (e.target === grounds) {
            current = sections.length;
            if (here) here.textContent = "Around the grounds";
            markMap(stops.length - 1, stops);
            return;
          }
          current = Number(e.target.dataset.index);
          if (here) here.textContent = stops[current].name;
          markMap(current, stops);
          e.target.classList.add("is-seen");
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      sections.forEach(function (s) { io.observe(s); });
      if (grounds) io.observe(grounds);
    } else {
      sections.forEach(function (s) { s.classList.add("is-seen"); });
    }
    markMap(0, stops);

    /* arriving from a link like /meadows/#start; otherwise start at the
       back door (the browser would keep the grounds pinned in view) */
    var t = location.hash && document.getElementById(location.hash.slice(1));
    if (t) setTimeout(function () { t.scrollIntoView({ block: "start" }); }, 0);
    else window.scrollTo(0, 0);
  }

  function fallback() {
    walk.replaceChildren();
    var sec = el("section", "stop stop--plain is-seen");
    sec.id = "start";
    var card = el("div", "card");
    card.appendChild(el("p", "eyebrow", "Kudoken Meadows"));
    card.appendChild(el("h1", "title mj", "Monkey Jockey"));
    card.appendChild(el("p", "line", "The path is washed out for a minute. The race is still running."));
    var door = el("a", "door", "Go to the race");
    door.href = GAME;
    card.appendChild(door);
    sec.appendChild(card);
    walk.appendChild(sec);
  }

  fetch("/meadows/data/walk.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(start)
    .catch(function () { if (!sections.length) fallback(); });

  /* ---------- moving between stops ----------
     In-page links are handled here so they also work on
     kudoken.outletmall.space, where the page lives at "/" and mall.js
     would otherwise send a "#stop" click back to the hallway. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var t = document.getElementById(a.getAttribute("href").slice(1));
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    t.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", "#" + t.id);
  }, true);

  /* ---------- stepping ---------- */
  var stepBack = document.getElementById("step-back");
  var stepNext = document.getElementById("step-next");
  if (stepBack) stepBack.addEventListener("click", function () { go(current - 1); });
  if (stepNext) stepNext.addEventListener("click", function () { go(current + 1); });
  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var t = e.target && e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(current + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(current - 1); }
  });

  var mapEl = document.getElementById("map");
  var toggle = document.getElementById("map-toggle");
  if (toggle && mapEl) {
    if (window.innerWidth < 640) { mapEl.classList.add("is-folded"); toggle.setAttribute("aria-expanded", "false"); }
    toggle.addEventListener("click", function () {
      var folded = mapEl.classList.toggle("is-folded");
      toggle.setAttribute("aria-expanded", folded ? "false" : "true");
    });
  }

  /* ---------- lots ---------- */
  var lots = document.getElementById("lots");
  if (lots) {
    LOTS.forEach(function (l) {
      var open = l.state === "open" && l.href;
      var a = el(open ? "a" : "div", "lot lot--" + (open ? "open" : "soon"));
      if (open) a.href = l.href;
      a.appendChild(el("span", "lot__state", open ? "Open" : "Coming soon"));
      a.appendChild(el("span", "lot__name", l.name));
      a.appendChild(el("span", "lot__desc", l.desc));
      lots.appendChild(a);
    });
  }

  /* ---------- ticket purse: reads the mall economy, never writes ---------- */
  var b = document.getElementById("purse-bal");
  if (b && window.MallTickets) {
    var paintBal = function () { b.textContent = MallTickets.format(MallTickets.get()); };
    paintBal();
    MallTickets.onChange(paintBal);
  }
})();

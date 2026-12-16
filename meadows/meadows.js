/* Kudoken Meadows — the walk behind the mall.

   The page is a sequence of .stop sections. This script:
     1. fills each scene with its art, or a marked art slot when the file
        isn't in /meadows/assets/ yet (drop the file in, the slot fills)
     2. plays the game's own loops where a scene names one, using the mall
        video pattern (poster + video both positioned layers, play() from
        loadeddata/canplay/canplaythrough/playing plus a 350ms fallback)
     3. builds the paddock stalls, the track board and the lots from data
     4. draws the trail so you always know where you are on the walk

   Adding a stop: add a <section class="stop" data-stop="Name"> to index.html.
   Adding a lot: add a record to LOTS. Adding a dog: add it to dogs.json
   (PADDOCK below is only used while dogs.json is empty). */
(function () {
  "use strict";

  var ART = "/meadows/assets/";
  var GAME = "https://monkeyjockey.space/";

  /* Launch roster, names only. Photos load from /meadows/assets/dogs/<id>.jpg */
  var PADDOCK = [
    { id: "meatball", name: "Meatball" }, { id: "beaux", name: "Beaux" },
    { id: "kira", name: "Kira" },         { id: "penny", name: "Penny" },
    { id: "mike", name: "Mike" },         { id: "diva", name: "Diva" },
    { id: "noodle", name: "Noodle" },     { id: "ghostbuster", name: "Ghostbuster" }
  ];

  /* Track unlocks are midnight Hawaiʻi time (UTC-10). Locked tracks stay
     visible and dark, then open on their date with no code change. */
  var TRACKS = [
    { name: "Punahēle Sprint", len: "900 m", opens: null },
    { name: "Rainforest Run",  len: "1400 m", opens: Date.UTC(2027, 0, 1, 10),  when: "Jan 1, 2027" },
    { name: "Kīlauea Long Run", len: "2100 m", opens: Date.UTC(2027, 1, 14, 10), when: "Feb 14, 2027" }
  ];

  var LOTS = [
    { id: "gift-shop", name: "Kudoken Gift Shop", state: "open",
      href: "/meadows/gift-shop/", ico: "shop",
      desc: "Spend arcade tickets. Shelves are still being stocked." },
    { id: "board", name: "Results Board", state: "soon",
      href: "", ico: "board",
      desc: "Race results and standings." }
  ];

  var ICO = {
    shop:'<svg viewBox="0 0 40 40" fill="none" stroke="#C9A227" stroke-width="2"><path d="M6 15h28v20H6z" fill="rgba(201,162,39,.15)"/><path d="M6 15l3-8h22l3 8"/><path d="M16 35V24h8v11"/></svg>',
    board:'<svg viewBox="0 0 40 40" fill="none" stroke="#C9A227" stroke-width="2"><rect x="6" y="7" width="28" height="22" fill="rgba(201,162,39,.14)"/><path d="M11 14h18M11 19h18M11 24h11M14 29v6M26 29v6"/></svg>'
  };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- art, or a marked slot ---------- */
  function slot(box) {
    if (box.querySelector(".slot")) return;
    box.classList.add("is-slot");
    var s = el("div", "slot");
    s.appendChild(el("b", null, "Art slot"));
    s.appendChild(el("code", null, ART + box.dataset.art));
    if (box.dataset.need) s.appendChild(el("span", null, box.dataset.need));
    box.appendChild(s);
  }

  function art(box, onFail) {
    if (!box.dataset.art) { if (onFail) onFail(); return; }
    var i = new Image();
    i.alt = "";
    i.decoding = "async";
    i.className = "art";
    i.onload = function () { box.classList.add("has-art"); box.insertBefore(i, box.firstChild); };
    i.onerror = function () { if (onFail) onFail(); else slot(box); };
    i.src = ART + box.dataset.art;
  }

  /* ---------- video, mall pattern ---------- */
  var players = [];

  function video(box) {
    var v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.loop = true;
    v.autoplay = true; v.playsInline = true; v.controls = false;
    ["muted", "autoplay", "loop", "playsinline", "webkit-playsinline"]
      .forEach(function (a) { v.setAttribute(a, ""); });
    v.preload = "auto";
    if (box.dataset.poster) {
      var p = new Image();
      p.className = "poster"; p.alt = ""; p.src = box.dataset.poster;
      p.onerror = function () { p.remove(); };
      box.appendChild(p);
      v.poster = box.dataset.poster;
    }
    v.src = box.dataset.video;
    box.appendChild(v);
    box.classList.add("has-video");

    function go() {
      var pr = v.play();
      if (pr && pr.then) pr.then(function () { v.classList.add("on"); }).catch(function () {});
      else v.classList.add("on");
    }
    ["loadeddata", "canplay", "canplaythrough", "playing"].forEach(function (ev) {
      v.addEventListener(ev, function () { v.classList.add("on"); go(); });
    });
    /* if the game's file can't be reached, fall back to still art or a slot */
    v.addEventListener("error", function () {
      v.remove();
      box.classList.remove("has-video");
      if (!box.querySelector("img.poster")) art(box);
    });
    v.load();
    setTimeout(go, 350);

    var seen = false;
    if (window.IntersectionObserver) {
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

  Array.prototype.forEach.call(document.querySelectorAll(".scene, .sign[data-art]"), function (box) {
    if (box.dataset.video) video(box);
    else art(box);
  });

  /* ---------- paddock ---------- */
  function stalls(dogs) {
    var wrap = document.getElementById("stalls");
    if (!wrap) return;
    wrap.replaceChildren();
    dogs.forEach(function (d) {
      if (d.available === false) return;
      var s = el("div", "stall");
      var pic = el("div", "stall__pic");
      pic.dataset.art = d.photo ? d.photo.replace(/^\/?meadows\/assets\//, "") : "dogs/" + d.id + ".jpg";
      art(pic, function () { pic.classList.add("is-empty"); pic.textContent = "Photo coming"; });
      s.appendChild(pic);
      s.appendChild(el("span", "stall__plate", d.name));
      wrap.appendChild(s);
    });
  }
  stalls(PADDOCK);
  fetch("/meadows/data/dogs.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.dogs && j.dogs.length) stalls(j.dogs); })
    .catch(function () {});

  /* ---------- track board ---------- */
  var board = document.getElementById("board");
  if (board) {
    var now = Date.now();
    TRACKS.forEach(function (t) {
      var open = !t.opens || now >= t.opens;
      var row = el(open ? "a" : "div", "tracktile " + (open ? "is-open" : "is-locked"));
      if (open) row.href = GAME;
      row.appendChild(el("b", null, t.name));
      row.appendChild(el("span", null, t.len));
      row.appendChild(el("small", null, open ? "Racing now" : "Opens " + t.when));
      board.appendChild(row);
    });
  }

  /* ---------- lots ---------- */
  var wrap = document.getElementById("lots");
  if (wrap) {
    LOTS.forEach(function (l) {
      var open = l.state === "open" && l.href;
      var a = document.createElement(open ? "a" : "div");
      a.className = "lot lot--" + (open ? "open" : "soon");
      if (open) a.href = l.href;
      a.innerHTML =
        '<span class="lot__state">' + (open ? "Open" : "Coming soon") + '</span>' +
        '<span class="lot__ico">' + ICO[l.ico] + '</span>';
      a.appendChild(el("span", "lot__name", l.name));
      a.appendChild(el("span", "lot__desc", l.desc));
      wrap.appendChild(a);
    });
  }

  /* ---------- trail: where you are on the walk ---------- */
  var trail = document.getElementById("trail");
  var stops = Array.prototype.slice.call(document.querySelectorAll("[data-stop]"));
  if (trail && stops.length) {
    var marks = stops.map(function (s) {
      var a = el("a", "trail__mark");
      a.href = "#" + s.id;
      a.setAttribute("aria-label", s.dataset.stop);
      a.appendChild(el("i"));
      a.appendChild(el("span", null, s.dataset.stop));
      trail.appendChild(a);
      return a;
    });
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var k = stops.indexOf(e.target);
          marks.forEach(function (m, j) {
            m.classList.toggle("is-here", j === k);
            m.classList.toggle("is-past", j < k);
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      stops.forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- ticket strip: reads the mall economy, never writes ---------- */
  var b = document.getElementById("purse-bal");
  if (b && window.MallTickets) {
    var paint = function () { b.textContent = MallTickets.format(MallTickets.get()); };
    paint();
    MallTickets.onChange(paint);
  }
})();

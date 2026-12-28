/* Store host card. Shows the store's spokesperson and welcome video once the files exist.
   Files: units/<store>/assets/spokesperson.webp, welcome.mp4, welcome-poster.jpg (Meadows: /meadows/assets/).
   Names and greetings: /data/hosts.json. No portrait file, no card. */
(function () {
  var p = location.pathname, m = p.match(/^\/units\/([^\/]+)\//), id, base;
  if (m) { id = m[1]; base = "/units/" + id + "/assets/"; }
  else if (/^\/meadows\/?$/.test(p)) { id = "meadows"; base = "/meadows/assets/"; }
  else return;
  if (document.getElementById("mall-host")) return;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  function css() {
    if (document.getElementById("mall-host-css")) return;
    var s = el("style"); s.id = "mall-host-css";
    s.textContent =
      ".mh{display:flex;gap:16px;align-items:center;max-width:720px;margin:20px auto;padding:14px 16px;" +
      "background:rgba(10,8,6,.72);border:1px solid rgba(239,231,214,.22);border-radius:14px;color:#EFE7D6;" +
      "font-family:system-ui,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.35);position:relative;z-index:5}" +
      ".mh img{width:84px;height:112px;object-fit:cover;border-radius:10px;flex:none}" +
      ".mh b{display:block;font-size:1.05rem;letter-spacing:.02em}" +
      ".mh q{display:block;margin:4px 0 10px;font-size:1rem;line-height:1.4;quotes:'\\201C' '\\201D'}" +
      ".mh button{font:inherit;font-weight:700;font-size:.95rem;padding:9px 16px;border-radius:999px;border:0;" +
      "background:#F2C230;color:#14100E;cursor:pointer}" +
      ".mhv{position:fixed;inset:0;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;z-index:2000}" +
      ".mhv video{height:min(88vh,160vw);aspect-ratio:9/16;max-width:94vw;border-radius:14px;background:#000}" +
      ".mhv button{position:absolute;top:14px;right:14px;font:700 1rem system-ui;padding:10px 14px;border-radius:999px;border:0;background:#EFE7D6;color:#14100E}";
    document.head.appendChild(s);
  }

  function play(src, poster) {
    var o = el("div", "mhv"), v = el("video"), x = el("button", "", "Close");
    v.src = src; if (poster) v.poster = poster; v.controls = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute("playsinline", "");
    function close() { v.pause(); o.remove(); }
    x.onclick = close; o.onclick = function (e) { if (e.target === o) close(); };
    v.onended = close;
    o.appendChild(v); o.appendChild(x); document.body.appendChild(o);
  }

  function place(card) {
    var anchor = document.querySelector("main h1, .panel, header, h1");
    if (anchor && anchor.tagName === "H1") {
      var next = anchor.nextElementSibling;
      if (next && /^P$/.test(next.tagName)) anchor = next;
      anchor.insertAdjacentElement("afterend", card);
    } else if (anchor) anchor.insertAdjacentElement("afterend", card);
    else document.body.insertBefore(card, document.body.firstChild);
  }

  function build(h) {
    var img = new Image();
    img.onload = function () {
      css();
      var card = el("aside", "mh"); card.id = "mall-host";
      img.alt = h.name; card.appendChild(img);
      var t = el("div"); t.appendChild(el("b", "", h.name)); t.appendChild(el("q", "", h.greeting));
      card.appendChild(t); place(card);
      fetch(base + "welcome.mp4", { method: "HEAD" }).then(function (r) {
        if (!r.ok || !/video/.test(r.headers.get("content-type") || "video")) return;
        var b = el("button", "", "Watch hello");
        b.onclick = function () { play(base + "welcome.mp4", base + "welcome-poster.jpg"); };
        t.appendChild(b);
      }).catch(function () {});
    };
    img.src = base + "spokesperson.webp";
  }

  function go() {
    fetch("/data/hosts.json").then(function (r) { return r.json(); }).then(function (d) {
      var h = d && d.hosts && d.hosts[id]; if (h) build(h);
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();

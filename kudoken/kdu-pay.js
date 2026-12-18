/* Kudoken pay: the one script any site in town adds to get the shared wallet and
   a "Pay with KDU" button. USD checkout (Stripe) stays exactly as each site has it.

   <script src="https://outletmall.space/kudoken/kdu-pay.js" defer></script>

   Wallet, anywhere:   <div data-kudoken-wallet></div>
   Pay button:         <div data-kdu-pay data-store="kudoken-credit-union" data-sku="test-order"></div>

   Prices, the token, the network and where KDU goes all live in
   /data/kudoken-bank.json. A payment only counts once /api/kdu-verify has read
   it on chain. Pages hear about it through a "kudoken:order-paid" event. */
(function () {
  "use strict";
  var me = document.currentScript;
  var base = new URL(".", (me && me.src) || location.href); // .../kudoken/
  var origin = new URL("/", base);
  var CONFIG = new URL("data/kudoken-bank.json", origin).href;
  var VERIFY = new URL("api/kdu-verify", origin).href;
  var cfgP, coreP, walletP;

  function load(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = function () { no(new Error("could not load " + src)); };
      document.head.appendChild(s);
    });
  }
  function config() {
    return cfgP || (cfgP = fetch(CONFIG, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("config " + r.status);
      return r.json();
    }));
  }
  function core() {
    return coreP || (coreP = window.KudokenCore ? Promise.resolve(window.KudokenCore)
      : load(new URL("kdu-core.js", base).href).then(function () { return window.KudokenCore; }));
  }
  function wallet() {
    return walletP || (walletP = (window.customElements && customElements.get("kudoken-wallet")) ? Promise.resolve()
      : load(new URL("kudoken-wallet.js", base).href).then(function () { return customElements.whenDefined("kudoken-wallet"); }));
  }

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function money(n) { return "$" + Number(n).toFixed(2); }

  var CSS = "" +
    ".kdu-box{font:inherit;color:inherit}" +
    ".kdu-mode{display:inline-block;margin:0 0 10px;padding:.25em .7em;border-radius:999px;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;background:#fff3c4;color:#6b5200;border:1px solid #e6c65c}" +
    ".kdu-box kudoken-wallet{display:block;width:100%;max-width:420px;margin:0 auto}" +
    ".kdu-links{margin:12px 0 0;font-size:.85rem;display:flex;gap:14px;flex-wrap:wrap;justify-content:center}" +
    ".kdu-fine{margin:10px auto 0;max-width:46ch;font-size:.8rem;opacity:.75}" +
    ".kdu-btn{font:inherit;font-weight:700;cursor:pointer;padding:.7em 1.2em;border-radius:10px;border:2px solid #111;background:#7FE2D6;color:#111;box-shadow:3px 4px 0 #111}" +
    ".kdu-btn[disabled]{opacity:.5;cursor:not-allowed}" +
    ".kdu-price{display:block;margin-top:6px;font-size:.82rem;opacity:.8}" +
    ".kdu-sheet{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,11,12,.55)}" +
    ".kdu-sheet__card{width:min(480px,100%);max-height:92vh;overflow:auto;background:#fff;color:#111;border-radius:16px 16px 0 0;padding:18px 18px 26px;box-shadow:0 -8px 30px rgba(0,0,0,.3)}" +
    "@media(min-width:620px){.kdu-sheet{align-items:center}.kdu-sheet__card{border-radius:16px}}" +
    ".kdu-sheet__top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}" +
    ".kdu-sheet__x{font:inherit;font-size:1.4rem;line-height:1;background:none;border:0;cursor:pointer;padding:4px 8px}" +
    ".kdu-status{margin:12px 0 0;font-size:.9rem}.kdu-status.ok{color:#11743a;font-weight:700}.kdu-status.err{color:#a31b1b}";
  function style() {
    if (document.getElementById("kdu-pay-css")) return;
    var s = el("style", { id: "kdu-pay-css" }); s.textContent = CSS; document.head.appendChild(s);
  }

  function modeTag(net) {
    return el("span", { "class": "kdu-mode" }, net.mode === "testnet" ? "Test network, play money only" : "Live on Base");
  }

  // ---------- wallet panel ----------
  function mountWallet(host, cfg, C) {
    var net = C.network(cfg);
    host.textContent = "";
    var box = el("div", { "class": "kdu-box" });
    if (!net) {
      box.appendChild(el("strong", null, "KDU payments are switched off for now"));
      box.appendChild(el("p", { "class": "kdu-fine" }, "USD checkout works as usual. The wallet comes back here when KDU on Base is ready."));
      host.appendChild(box); return;
    }
    box.appendChild(modeTag(net));
    box.appendChild(el("kudoken-wallet", { chain: net.key, token: net.token, mode: "wallet", label: host.getAttribute("data-label") || "Your Kudoken wallet" }));
    var links = el("p", { "class": "kdu-links" });
    if (cfg.get_kdu && cfg.get_kdu.url) links.appendChild(el("a", { href: cfg.get_kdu.url, target: "_blank", rel: "noopener" }, cfg.get_kdu.label || "Get KDU"));
    links.appendChild(el("a", { href: "https://kudoken.space/token/", target: "_blank", rel: "noopener" }, "About KDU"));
    box.appendChild(links);
    if (net.mode === "testnet") box.appendChild(el("p", { "class": "kdu-fine" },
      "This window runs on Base Sepolia, a test network. Test KDU has no value and can't be swapped for real KDU, which lives on Ethereum until it moves to Base."));
    host.appendChild(box);
  }

  // ---------- pay button ----------
  function mountPay(host, cfg, C) {
    var store = host.getAttribute("data-store"), sku = host.getAttribute("data-sku");
    var net = C.network(cfg), item = C.item(cfg, store, sku), to = C.merchant(cfg, store);
    host.textContent = "";
    var btn = el("button", { type: "button", "class": "kdu-btn" });
    var price = el("span", { "class": "kdu-price" });
    if (!item) { btn.textContent = "Pay with KDU"; btn.disabled = true; price.textContent = "This item has no KDU price yet."; }
    else if (!net || !to) { btn.textContent = "Pay with KDU"; btn.disabled = true; price.textContent = "KDU checkout is switched off for now."; }
    else {
      var kdu = C.kduFor(item.usd, cfg);
      btn.textContent = "Pay with KDU";
      price.textContent = money(item.usd) + " = " + fmt(kdu) + " KDU" + (net.mode === "testnet" ? " (test KDU)" : "");
      btn.onclick = function () { openSheet({ store: store, sku: sku, item: item, kdu: kdu, to: to, net: net, host: host }, C); };
    }
    host.appendChild(btn); host.appendChild(price);
  }

  function openSheet(o, C) {
    var order = C.newOrder(o.store, o.sku);
    var sheet = el("div", { "class": "kdu-sheet", role: "dialog", "aria-modal": "true", "aria-label": "Pay with KDU" });
    var card = el("div", { "class": "kdu-sheet__card kdu-box" });
    var top = el("div", { "class": "kdu-sheet__top" });
    top.appendChild(modeTag(o.net));
    var x = el("button", { type: "button", "class": "kdu-sheet__x", "aria-label": "Close" }, "\u00d7");
    top.appendChild(x);
    card.appendChild(top);
    card.appendChild(el("p", null, o.item.name + ", " + money(o.item.usd)));
    var w = el("kudoken-wallet", { chain: o.net.key, token: o.net.token, mode: "checkout", merchant: o.to, amount: String(o.kdu), order: order, label: "Pay with KDU" });
    card.appendChild(w);
    var status = el("p", { "class": "kdu-status", "aria-live": "polite" });
    card.appendChild(status);
    sheet.appendChild(card);
    function close() { sheet.remove(); document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") close(); }
    x.onclick = close;
    sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); });
    document.addEventListener("keydown", esc);
    w.addEventListener("kudoken:paid", function (e) {
      status.className = "kdu-status"; status.textContent = "Payment sent. Checking it on chain\u2026";
      check(e.detail.hash, order, 0);
    });
    function check(hash, ord, tries) {
      fetch(VERIFY + "?hash=" + encodeURIComponent(hash) + "&order=" + encodeURIComponent(ord), { cache: "no-store" })
        .then(function (r) { return r.json().then(function (j) { return { code: r.status, j: j }; }); })
        .then(function (res) {
          if (res.j.ok) {
            status.className = "kdu-status ok";
            status.textContent = "Paid. Order " + ord + " is confirmed on chain.";
            o.host.dispatchEvent(new CustomEvent("kudoken:order-paid", { detail: res.j, bubbles: true }));
          } else if ((res.j.pending || res.code === 404 || res.code === 502) && tries < 20) {
            setTimeout(function () { check(hash, ord, tries + 1); }, 3000);
          } else {
            status.className = "kdu-status err";
            status.textContent = "The payment didn't check out (" + (res.j.reason || "unknown") + "). Nothing was marked paid.";
          }
        })
        .catch(function () {
          if (tries < 20) setTimeout(function () { check(hash, ord, tries + 1); }, 3000);
          else { status.className = "kdu-status err"; status.textContent = "Couldn't reach the checker. Keep the transaction link from your wallet."; }
        });
    }
    document.body.appendChild(sheet);
    x.focus();
  }

  function boot() {
    var wallets = document.querySelectorAll("[data-kudoken-wallet]");
    var pays = document.querySelectorAll("[data-kdu-pay]");
    if (!wallets.length && !pays.length) return;
    style();
    Promise.all([config(), core()]).then(function (r) {
      var cfg = r[0], C = r[1];
      var on = !!C.network(cfg);
      return (on ? wallet() : Promise.resolve()).then(function () {
        wallets.forEach(function (h) { mountWallet(h, cfg, C); });
        pays.forEach(function (h) { mountPay(h, cfg, C); });
      });
    }).catch(function (e) {
      wallets.forEach(function (h) { h.setAttribute("data-kdu-error", e.message); });
    });
  }

  window.KudokenPay = { config: config, refresh: boot };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

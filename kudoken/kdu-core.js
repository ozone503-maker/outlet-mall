/* Kudoken core: the small rules the browser checkout and the server check share,
   so both sides always agree on the price, the network and the order memo.
   Works as a plain script (window.KudokenCore) and as a Node module. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.KudokenCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var ADDR = /^0x[0-9a-fA-F]{40}$/;
  var ORDER = /^[a-z0-9-]{1,40}\.[a-z0-9-]{1,40}\.[a-z0-9]{4,24}$/;

  // The network a checkout runs on right now, or null when payments are off.
  function network(cfg) {
    if (!cfg || (cfg.mode !== "testnet" && cfg.mode !== "live")) return null;
    var key = cfg.mode === "testnet" ? "base-sepolia" : "base";
    var c = (cfg.chains || {})[key];
    if (!c || !ADDR.test(c.token || "")) return null;
    return { key: key, mode: cfg.mode, chainId: c.chain_id, token: c.token, rpc: c.rpc, explorer: c.explorer };
  }

  // Where a store's KDU goes in the current mode, or null.
  function merchant(cfg, store) {
    var m = cfg && cfg.merchants || {};
    var pick = (m[store] && m[store][cfg.mode]) || (m["default"] && m["default"][cfg.mode]);
    return ADDR.test(pick || "") ? pick : null;
  }

  function item(cfg, store, sku) {
    var s = cfg && cfg.items && cfg.items[store];
    var it = s && s[sku];
    return it && typeof it.usd === "number" && it.usd > 0 ? it : null;
  }

  // Whole KDU for a dollar price, rounded up so a payment never comes in short.
  function kduFor(usd, cfg) {
    var rate = cfg && cfg.usd_per_kdu;
    if (!(rate > 0) || !(usd > 0)) return null;
    return Math.ceil(usd / rate - 1e-6);
  }

  function newOrder(store, sku) {
    var n = "";
    var a = new Uint8Array(8);
    (typeof crypto !== "undefined" && crypto.getRandomValues) ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
    a.forEach(function (b) { n += (b % 36).toString(36); });
    return store + "." + sku + "." + n;
  }

  function parseOrder(order) {
    if (!ORDER.test(order || "")) return null;
    var p = order.split(".");
    return { store: p[0], sku: p[1], nonce: p[2] };
  }

  // The wallet widget appends "kdu:order:<id>" as UTF-8 bytes after the transfer call.
  function memoHex(order) {
    var s = "kdu:order:" + order, h = "";
    for (var i = 0; i < s.length; i++) h += s.charCodeAt(i).toString(16).padStart(2, "0");
    return h;
  }

  return { network: network, merchant: merchant, item: item, kduFor: kduFor, newOrder: newOrder, parseOrder: parseOrder, memoHex: memoHex, ADDR: ADDR };
});

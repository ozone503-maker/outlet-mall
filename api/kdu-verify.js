// Checks one KDU payment on chain before an order counts as paid.
// GET /api/kdu-verify?hash=0x...&order=store.sku.nonce
// The price, the token and the receiving wallet come from data/kudoken-bank.json,
// never from the request, so a page can't talk it into accepting less.
const cfg = require("../data/kudoken-bank.json");
const core = require("../kudoken/kdu-core.js");

const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const HASH = /^0x[0-9a-fA-F]{64}$/;
const topicAddr = (a) => "0x" + a.toLowerCase().replace(/^0x/, "").padStart(64, "0");

async function rpc(url, method, params) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
  });
  if (!r.ok) throw new Error("rpc http " + r.status);
  const j = await r.json();
  if (j.error) throw new Error("rpc " + (j.error.message || "error"));
  return j.result;
}

async function verify({ hash, order }, settings = cfg, call = rpc) {
  if (!HASH.test(hash || "")) return [400, { ok: false, reason: "bad_hash" }];
  const o = core.parseOrder(order);
  if (!o) return [400, { ok: false, reason: "bad_order" }];
  const net = core.network(settings);
  if (!net) return [503, { ok: false, reason: "payments_off" }];
  const item = core.item(settings, o.store, o.sku);
  if (!item) return [404, { ok: false, reason: "unknown_item" }];
  const to = core.merchant(settings, o.store);
  if (!to) return [503, { ok: false, reason: "no_receiving_wallet" }];
  const kdu = core.kduFor(item.usd, settings);
  const need = BigInt(kdu) * 10n ** 18n;

  const [tx, rcpt] = await Promise.all([
    call(net.rpc, "eth_getTransactionByHash", [hash]),
    call(net.rpc, "eth_getTransactionReceipt", [hash])
  ]);
  if (!tx) return [404, { ok: false, reason: "tx_not_found" }];
  if (!rcpt) return [202, { ok: false, pending: true, reason: "not_mined_yet" }];
  if (rcpt.status !== "0x1") return [200, { ok: false, reason: "tx_failed" }];
  if ((tx.to || "").toLowerCase() !== net.token.toLowerCase()) return [200, { ok: false, reason: "wrong_token" }];
  if (!(tx.input || "").toLowerCase().endsWith(core.memoHex(order))) return [200, { ok: false, reason: "wrong_order" }];

  const from = tx.from.toLowerCase();
  const log = (rcpt.logs || []).find((l) =>
    l.address.toLowerCase() === net.token.toLowerCase() &&
    l.topics && l.topics[0] === TRANSFER &&
    l.topics[1] && l.topics[1].toLowerCase() === topicAddr(from) &&
    l.topics[2] && l.topics[2].toLowerCase() === topicAddr(to));
  if (!log) return [200, { ok: false, reason: "wrong_recipient" }];
  const paid = BigInt(log.data);
  if (paid < need) return [200, { ok: false, reason: "short", paid: paid.toString(), need: need.toString() }];

  return [200, {
    ok: true, mode: net.mode, chain: net.key, order, item: item.name, usd: item.usd, kdu,
    from: tx.from, to, block: parseInt(rcpt.blockNumber, 16), tx: hash,
    link: net.explorer + "/tx/" + hash
  }];
}

module.exports = async (req, res) => {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("cache-control", "no-store");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "GET") { res.statusCode = 405; return res.end(); }
  let status, body;
  try {
    [status, body] = await verify(req.query || {});
  } catch (e) {
    status = 502; body = { ok: false, reason: "chain_unreachable" };
  }
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(body));
};
module.exports.verify = verify;

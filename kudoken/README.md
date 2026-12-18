# Kudoken wallet and KDU checkout

One wallet and one "Pay with KDU" button for every site in town: the mall, Biorama, BroBots, Kudoken, Fruity Puppy, Monkey Jockey, Fly Hawaii, FlashTown, Rooster Island. Dollar checkout on each site stays as it is.

## Add it to a site

```html
<script src="https://outletmall.space/kudoken/kdu-pay.js" defer></script>

<!-- a wallet panel -->
<div data-kudoken-wallet></div>

<!-- a pay button for one item -->
<div data-kdu-pay data-store="lasthuman" data-sku="anti-robot-tee"></div>
```

The item needs a price in `data/kudoken-bank.json` under `items.<store>.<sku>.usd`. The button shows the dollar price and the KDU it costs at `usd_per_kdu`, rounded up to whole KDU.

When a payment is confirmed on chain the button's element fires `kudoken:order-paid` with the order, the amount and the transaction link. That's the hook for fulfillment (Printify, an email, a game prize).

## Files

| File | What it does |
|---|---|
| `kudoken/kudoken-wallet.js` | The `<kudoken-wallet>` widget from the kudoken repo, v4 branch (commit e783488). Connect, balances, send, tip, checkout, winnings. |
| `kudoken/kdu-core.js` | Price, network, receiving wallet and order memo rules, shared by the browser and the server. |
| `kudoken/kdu-pay.js` | The drop-in script above. |
| `data/kudoken-bank.json` | Mode, rate, token per chain, receiving wallets, KDU prices. |
| `api/kdu-verify.js` | Reads a payment on chain and says whether it paid the right order, in the right token, to the right wallet, for enough KDU. Price and wallet come from the config file, never from the page. |

## Modes

- `off`: buttons show "switched off", the wallet panel says so. USD only.
- `testnet` (now): Base Sepolia with test KDU. Payments go to a placeholder burn address. Nothing has value.
- `live`: Base mainnet. Needs the real KDU token address on Base (after the bridge) and a real receiving wallet in `merchants`. Until both are set, live mode acts like off.

## How a payment is matched to an order

The widget sends a normal KDU `transfer()` with `kdu:order:<store>.<sku>.<nonce>` appended to the call data. The checker reads the transaction and its Transfer event and confirms: it succeeded, it went to the KDU token, the memo is this order, the KDU went to the store's wallet, from the payer, and it covers the price.

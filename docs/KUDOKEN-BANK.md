# Kudoken Bank: KDU checkout plan (Dec 18 2026)

Status: plan only, no code yet. Waiting on Jessie's go-ahead to build.

## What Jessie said
- Shoppers pay in KDU or USD only. USD stays on Stripe.
- Shoppers can get KDU from USD or ETH. KDU is being bridged to Base.

## What's true today
- The mall has no Stripe checkout of its own. Store units are lookbooks that
  link out (for example fruitypuppy.com/store). The Stripe and Printify kit
  lives in another repo.
- Kudoken token on Ethereum: name Kudoken, symbol KDU, 18 decimals,
  1,000,000,000 supply, verified source on Etherscan, contract
  0x09851dd4760a8ed111f850affb38b10f84e80c8a (as published on kudoken.space).
- The contract's approve() requires the owner to hold at least the approved
  amount, so the checkout should use a plain transfer(), not approve plus
  transferFrom.
- DexScreener showed no trading pool for KDU on any chain (Dec 18), so the
  Uniswap button has nothing to buy yet. Bridge to Base and a pool there are
  Jessie's steps.
- mall-kudokens.js is the in-mall play-money ledger; prices live in
  data/kdu-pricing.json (it already has a "store" venue).

## Plan
1. Network config for Base (target) and Ethereum (today's contract).
   Preview runs on Base Sepolia test network with payments off.
2. Price: a fixed KDU-to-USD rate Jessie sets in data/kdu-pricing.json.
3. Pay in KDU: shopper links a wallet, sends KDU with transfer() to Jessie's
   receiving wallet. A Vercel function reads the transaction receipt, checks
   the Transfer event (token, amount, recipient), and records the order.
4. Pay in USD: unchanged Stripe flow.
5. Get KDU button: Uniswap on Base, once a pool exists.

## Everywhere, not just the mall (Jessie, Dec 18)
Jessie: everything needs to buy and sell with KDU and have a digital wallet
interface. That covers the connected set: Biorama, BroBots, the outlet mall,
Kudoken, Fruity Puppy, Monkey Jockey, Fly Hawaii, FlashTown, Rooster Island.

So the build is one shared drop-in module, not a mall-only checkout:
- kudoken-wallet.js: a wallet button and panel (connect, show address,
  KDU balance, network switch to Base), same look on every site.
- KDU pay: one call any site makes with an item, a USD price and a merchant
  wallet; it converts with the shared rate and sends transfer().
- One shared config (contract per chain, rate, merchant wallets per store).
- One shared order-check function that confirms the payment on chain.
- The mall goes first; each other site adds one script tag and a config entry.
- The mall's play-money ledger (mall-kudokens.js) can read the real wallet
  balance once a wallet is linked.

Open meaning of "sell": his stores selling for KDU (covered above), or
shoppers selling to each other for KDU (a marketplace, a bigger build).

## Needed from Jessie
- Receiving wallet address for KDU (only from him).
- Which repo holds the Stripe/Printify kit, so paid KDU orders can go to Printify.

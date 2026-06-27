# AxionisHub Builder Console

Live onboarding tools for builders on Celestia. [https://axionis.space/console](https://axionis.space/console)

- **Namespace Explorer** — encode a name into a valid CIP-19 v0 namespace (version byte + 18 zero bytes + 10 data bytes), with a byte-layout view, and check on-chain whether a namespace is already used (via Celenium).
- **Blob Publisher** — submit data blobs to the Celestia DA layer through your own local light node (`localhost:26658`).
- **DA Config Generator** — generate a rollup DA integration config for Rollkit, OP Stack or Arbitrum Orbit.
- **Cost Estimate** — see what a given config would cost to post (Celestia vs Ethereum), on live prices.

## Run locally

```bash
git clone https://github.com/axionis-hub/builder-console
cd builder-console
npm install
npm run dev
```

Client runs on `localhost:5173`, API on `localhost:3001`.

## Stack

- **Frontend:** React 18, React Router, Tailwind CSS, Lucide icons, Vite
- **Backend:** Express.js with CORS, namespace validation, Celenium proxy
- **Build:** `npm run build` outputs to `dist/`

## Data sources

- [Celenium API](https://api-mainnet.celenium.io) — on-chain namespace data, blob counts
- [CoinGecko](https://www.coingecko.com/) — live TIA/ETH prices for cost estimates

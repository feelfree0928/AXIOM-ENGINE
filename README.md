# AXIOM // God Mode Slot Math Console

Production-style demo of a **server-authoritative**, math-driven slot engine. Casino stakeholders can spin NEON HARVEST, drag RTP, flip volatility, rebalance the paytable, and certify the sheet with a 1,000,000-spin Monte Carlo — all against the same interfaces a live studio would ship.

The browser **never** scores a grid. Every win, scatter award, free-spin ramp, and SHA-256 outcome hash is computed in the Node route handlers.

## Architecture

```
  Browser (render only)                 Next.js Node runtime
  ---------------------                 --------------------
  Slot / God Mode / Telemetry
           |  POST /api/spin  -------->  CSPRNG stops + evaluate()
           |  POST /api/rebalance ---->  SSE: enumerate → rescale → PAR
           |  POST /api/simulate ----->  SSE: 1e6 tight loop + stats
           |  GET  /api/config ------->  current reel weights + paytable
           v
  SVG reels, paylines, charts           MathConfig singleton + session
```

```
                 +------------------+
   bet, turbo -->|   /api/spin      |--> grid, pays, totalMult, hash
                 +---------+--------+
                           |
                           v
   RTP, vol ----> /api/rebalance --> reelWeights[5][7] + paytable
                           |
                           v
   n = 1e6 -----> /api/simulate ---> certified RTP, hit freq, vol index
```

Math notes (plain English):

- **Line EV.** Each reel stops independently. A payline reads one window cell per reel, so the expected line pay is the probability-weighted sum of all 7^5 symbol tuples.
- **Total EV.** Five lines add by linearity even though they share cells. Scatter EV uses the exact 3-window distribution of each strip. Free-spin EV = P(3+ scatters) × base EV × (x1+x1+x2+…+x5).
- **Rebalance.** Scatter pays stay frozen. Line pays scale so theoretical RTP matches the slider, then any feature-boosted peak is clamped to 5000×.
- **Volatility index.** Sample standard deviation of return per paid round (free-spin wins included).

## Run locally

```bash
npm install
npm run sanity
npm run dev
npm run build
```

`npm run build` uses the webpack compiler so Windows file-lock environments still produce a green production build.

Open [http://localhost:3000](http://localhost:3000).

`npm run sanity` rebalances MED to 96.5% and checks a 1,000,000-spin certification within ±0.2 of target.

## Deploy on Vercel

1. Push this repository to GitHub.
2. Import the project in Vercel (Framework: Next.js).
3. Deploy. No environment variables are required for the demo.

The math singleton and free-spin session live in process memory. On Vercel that state is per-instance and can reset between cold starts — acceptable for a sales demo, not for real money.

## How production differs

| Demo | Production |
| --- | --- |
| `node:crypto` CSPRNG + SHA-256 hash chain | HSM-backed, GLI-19 certified RNG with independent lab seed custody |
| In-memory session | Wallet API, responsible-gaming limits, durable round ledger |
| Single-thread 1e6 Monte Carlo | GenieJl GPU validation farm on the same `/simulate` contract |
| Programmer-art SVG symbols | Art-decoupled cabinet pack; math PAR stays unchanged |
| QA **FORCE BONUS** cheat | Disabled in certified builds; bonus entry only via scatter math |

The route shapes (`spin`, `rebalance`, `simulate`, `config`) are the production seams. Swap the RNG and wallet adapters; keep the PAR sheet and hash chain.

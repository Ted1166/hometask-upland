# Blockchain HomeTask Project

A blockchain implementation with a layered Express backend and a React frontend.

> **For Applicants:** See [INSTRUCTIONS.md](./INSTRUCTIONS.md) for task requirements (2 tasks, 4–6 hours).
> See [SETUP.md](./SETUP.md) for a quick-start guide.

---

## Project Structure

```
hometask-blockchain/
│
├── config/
│   └── index.js                  # Environment config (port, CORS, blockchain settings)
│
├── models/
│   ├── blockchain.js             # Block, Transaction, Blockchain domain classes
│   └── index.js                  # Singleton instance + demo data seeding
│
├── utils/
│   ├── logger.js                 # Levelled logger (error / warn / info / debug)
│   ├── response.js               # Unified sendSuccess / sendCreated / sendError helpers
│   └── validator.js              # isValidAddress, isValidAmount, sanitizers
│
├── middleware/
│   ├── cors.middleware.js        # CORS policy
│   ├── logger.middleware.js      # Morgan HTTP request logger
│   ├── errorHandler.middleware.js# Centralised error handler (must be last)
│   ├── notFound.middleware.js    # 404 handler
│   ├── validateRequest.middleware.js  # validateBody / validateParams factories
│   └── rateLimit.middleware.js   # apiLimiter (100 req/min) + writeLimiter (20 req/min)
│
├── routes/
│   ├── index.js                  # Aggregates all /api sub-routes
│   ├── blockchain.routes.js      # /api/chain
│   ├── transaction.routes.js     # /api/transactions
│   ├── mining.routes.js          # /api/mine
│   ├── balance.routes.js         # /api/balance
│   ├── stats.routes.js           # /api/stats
│   └── health.routes.js          # /health (no rate limit)
│
├── controllers/
│   ├── blockchain.controller.js
│   ├── transaction.controller.js
│   ├── mining.controller.js
│   ├── balance.controller.js
│   └── stats.controller.js
│
├── src/                          # React frontend
│   ├── api/
│   │   ├── client.js             # Axios instance with request/response interceptors
│   │   ├── endpoints.js          # All API URL constants
│   │   └── blockchain.api.js     # Typed fetch functions (fetchChain, addTransaction…)
│   ├── hooks/
│   │   ├── useBlockchain.js      # Polls /api/chain + /api/stats, returns state
│   │   └── usePolling.js         # Reusable interval-based polling hook
│   ├── utils/
│   │   ├── formatters.js         # truncateHash, formatTimestamp, formatAmount
│   │   └── helpers.js            # isPositiveNumber, groupTransactionsByBlock, etc.
│   ├── constants/
│   │   └── index.js              # POLL_INTERVAL_MS, DEFAULT_MINER_ADDRESS, enums
│   ├── components/
│   │   ├── BlockchainViewer.js
│   │   ├── TransactionForm.js
│   │   ├── StatsPanel.js
│   │   ├── Header.js
│   │   └── ErrorBoundary.js      # React class error boundary
│   ├── App.js
│   └── index.js
│
├── blockchain.js                 # Backward-compat re-export → models/blockchain.js
├── server.js                     # Entry point — wires middleware, routes, starts server
├── .env.example                  # Template for environment variables
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v16 or higher
- npm

### Install & Configure

```bash
npm install
cp .env.example .env   # then edit .env if you need different ports
```

### Run in Development

```bash
# Terminal 1 — React dev server on http://localhost:3000
npm start

# Terminal 2 — API server on http://localhost:3002, with auto-reload
npm run dev
```

The React app proxies all `/api/*` requests to the API server automatically via `src/setupProxy.js`.

### Run in Production

```bash
npm run serve   # builds the React app, then serves everything from port 3002
```

---

## Environment Variables

Copy `.env.example` to `.env` and adjust as needed.

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development` or `production` |
| `PORT` | `3002` | API server port |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |
| `BLOCKCHAIN_DIFFICULTY` | `2` | Proof-of-work difficulty |
| `BLOCKCHAIN_MINING_REWARD` | `100` | Coinbase reward per mined block |
| `INITIAL_MINER_ADDRESS` | `genesis-miner` | Address for the first demo block reward |
| `SEED_DEMO_DATA` | `true` | Set to `false` to start with an empty chain |
| `REACT_APP_API_URL` | `http://localhost:3002` | Used by the React app |

---

## API Reference

All API responses share a common envelope:

```json
{ "success": true, ...payload }
{ "success": false, "error": "message" }
```

### Chain

| Method | Path | Description |
|---|---|---|
| GET | `/api/chain` | Full chain + length |
| GET | `/api/chain/valid` | `{ isValid: bool }` |

### Transactions

| Method | Path | Description |
|---|---|---|
| POST | `/api/transactions` | Add a pending transaction |
| GET | `/api/transactions/pending` | All pending transactions |
| GET | `/api/transactions/all` | All confirmed transactions |

**POST `/api/transactions` body:**
```json
{ "fromAddress": "address1", "toAddress": "address2", "amount": 100 }
```

### Mining

| Method | Path | Description |
|---|---|---|
| POST | `/api/mine` | Mine pending transactions into a new block |

**POST `/api/mine` body:**
```json
{ "miningRewardAddress": "miner1" }
```

### Balance

| Method | Path | Description |
|---|---|---|
| GET | `/api/balance/:address` | Confirmed balance of an address |

### Stats

| Method | Path | Description |
|---|---|---|
| GET | `/api/stats` | Chain length, difficulty, validity, pending count |

### Health

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Server uptime, env, timestamp — no rate limit |

---

## Frontend Architecture

The React app is organised into distinct concerns:

- **`src/api/`** — all network calls live here. Components never call `fetch`/`axios` directly.
- **`src/hooks/useBlockchain`** — single source of truth for chain + stats state; polls every 5 s.
- **`src/utils/formatters`** — pure formatting functions (hash truncation, timestamps, amounts).
- **`src/constants/`** — magic strings and numbers in one place.
- **`ErrorBoundary`** — catches any unhandled React render errors gracefully.

---

## Technologies

### Backend
- Node.js + Express
- `morgan` — HTTP request logging
- `dotenv` — environment variable loading
- `express-rate-limit` — API rate limiting
- `cors` — CORS policy middleware
- Node.js built-in `crypto` — SHA-256 hashing

### Frontend
- React 18
- Axios (with interceptors)
- CSS3 (glassmorphism, gradients, animations)

---

## Troubleshooting

**Port already in use**
```bash
# Use a different port
PORT=3003 npm run dev
```

**Frontend can't reach the API**
- Confirm `npm run dev` is running on port 3002
- Check `REACT_APP_API_URL` in your `.env`
- Confirm `src/setupProxy.js` target matches `PORT`

**Chain resets on every restart**
- This is expected until you implement Task 2 (Data Persistence) from INSTRUCTIONS.md

---

## License

MIT — for learning and assessment purposes.




## Changes

### Task 1 — Cryptographic Wallet System

**Backend**

- `controllers/wallet.controller.js` — New. `POST /api/wallets` generates a secp256k1
  key pair via `crypto.generateKeyPairSync('ec', { namedCurve: 'secp256k1' })`. The JWK
  export is used to extract the raw scalar values, which are returned as hex strings
  compatible with the elliptic library.
- `routes/wallet.routes.js` — New. Registers the wallet endpoint under `/api/wallets`
  with the `writeLimiter` middleware.
- `routes/index.js` — Updated to mount `/api/wallets`.
- `models/blockchain.js` — `Transaction.signTransaction(privateKeyHex)` now signs the
  transaction hash with the secp256k1 private key (via `elliptic`). `Transaction.isValid()`
  no longer contains the `return true` bypass — unsigned non-reward transactions are
  rejected. `Blockchain.addTransaction()` enforces this by calling `isValid()` before
  queuing.
- `controllers/transaction.controller.js` — Updated to accept `timestamp` and `signature`
  fields from the request body, and to reconstruct the `Transaction` with those values so
  the server-side hash matches what was signed on the client.
- `routes/transaction.routes.js` — `validateBody` now requires `timestamp` and `signature`
  in addition to the existing fields.

**Frontend**

- `src/components/Wallet.js` — New. Calls `POST /api/wallets`, displays the public key
  (wallet address) and balance. The private key is stored in local React state only and
  is never sent back to the server after the initial generation response.
- `src/components/TransactionForm.js` — Updated. Computes the transaction hash client-side
  (matching `Transaction.calculateHash()`) using `crypto-js` SHA-256, then signs it with
  the stored private key via `elliptic` before POSTing to `/api/transactions`.
- `src/App.js` — Wallet state is lifted here so `TransactionForm` can access the active
  key pair.
- `src/api/blockchain.api.js` — Added `generateWallet()` and `addSignedTransaction()`.
- `src/api/endpoints.js` — Added `WALLETS` endpoint constant.

**New dependencies** — `elliptic ^6.5.4`, `crypto-js ^4.2.0`

> **Why elliptic for signing/verification?**
> `crypto.generateKeyPairSync` is used as instructed for key generation. The raw scalar
> values are then used with the `elliptic` library for signing and verification because
> Node.js built-in `crypto.sign` / `crypto.verify` for secp256k1 uses DER-encoded keys
> (PKCS8 / SPKI) which are not directly importable in the browser without additional
> parsing. `elliptic` provides a consistent API across Node.js and React, which is the
> standard approach in the blockchain ecosystem (used by ethers.js and web3.js).

---

### Task 2 — Blockchain Persistence

- `services/persistence.service.js` — New. Provides three functions:
  - `save(blockchain)` — serialises chain + pendingTransactions to `blockchain.json`.
  - `load()` — deserialises and revives the saved state; returns `null` and logs a warning
    on missing file, corrupt JSON, or a chain that fails `isChainValid()`.
  - `clear()` — deletes the saved file (useful for testing).
  All file I/O is wrapped in try/catch — the server never crashes due to a persistence
  failure.
- `models/index.js` — Calls `persistence.load()` on startup. Restores the saved chain if
  valid, or seeds a fresh chain otherwise.
- `controllers/mining.controller.js` — Calls `persistence.save()` after every successful
  mine.
- `controllers/transaction.controller.js` — Calls `persistence.save()` after every
  successfully added transaction.

**Storage format** — documented with JSDoc at the top of `persistence.service.js`.

---

### Known Limitations / Trade-offs

- **Single-file persistence** — `blockchain.json` uses last-write-wins. A high-throughput
  scenario with concurrent mine + transaction requests could produce a race condition.
  A proper solution would use a database or a write queue.
- **Private key display** — The private key is shown in the UI once so the user can note
  it down. In production this would be replaced with a proper key-management flow
  (BIP-39 mnemonic, hardware wallet, etc.).
- **Demo seed data** — The original plain-string demo transactions (`address1`, `address2`)
  have been removed because they cannot carry valid cryptographic signatures. The initial
  seed now mines one empty block so the genesis-miner receives the first reward.
- **In-memory pending transactions** — Pending transactions are persisted to
  `blockchain.json` between restarts, but they are held in memory during the server's
  lifetime. A crash between a `POST /api/transactions` write and the next mine would lose
  any in-flight transactions not yet flushed (the save call mitigates this for normal
  shutdowns).

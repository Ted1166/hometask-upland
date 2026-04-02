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
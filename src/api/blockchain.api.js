import client    from './client';
import ENDPOINTS from './endpoints';

// ── Chain ────────────────────────────────────────────────────────────────────
export const fetchChain = () =>
  client.get(ENDPOINTS.CHAIN);

export const validateChain = () =>
  client.get(ENDPOINTS.CHAIN_VALID);

// ── Transactions ─────────────────────────────────────────────────────────────
export const fetchPendingTransactions = () =>
  client.get(ENDPOINTS.TRANSACTIONS_PENDING);

export const fetchAllTransactions = () =>
  client.get(ENDPOINTS.TRANSACTIONS_ALL);

/**
 * Submits a pre-signed transaction to the pending pool.
 *
 * @param {{
 *   fromAddress: string,
 *   toAddress:   string,
 *   amount:      number,
 *   timestamp:   number,
 *   signature:   string
 * }} txPayload
 */
export const addSignedTransaction = (txPayload) =>
  client.post(ENDPOINTS.TRANSACTIONS, txPayload);

// ── Mining ───────────────────────────────────────────────────────────────────
export const mineBlock = (miningRewardAddress) =>
  client.post(ENDPOINTS.MINE, { miningRewardAddress });

// ── Balance ──────────────────────────────────────────────────────────────────
export const fetchBalance = (address) =>
  client.get(`${ENDPOINTS.BALANCE}/${address}`);

// ── Stats ────────────────────────────────────────────────────────────────────
export const fetchStats = () =>
  client.get(ENDPOINTS.STATS);

// ── Wallets ──────────────────────────────────────────────────────────────────
/**
 * Asks the server to generate a new secp256k1 key pair.
 * The private key is returned once and must be stored only in component state.
 *
 * @returns {Promise<{ publicKey: string, privateKey: string }>}
 */
export const generateWallet = () =>
  client.post(ENDPOINTS.WALLETS);
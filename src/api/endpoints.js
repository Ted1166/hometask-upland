const BASE = '/api';

const ENDPOINTS = {
  CHAIN:        `${BASE}/chain`,
  CHAIN_VALID:  `${BASE}/chain/valid`,

  TRANSACTIONS:         `${BASE}/transactions`,
  TRANSACTIONS_PENDING: `${BASE}/transactions/pending`,
  TRANSACTIONS_ALL:     `${BASE}/transactions/all`,

  MINE:    `${BASE}/mine`,
  BALANCE: `${BASE}/balance`,
  STATS:   `${BASE}/stats`,
  WALLETS: `${BASE}/wallets`,
};

export default ENDPOINTS;
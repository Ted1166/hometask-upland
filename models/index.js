'use strict';

const { Blockchain, Transaction } = require('./blockchain');
const persistence                 = require('../services/persistence.service');
const config                      = require('../config');

const { difficulty, miningReward, initialMinerAddress } = config.blockchain;

// ── Restore persisted state or start fresh ────────────────────────────────────
let blockchain = persistence.load();

if (!blockchain) {
  blockchain = new Blockchain(difficulty, miningReward);

  // Seed an initial mined block so the chain has something to display.
  // Plain-string demo transactions have been removed — all real transactions
  // now require a cryptographic wallet signature (Task 1).
  // The genesis-miner simply receives the first mining reward.
  if (config.demoData.enabled) {
    blockchain.minePendingTransactions(initialMinerAddress);
    persistence.save(blockchain);
  }
}

module.exports = { blockchain, Transaction };
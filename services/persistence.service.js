'use strict';

/**
 * @fileoverview Blockchain persistence — serialises / deserialises the chain to
 * a local JSON file so state survives server restarts.
 *
 * File shape (blockchain.json):
 * {
 *   "difficulty": 2,
 *   "miningReward": 100,
 *   "chain": [
 *     {
 *       "timestamp": 1712000000000,
 *       "previousHash": "0",
 *       "nonce": 0,
 *       "hash": "...",
 *       "transactions": [
 *         {
 *           "fromAddress": null | "hexPublicKey",
 *           "toAddress":   "hexPublicKey",
 *           "amount":      100,
 *           "timestamp":   1712000000001,
 *           "signature":   "" | "derHex"
 *         }
 *       ]
 *     }
 *   ],
 *   "pendingTransactions": [ ...same transaction shape... ]
 * }
 */

const fs     = require('fs');
const path   = require('path');
const logger = require('../utils/logger');

const { Blockchain, Block, Transaction } = require('../models/blockchain');

const FILE_PATH = path.join(__dirname, '..', 'blockchain.json');

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Revives a plain-object block (parsed from JSON) back into a Block instance.
 * @param {object} raw
 * @returns {Block}
 */
function reviveBlock(raw) {
  const transactions = (raw.transactions || []).map(reviveTransaction);
  const block        = new Block(raw.timestamp, transactions, raw.previousHash);
  block.nonce        = raw.nonce;
  block.hash         = raw.hash;
  return block;
}

/**
 * Revives a plain-object transaction back into a Transaction instance.
 * @param {object} raw
 * @returns {Transaction}
 */
function reviveTransaction(raw) {
  return new Transaction(
    raw.fromAddress,
    raw.toAddress,
    raw.amount,
    raw.timestamp,
    raw.signature
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Serialises the blockchain instance and writes it to blockchain.json.
 * All I/O errors are caught — the server will never crash due to a save failure.
 * @param {Blockchain} blockchain
 */
function save(blockchain) {
  try {
    const data = JSON.stringify(
      {
        difficulty:           blockchain.difficulty,
        miningReward:         blockchain.miningReward,
        chain:                blockchain.chain,
        pendingTransactions:  blockchain.pendingTransactions,
      },
      null,
      2
    );
    fs.writeFileSync(FILE_PATH, data, 'utf8');
    logger.info(`[persistence] Chain saved (${blockchain.chain.length} blocks)`);
  } catch (err) {
    logger.error(`[persistence] Save failed: ${err.message}`);
  }
}

/**
 * Reads blockchain.json and restores a Blockchain instance from it.
 * Returns null (start fresh) when:
 *  - the file does not exist
 *  - the file contains invalid JSON
 *  - the restored chain fails isChainValid()
 *
 * @returns {Blockchain|null}
 */
function load() {
  if (!fs.existsSync(FILE_PATH)) {
    logger.info('[persistence] No saved state found — starting fresh');
    return null;
  }

  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(FILE_PATH, 'utf8'));
  } catch (err) {
    logger.warn(`[persistence] Corrupt save file — starting fresh: ${err.message}`);
    return null;
  }

  try {
    const blockchain = new Blockchain(raw.difficulty, raw.miningReward);

    blockchain.chain = raw.chain.map(reviveBlock);
    blockchain.pendingTransactions = (raw.pendingTransactions || []).map(reviveTransaction);

    if (!blockchain.isChainValid()) {
      logger.warn('[persistence] Loaded chain failed validation — starting fresh');
      return null;
    }

    logger.info(`[persistence] Chain restored (${blockchain.chain.length} blocks)`);
    return blockchain;
  } catch (err) {
    logger.warn(`[persistence] Failed to restore state — starting fresh: ${err.message}`);
    return null;
  }
}

/**
 * Deletes the saved state file.
 * Useful in tests or when you want a clean reset.
 */
function clear() {
  try {
    if (fs.existsSync(FILE_PATH)) {
      fs.unlinkSync(FILE_PATH);
      logger.info('[persistence] Saved state cleared');
    }
  } catch (err) {
    logger.error(`[persistence] Clear failed: ${err.message}`);
  }
}

module.exports = { save, load, clear };
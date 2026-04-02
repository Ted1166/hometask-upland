'use strict';

const crypto = require('crypto');
const { ec: EC } = require('elliptic');

const ec = new EC('secp256k1');

// ─────────────────────────────────────────────────────────────────────────────
// Block
// ─────────────────────────────────────────────────────────────────────────────

class Block {
  /**
   * @param {number} timestamp
   * @param {Transaction[]} transactions
   * @param {string} previousHash
   */
  constructor(timestamp, transactions, previousHash = '') {
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  /** @returns {string} SHA-256 hex digest */
  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(
        this.previousHash +
          this.timestamp +
          JSON.stringify(this.transactions) +
          this.nonce
      )
      .digest('hex');
  }

  /**
   * Proof-of-work: increments nonce until hash starts with `difficulty` zeros.
   * @param {number} difficulty
   */
  mineBlock(difficulty) {
    const target = '0'.repeat(difficulty);
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }

  /** @returns {boolean} */
  hasValidTransactions() {
    return this.transactions.every((tx) => tx.isValid());
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Transaction
// ─────────────────────────────────────────────────────────────────────────────

class Transaction {
  /**
   * @param {string|null} fromAddress  null for mining-reward transactions
   * @param {string}      toAddress
   * @param {number}      amount
   * @param {number}      [timestamp]
   * @param {string}      [signature]
   */
  constructor(fromAddress, toAddress, amount, timestamp = Date.now(), signature = '') {
    this.fromAddress = fromAddress;
    this.toAddress   = toAddress;
    this.amount      = amount;
    this.timestamp   = timestamp;
    this.signature   = signature;
  }

  /**
   * SHA-256 hash of the transaction's core fields.
   * Used both for signing and chain integrity.
   * @returns {string} hex digest
   */
  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(
        String(this.fromAddress) +
          this.toAddress +
          this.amount +
          this.timestamp
      )
      .digest('hex');
  }

  /**
   * Signs this transaction with the given secp256k1 private key (hex).
   * The public key derived from that private key must match fromAddress.
   * @param {string} privateKeyHex  32-byte private scalar as hex
   * @throws {Error} if the key does not belong to fromAddress
   */
  signTransaction(privateKeyHex) {
    const keyPair = ec.keyFromPrivate(privateKeyHex, 'hex');

    if (keyPair.getPublic('hex') !== this.fromAddress) {
      throw new Error('You cannot sign transactions for other wallets');
    }

    this.signature = keyPair.sign(this.calculateHash()).toDER('hex');
  }

  /**
   * Validates the transaction:
   *  - Mining-reward transactions (fromAddress === null) are always valid.
   *  - All other transactions must carry a valid secp256k1 signature.
   * @returns {boolean}
   */
  isValid() {
    if (this.fromAddress === null) return true;

    if (!this.signature || this.signature.length === 0) return false;

    try {
      const keyPair = ec.keyFromPublic(this.fromAddress, 'hex');
      return keyPair.verify(this.calculateHash(), this.signature);
    } catch {
      return false;
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Blockchain
// ─────────────────────────────────────────────────────────────────────────────

class Blockchain {
  /**
   * @param {number} [difficulty]
   * @param {number} [miningReward]
   */
  constructor(difficulty = 2, miningReward = 100) {
    this.chain               = [this.createGenesisBlock()];
    this.difficulty          = difficulty;
    this.pendingTransactions = [];
    this.miningReward        = miningReward;
  }

  /** @returns {Block} */
  createGenesisBlock() {
    return new Block(Date.now(), [], '0');
  }

  /** @returns {Block} */
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  /**
   * Mines all pending transactions into a new block and issues the reward.
   * @param {string} miningRewardAddress
   */
  minePendingTransactions(miningRewardAddress) {
    const rewardTx = new Transaction(null, miningRewardAddress, this.miningReward);
    this.pendingTransactions.push(rewardTx);

    const block = new Block(
      Date.now(),
      this.pendingTransactions,
      this.getLatestBlock().hash
    );
    block.mineBlock(this.difficulty);

    this.chain.push(block);
    this.pendingTransactions = [];
  }

  /**
   * Validates and queues a transaction.
   * @param {Transaction} transaction
   * @throws {Error} for missing addresses or invalid signatures
   */
  addTransaction(transaction) {
    if (!transaction.fromAddress || !transaction.toAddress) {
      throw new Error('Transaction must include from and to address');
    }

    if (!transaction.isValid()) {
      throw new Error('Cannot add invalid transaction to chain');
    }

    this.pendingTransactions.push(transaction);
  }

  /**
   * Calculates the confirmed balance of an address by replaying the chain.
   * @param {string} address
   * @returns {number}
   */
  getBalanceOfAddress(address) {
    let balance = 0;
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        if (tx.fromAddress === address) balance -= tx.amount;
        if (tx.toAddress   === address) balance += tx.amount;
      }
    }
    return balance;
  }

  /**
   * Verifies every block hash and every transaction signature.
   * @returns {boolean}
   */
  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const current  = this.chain[i];
      const previous = this.chain[i - 1];

      if (!current.hasValidTransactions())       return false;
      if (current.hash !== current.calculateHash()) return false;
      if (current.previousHash !== previous.hash)  return false;
    }
    return true;
  }

  /**
   * Returns every confirmed transaction across all blocks.
   * @returns {Transaction[]}
   */
  getAllTransactions() {
    return this.chain.flatMap((block) => block.transactions);
  }
}

module.exports = { Blockchain, Block, Transaction };
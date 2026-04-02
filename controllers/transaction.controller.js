'use strict';

const { blockchain, Transaction }                       = require('../models');
const persistence                                       = require('../services/persistence.service');
const { sendSuccess, sendCreated, sendError }           = require('../utils/response');
const { isValidAddress, isValidAmount,
        sanitizeAddress, sanitizeAmount }               = require('../utils/validator');

/**
 * POST /api/transactions
 *
 * Expects a pre-signed transaction body:
 *   { fromAddress, toAddress, amount, timestamp, signature }
 *
 * The signature must have been produced client-side with the private key
 * that corresponds to fromAddress (the public key).
 */
const addTransaction = (req, res, next) => {
  try {
    const { fromAddress, toAddress, amount, timestamp, signature } = req.body;

    if (!isValidAddress(fromAddress) || !isValidAddress(toAddress)) {
      return sendError(res, 'Invalid wallet address format', 400);
    }

    if (!isValidAmount(amount)) {
      return sendError(res, 'Amount must be a positive number', 400);
    }

    if (!signature || typeof signature !== 'string' || signature.length === 0) {
      return sendError(res, 'Transaction signature is required', 400);
    }

    // Reconstruct the transaction using the client-supplied timestamp and
    // signature so the hash matches what was signed on the frontend.
    const transaction = new Transaction(
      sanitizeAddress(fromAddress),
      sanitizeAddress(toAddress),
      sanitizeAmount(amount),
      Number(timestamp) || Date.now(),
      signature.trim()
    );

    blockchain.addTransaction(transaction);
    persistence.save(blockchain);

    sendCreated(res, {
      message: 'Transaction added to pending pool',
      transaction,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/transactions/pending
 */
const getPendingTransactions = (req, res) => {
  sendSuccess(res, {
    pendingTransactions: blockchain.pendingTransactions,
    count:               blockchain.pendingTransactions.length,
  });
};

/**
 * GET /api/transactions/all
 */
const getAllTransactions = (req, res) => {
  const transactions = blockchain.getAllTransactions();
  sendSuccess(res, { transactions, count: transactions.length });
};

module.exports = { addTransaction, getPendingTransactions, getAllTransactions };
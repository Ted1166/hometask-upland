'use strict';

const { blockchain }   = require('../models');
const { sendSuccess }  = require('../utils/response');

const getStats = (req, res) => {
  sendSuccess(res, {
    chainLength:        blockchain.chain.length,
    difficulty:         blockchain.difficulty,
    miningReward:       blockchain.miningReward,
    isValid:            blockchain.isChainValid(),
    pendingCount:       blockchain.pendingTransactions.length,
    totalTransactions:  blockchain.getAllTransactions().length,
  });
};

module.exports = { getStats };
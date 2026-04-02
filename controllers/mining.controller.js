'use strict';

const { blockchain }   = require('../models');
const persistence      = require('../services/persistence.service');
const { sendSuccess }  = require('../utils/response');
const logger           = require('../utils/logger');

/**
 * POST /api/mine
 * Body: { miningRewardAddress }
 */
const mineBlock = (req, res, next) => {
  try {
    const miningRewardAddress = req.body.miningRewardAddress || 'miner1';

    logger.info(`Mining block for reward address: ${miningRewardAddress}`);
    blockchain.minePendingTransactions(miningRewardAddress);

    const latestBlock = blockchain.getLatestBlock();
    logger.info(`Block mined successfully: ${latestBlock.hash}`);

    // Persist immediately so the new block survives a restart
    persistence.save(blockchain);

    sendSuccess(res, {
      message:     'Block mined successfully',
      latestBlock,
      chainLength: blockchain.chain.length,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { mineBlock };
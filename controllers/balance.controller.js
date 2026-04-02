'use strict';

const { blockchain }   = require('../models');
const { sendSuccess }  = require('../utils/response');

const getBalance = (req, res) => {
  const { address } = req.params;
  sendSuccess(res, {
    address,
    balance: blockchain.getBalanceOfAddress(address),
  });
};

module.exports = { getBalance };
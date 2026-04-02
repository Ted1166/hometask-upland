'use strict';

const { Router }          = require('express');
const { generateWallet }  = require('../controllers/wallet.controller');
const { writeLimiter }    = require('../middleware/rateLimit.middleware');

const router = Router();

/** POST /api/wallets — generate a new key pair */
router.post('/', writeLimiter, generateWallet);

module.exports = router;
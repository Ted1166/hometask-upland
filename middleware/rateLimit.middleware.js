'use strict';

const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs:       60 * 1000,
  max:            100,
  standardHeaders: true,
  legacyHeaders:  false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});

const writeLimiter = rateLimit({
  windowMs:       60 * 1000,
  max:            20,
  standardHeaders: true,
  legacyHeaders:  false,
  message: { success: false, error: 'Too many write requests, please slow down.' },
});

module.exports = { apiLimiter, writeLimiter };
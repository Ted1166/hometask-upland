'use strict';

const cors   = require('cors');
const config = require('../config');

module.exports = cors({
  origin:         config.corsOrigin,
  methods:        ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials:    true,
});
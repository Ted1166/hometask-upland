'use strict';

const morgan = require('morgan');
const config = require('../config');

module.exports = morgan(config.env === 'production' ? 'combined' : 'dev');
'use strict';

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isValidAddress   = (a) => isNonEmptyString(a);
const isValidAmount    = (a) => { const n = parseFloat(a); return !isNaN(n) && isFinite(n) && n > 0; };
const sanitizeAddress  = (a) => String(a).trim();
const sanitizeAmount   = (a) => parseFloat(a);

module.exports = { isNonEmptyString, isValidAddress, isValidAmount, sanitizeAddress, sanitizeAmount };
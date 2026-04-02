'use strict';

const { sendError } = require('../utils/response');

/**
 * Checks req.body for the presence of every field in requiredFields.
 * @param {string[]} requiredFields
 */
const validateBody = (requiredFields) => (req, res, next) => {
  const missing = requiredFields.filter((f) => {
    const v = req.body[f];
    return v === undefined || v === null || v === '';
  });
  if (missing.length > 0)
    return sendError(res, `Missing required fields: ${missing.join(', ')}`, 400);
  next();
};

/**
 * Checks req.params for the presence of every param in requiredParams.
 * @param {string[]} requiredParams
 */
const validateParams = (requiredParams) => (req, res, next) => {
  const missing = requiredParams.filter((p) => !req.params[p]);
  if (missing.length > 0)
    return sendError(res, `Missing required params: ${missing.join(', ')}`, 400);
  next();
};

module.exports = { validateBody, validateParams };
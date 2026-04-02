'use strict';

const sendSuccess = (res, payload = {}, statusCode = 200) =>
  res.status(statusCode).json({ success: true, ...payload });

const sendCreated = (res, payload = {}) =>
  sendSuccess(res, payload, 201);

const sendError = (res, message = 'Internal Server Error', statusCode = 500) =>
  res.status(statusCode).json({ success: false, error: message });

module.exports = { sendSuccess, sendCreated, sendError };
'use strict';

const crypto = require('crypto');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/wallets
 *
 * Generates a new secp256k1 key pair using Node.js built-in crypto.
 * The public key (uncompressed, 65-byte hex) serves as the wallet address.
 * The private key (32-byte hex scalar) is returned ONCE and never stored server-side.
 *
 * @returns {{ publicKey: string, privateKey: string }}
 */
const generateWallet = (req, res, next) => {
  try {
    // Generate EC key pair on the secp256k1 curve
    const { privateKey: privKeyObj } = crypto.generateKeyPairSync('ec', {
      namedCurve: 'secp256k1',
    });

    // Export as JWK to access the raw scalar values
    const jwk = privKeyObj.export({ format: 'jwk' });

    // Private key: 32-byte scalar (base64url → hex)
    const privateKey = Buffer.from(jwk.d, 'base64url').toString('hex');

    // Public key: uncompressed secp256k1 point — 04 || x || y (65 bytes → 130 hex chars)
    const publicKey =
      '04' +
      Buffer.from(jwk.x, 'base64url').toString('hex') +
      Buffer.from(jwk.y, 'base64url').toString('hex');

    sendSuccess(res, { publicKey, privateKey });
  } catch (err) {
    next(err);
  }
};

module.exports = { generateWallet };
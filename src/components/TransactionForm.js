import React, { useState } from 'react';
import { ec as EC }        from 'elliptic';
import CryptoJS            from 'crypto-js';
import { addSignedTransaction } from '../api/blockchain.api';

const ec = new EC('secp256k1');

/**
 * Computes the same SHA-256 hash that Transaction.calculateHash() produces on
 * the backend: SHA256(fromAddress + toAddress + amount + timestamp).
 *
 * @param {string} fromAddress
 * @param {string} toAddress
 * @param {number} amount
 * @param {number} timestamp
 * @returns {string} hex digest
 */
function calculateTxHash(fromAddress, toAddress, amount, timestamp) {
  return CryptoJS
    .SHA256(String(fromAddress) + toAddress + amount + timestamp)
    .toString(CryptoJS.enc.Hex);
}

/**
 * TransactionForm
 *
 * Renders a form for sending a transaction from the active wallet.
 * Before POSTing to the API, it signs the transaction hash with the
 * wallet's private key using secp256k1 (via the elliptic library).
 *
 * @param {{ wallet: { publicKey: string, privateKey: string } | null }} props
 */
function TransactionForm({ wallet }) {
  const [toAddress, setToAddress] = useState('');
  const [amount,    setAmount]    = useState('');
  const [status,    setStatus]    = useState('');
  const [loading,   setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');

    if (!wallet) {
      setStatus('Generate a wallet first.');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (!toAddress.trim() || isNaN(parsedAmount) || parsedAmount <= 0) {
      setStatus('Please enter a valid recipient address and amount.');
      return;
    }

    setLoading(true);
    try {
      const timestamp = Date.now();
      const hash      = calculateTxHash(wallet.publicKey, toAddress.trim(), parsedAmount, timestamp);

      // Sign the hash with the private key — private key stays in component state only
      const keyPair   = ec.keyFromPrivate(wallet.privateKey, 'hex');
      const signature = keyPair.sign(hash).toDER('hex');

      await addSignedTransaction({
        fromAddress: wallet.publicKey,
        toAddress:   toAddress.trim(),
        amount:      parsedAmount,
        timestamp,
        signature,
      });

      setStatus('✔ Transaction submitted successfully!');
      setToAddress('');
      setAmount('');
    } catch (err) {
      const msg = err?.response?.data?.error || err.message || 'Transaction failed.';
      setStatus(`✘ ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transaction-form">
      <div className="form-header">
        <img src="/logo.png" alt="Blockchain Logo" className="form-logo" />
        <div className="form-title-wrapper">
          <h2>Send Transaction</h2>
          <p className="form-subtitle">Securely sign and send transactions</p>
        </div>
      </div>

      {!wallet && (
        <p className="info">Generate a wallet above before sending a transaction.</p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="fromAddress">From (your address)</label>
          <input
            id="fromAddress"
            type="text"
            value={wallet ? wallet.publicKey : ''}
            readOnly
            placeholder="Generate a wallet first"
          />
        </div>

        <div className="form-field">
          <label htmlFor="toAddress">To (recipient address)</label>
          <input
            id="toAddress"
            type="text"
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            placeholder="Recipient public key hex"
            disabled={!wallet || loading}
          />
        </div>

        <div className="form-field">
          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            min="0.000001"
            step="any"
            disabled={!wallet || loading}
          />
        </div>

        <button type="submit" disabled={!wallet || loading}>
          {loading ? 'Signing & Sending…' : 'Send'}
        </button>
      </form>

      {status && (
        <p className={status.startsWith('✔') ? 'success' : 'error'}>{status}</p>
      )}
    </div>
  );
}

export default TransactionForm;